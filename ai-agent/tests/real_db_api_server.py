"""Read-only HTTP server matching the Kenya School Finder API contract backed by real backend/schools.db."""

import json
import sqlite3
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Optional
from urllib.parse import parse_qs, urlparse

DEFAULT_DB_PATH = Path(__file__).resolve().parents[2] / "backend" / "schools.db"


def _county_variants(county: str) -> list[str]:
    norm = " ".join(county.strip().upper().split())
    if norm in {"HOMA BAY", "HOMABAY"}:
        return ["HOMA BAY", "HOMABAY"]
    if norm in {"MURANG'A", "MURANGA"}:
        return ["MURANG'A", "MURANGA"]
    return [norm]


def _get_school_stats(combos: list[dict]) -> dict:
    stem = social = arts = 0
    for c in combos:
        p = (c.get("pathway") or "").lower()
        if "stem" in p:
            stem += 1
        elif "social" in p:
            social += 1
        elif "arts" in p:
            arts += 1
    return {"stem": stem, "social": social, "arts": arts, "total": len(combos)}


def _calc_score(school_cluster: Optional[str], inst_type: Optional[str], all_combos: list[dict], matching: list[dict]) -> int:
    score = min(len(matching), 40)
    stats = _get_school_stats(all_combos)
    score += min(stats["stem"] // 2, 15)
    score += min(stats["social"] // 3, 8)
    score += min(stats["arts"] // 3, 7)
    score += {"C1": 20, "C2": 16, "C3": 12, "C4": 8, "C5": 4}.get((school_cluster or "").strip().upper(), 0)
    if inst_type == "PRIVATE":
        score += 5
    return min(score, 100)


class RealSchoolAPIServer:
    """Starts an ephemeral local HTTP server exposing real rows from backend/schools.db."""

    def __init__(
        self,
        db_path: Path = DEFAULT_DB_PATH,
        *,
        shadow_by_combination: bool = False,
        force_status: Optional[int] = None,
        malformed_json: bool = False,
        delay_seconds: float = 0.0,
    ):
        self.db_path = Path(db_path)
        self.shadow_by_combination = shadow_by_combination
        self.force_status = force_status
        self.malformed_json = malformed_json
        self.delay_seconds = delay_seconds
        self._server: Optional[ThreadingHTTPServer] = None
        self._thread: Optional[threading.Thread] = None

    @property
    def url(self) -> str:
        assert self._server is not None
        host, port = self._server.server_address
        return f"http://{host}:{port}"

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(f"file:{self.db_path}?mode=ro", uri=True)
        conn.row_factory = sqlite3.Row
        return conn

    def _make_handler(self):
        parent = self

        class Handler(BaseHTTPRequestHandler):
            def log_message(self, format, *args):
                return

            def _send_json(self, status: int, data):
                if parent.delay_seconds:
                    time.sleep(parent.delay_seconds)
                if parent.malformed_json:
                    body = b"{not valid json"
                else:
                    body = json.dumps(data).encode("utf-8")
                try:
                    self.send_response(status)
                    self.send_header("Content-Type", "application/json")
                    self.send_header("Content-Length", str(len(body)))
                    self.end_headers()
                    self.wfile.write(body)
                except (BrokenPipeError, ConnectionAbortedError, ConnectionResetError):
                    return

            def do_GET(self):
                if parent.force_status is not None:
                    return self._send_json(parent.force_status, {"detail": f"Injected HTTP {parent.force_status}"})

                parsed = urlparse(self.path)
                path = parsed.path
                qs = parse_qs(parsed.query)
                def q1(name: str) -> Optional[str]:
                    vals = qs.get(name)
                    return vals[0] if vals else None

                conn = parent._connect()
                try:
                    cur = conn.cursor()

                    if path == "/statistics":
                        schools = cur.execute("SELECT COUNT(*) FROM schools").fetchone()[0]
                        combos = cur.execute("SELECT COUNT(*) FROM subject_combinations").fetchone()[0]
                        counties = len({
                            r[0].strip().upper()
                            for r in cur.execute("SELECT DISTINCT county FROM schools WHERE county IS NOT NULL AND county != ''")
                            if r[0].strip()
                        })
                        clusters = len({
                            r[0].strip().upper()
                            for r in cur.execute("SELECT DISTINCT cluster FROM schools WHERE cluster IS NOT NULL AND cluster != ''")
                            if r[0].strip()
                        })
                        subjects = set()
                        for (name,) in cur.execute("SELECT combination_name FROM subject_combinations"):
                            if name:
                                for s in name.split(","):
                                    if s.strip():
                                        subjects.add(s.strip())
                        return self._send_json(200, {
                            "schools": schools,
                            "subject_combinations": combos,
                            "counties": counties,
                            "clusters": clusters,
                            "subjects": len(subjects),
                        })

                    if path == "/counties":
                        rows = sorted({r[0].strip() for r in cur.execute("SELECT DISTINCT county FROM schools WHERE county IS NOT NULL") if r[0].strip()})
                        return self._send_json(200, rows)

                    if path == "/regions":
                        rows = sorted({r[0].strip() for r in cur.execute("SELECT DISTINCT region FROM schools WHERE region IS NOT NULL") if r[0].strip()})
                        return self._send_json(200, rows)

                    if path == "/sub-counties":
                        county = q1("county") or ""
                        variants = _county_variants(county)
                        ph = ",".join("?" * len(variants))
                        rows = sorted({
                            r[0].strip()
                            for r in cur.execute(
                                f"SELECT DISTINCT sub_county FROM schools WHERE UPPER(TRIM(county)) IN ({ph}) AND sub_county IS NOT NULL",
                                variants,
                            )
                            if r[0].strip()
                        })
                        return self._send_json(200, rows)

                    if path in {"/clusters", "/genders", "/accommodations", "/categories"}:
                        col = {"clusters": "cluster", "genders": "gender", "accommodations": "accommodation", "categories": "category"}[path.lstrip("/")]
                        rows = sorted({r[0].strip() for r in cur.execute(f"SELECT DISTINCT {col} FROM school_combinations WHERE {col} IS NOT NULL") if r[0].strip()})
                        return self._send_json(200, rows)

                    if path == "/institution-types":
                        rows = sorted({r[0].strip() for r in cur.execute("SELECT DISTINCT institution_type FROM schools WHERE institution_type IS NOT NULL") if r[0].strip()})
                        return self._send_json(200, rows)

                    if path == "/pathways":
                        rows = sorted({r[0].strip() for r in cur.execute("SELECT DISTINCT pathway FROM subject_combinations WHERE pathway IS NOT NULL AND pathway != ''") if r[0].strip()})
                        return self._send_json(200, rows)

                    if path == "/filter-tracks":
                        rows = sorted({r[0].strip() for r in cur.execute("SELECT DISTINCT track FROM subject_combinations WHERE track IS NOT NULL AND track != ''") if r[0].strip()})
                        return self._send_json(200, rows)

                    if path == "/tracks":
                        pathway = (q1("pathway") or "").strip().upper()
                        rows = sorted({
                            r[0].strip()
                            for r in cur.execute(
                                "SELECT DISTINCT track FROM subject_combinations WHERE UPPER(TRIM(pathway)) = ?",
                                (pathway,),
                            )
                            if r[0] and r[0].strip()
                        })
                        return self._send_json(200, rows)

                    if path == "/subject-combinations":
                        track = (q1("track") or "").strip().upper()
                        pathway = (q1("pathway") or "").strip().upper()
                        county = (q1("county") or "").strip().upper()
                        school_name = "".join((q1("school_name") or "").split()).casefold()
                        code = (q1("combination_code") or "").strip().upper()
                        subject = (q1("subject") or "").strip().casefold()
                        sql = """
                            SELECT c.combination_code, c.combination_name, c.pathway, c.track,
                                   c.government_id, COUNT(DISTINCT sc.school_id) AS school_count
                            FROM subject_combinations c
                            JOIN school_combinations sc ON sc.government_id = c.government_id
                            JOIN schools s ON s.school_id = sc.school_id
                            WHERE 1 = 1
                        """
                        params = []
                        if track:
                            sql += " AND UPPER(TRIM(c.track)) = ?"
                            params.append(track)
                        if pathway:
                            sql += " AND UPPER(TRIM(c.pathway)) = ?"
                            params.append(pathway)
                        if county:
                            aliases = _county_variants(county)
                            sql += " AND UPPER(TRIM(s.county)) IN (" + ",".join("?" for _ in aliases) + ")"
                            params.extend(aliases)
                        if school_name:
                            sql += " AND LOWER(REPLACE(TRIM(s.name), ' ', '')) LIKE ?"
                            params.append(f"%{school_name}%")
                        if code:
                            sql += " AND UPPER(TRIM(c.combination_code)) = ?"
                            params.append(code)
                        if subject:
                            sql += " AND LOWER(c.combination_name) LIKE ?"
                            params.append(f"%{subject}%")
                        sql += " GROUP BY c.government_id, c.combination_code, c.combination_name, c.pathway, c.track ORDER BY c.combination_code"
                        rows = [
                            {
                                "code": r["combination_code"],
                                "name": r["combination_name"],
                                "pathway": r["pathway"],
                                "track": r["track"],
                                "government_id": r["government_id"],
                                "school_count": r["school_count"],
                            }
                            for r in cur.execute(sql, params).fetchall()
                        ]
                        return self._send_json(200, rows)

                    if path in {"/careers", "/careers/"}:
                        rows = [dict(r) for r in cur.execute("SELECT * FROM careers").fetchall()]
                        return self._send_json(200, rows)

                    if path == "/school-search":
                        q = (q1("q") or "").strip()
                        rows = cur.execute(
                            "SELECT school_id, name, county, sub_county, cluster, gender, accommodation, category FROM schools WHERE name LIKE ? ORDER BY name LIMIT 20",
                            (f"%{q}%",),
                        ).fetchall()
                        return self._send_json(200, [dict(r) for r in rows])

                    if path == "/schools/by-combination":
                        if parent.shadow_by_combination:
                            return self._send_json(404, {"detail": "School not found"})
                        code = (q1("code") or "").strip().upper()
                        rows = cur.execute(
                            """
                            SELECT s.school_id, s.name, s.region, s.county, s.sub_county,
                                   sc.cluster, sc.gender, sc.accommodation, sc.category
                            FROM school_combinations sc
                            JOIN schools s ON s.school_id = sc.school_id
                            JOIN subject_combinations c ON c.government_id = sc.government_id
                            WHERE UPPER(TRIM(c.combination_code)) = ?
                            """,
                            (code,),
                        ).fetchall()
                        return self._send_json(200, [dict(r) for r in rows])

                    if path.startswith("/schools/"):
                        school_id = path[len("/schools/"):]
                        school = cur.execute("SELECT * FROM schools WHERE school_id = ?", (school_id,)).fetchone()
                        if not school:
                            return self._send_json(404, {"detail": "School not found"})
                        combos = [
                            dict(r)
                            for r in cur.execute(
                                """
                                SELECT c.government_id, c.combination_code AS code, c.combination_name AS name,
                                       c.pathway, c.track, sc.cluster, sc.category, sc.gender, sc.accommodation
                                FROM school_combinations sc
                                JOIN subject_combinations c ON c.government_id = sc.government_id
                                WHERE sc.school_id = ?
                                """,
                                (school_id,),
                            ).fetchall()
                        ]
                        out = dict(school)
                        out.pop("id", None)
                        out.pop("knec_code", None)
                        out["stats"] = _get_school_stats(combos)
                        out["combinations"] = combos
                        return self._send_json(200, out)

                    if path == "/search":
                        sql = "SELECT * FROM schools WHERE 1=1"
                        params = []
                        school_name = q1("school_name")
                        county = q1("county")
                        sub_county = q1("sub_county")
                        inst_type = q1("institution_type")
                        combo_code = (q1("combination_code") or "").strip().upper()
                        subjects = [s.strip().lower() for s in qs.get("subjects", []) if s.strip()]
                        cluster = (q1("cluster") or "").strip().upper()
                        gender = (q1("gender") or "").strip().upper()
                        accommodation = (q1("accommodation") or "").strip().upper()

                        if school_name:
                            sql += " AND name LIKE ?"
                            params.append(f"%{school_name.strip()}%")
                        if county:
                            variants = _county_variants(county)
                            ph = ",".join("?" * len(variants))
                            sql += f" AND UPPER(TRIM(county)) IN ({ph})"
                            params.extend(variants)
                        if sub_county:
                            sql += " AND UPPER(TRIM(sub_county)) = ?"
                            params.append(sub_county.strip().upper())
                        if inst_type:
                            sql += " AND UPPER(TRIM(institution_type)) = ?"
                            params.append(inst_type.strip().upper())
                        if combo_code:
                            sql += """ AND school_id IN (
                                SELECT sc.school_id FROM school_combinations sc
                                JOIN subject_combinations c ON c.government_id = sc.government_id
                                WHERE UPPER(TRIM(c.combination_code)) = ?
                            )"""
                            params.append(combo_code)

                        schools = cur.execute(sql, params).fetchall()
                        results = []
                        if schools:
                            sids = [s["school_id"] for s in schools]
                            combo_map: dict[str, list[dict]] = {sid: [] for sid in sids}
                            # Chunk SQLite parameter limit
                            for i in range(0, len(sids), 500):
                                chunk = sids[i:i + 500]
                                ph = ",".join("?" * len(chunk))
                                for r in cur.execute(
                                    f"""
                                    SELECT sc.school_id, c.government_id, c.combination_code AS code,
                                           c.combination_name AS name, c.pathway, c.track,
                                           sc.cluster, sc.category, sc.gender, sc.accommodation
                                    FROM school_combinations sc
                                    JOIN subject_combinations c ON c.government_id = sc.government_id
                                    WHERE sc.school_id IN ({ph})
                                    """,
                                    chunk,
                                ).fetchall():
                                    combo_map[r["school_id"]].append(dict(r))

                            filter_active = bool(combo_code or subjects or cluster or gender or accommodation)
                            for s in schools:
                                all_c = combo_map[s["school_id"]]
                                matching = []
                                for c in all_c:
                                    if combo_code and (c["code"] or "").strip().upper() != combo_code:
                                        continue
                                    elif subjects:
                                        cs = {x.strip().lower() for x in (c["name"] or "").split(",") if x.strip()}
                                        if not set(subjects).issubset(cs):
                                            continue
                                    if cluster and (c["cluster"] or "").strip().upper() != cluster:
                                        continue
                                    if gender and (c["gender"] or "").strip().upper() != gender:
                                        continue
                                    if accommodation and (c["accommodation"] or "").strip().upper() != accommodation:
                                        continue
                                    item = dict(c)
                                    item.pop("school_id", None)
                                    matching.append(item)

                                if filter_active and not matching:
                                    continue

                                results.append({
                                    "school_id": s["school_id"],
                                    "name": s["name"],
                                    "region": s["region"],
                                    "county": s["county"],
                                    "sub_county": s["sub_county"],
                                    "knec_code": s["knec_code"],
                                    "cluster": s["cluster"],
                                    "category": s["category"],
                                    "gender": s["gender"],
                                    "accommodation": s["accommodation"],
                                    "institution_type": s["institution_type"],
                                    "disability_type": s["disability_type"],
                                    "stats": _get_school_stats(all_c),
                                    "matching_combinations": matching,
                                    "selected_combination": combo_code or None,
                                    "match_count": len(matching),
                                    "recommendation_score": _calc_score(s["cluster"], s["institution_type"], all_c, matching),
                                })

                        results.sort(key=lambda x: ((x.get("name") or "").strip().casefold(), x["school_id"]))
                        return self._send_json(200, results)

                    return self._send_json(404, {"detail": f"Unknown path {path}"})
                finally:
                    conn.close()

        return Handler

    def __enter__(self):
        self._server = ThreadingHTTPServer(("127.0.0.1", 0), self._make_handler())
        self._thread = threading.Thread(target=self._server.serve_forever, daemon=True)
        self._thread.start()
        return self

    def __exit__(self, exc_type, exc, tb):
        if self._server:
            self._server.shutdown()
            self._server.server_close()
        if self._thread:
            self._thread.join(timeout=3)
