
import hashlib
import json
import sqlite3
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from kemis_staging_import import (
    BASE_URL,
    PublicJsonClient,
    build_validation_report,
    fetch_and_stage,
    initialize_staging,
    response_payload,
    run_import,
)


class FakeResponse:
    def __init__(self, payload, status=200):
        self.payload = payload
        self.status = status

    def __enter__(self):
        return self

    def __exit__(self, *_args):
        return False

    def read(self):
        return json.dumps(self.payload).encode("utf-8")


class FakeOpener:
    def __init__(self, responses):
        self.responses = responses
        self.urls = []

    def __call__(self, request, timeout):
        self.urls.append(request.full_url)

        if request.full_url not in self.responses:
            raise AssertionError(
                f"unexpected request: {request.full_url}"
            )

        return FakeResponse(self.responses[request.full_url])


class KemisStagingImporterTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)

        self.stage_path = self.root / "staging.sqlite3"
        self.production_path = self.root / "schools.db"

        self.connection = sqlite3.connect(self.stage_path)
        self.connection.row_factory = sqlite3.Row
        initialize_staging(self.connection)

        production = sqlite3.connect(self.production_path)

        try:
            production.executescript(
                "CREATE TABLE schools "
                "(school_id TEXT PRIMARY KEY, name TEXT);"
                "CREATE TABLE subject_combinations "
                "(government_id TEXT, combination_code TEXT);"
                "CREATE TABLE school_combinations "
                "(school_id TEXT, government_id TEXT);"
                "INSERT INTO schools "
                "VALUES ('existing', 'Old School');"
            )
        finally:
            production.close()

    def tearDown(self):
        self.connection.close()
        self.temp.cleanup()

    def make_client(self, responses, connection=None):
        opener = FakeOpener(responses)

        client = PublicJsonClient(
            connection or self.connection,
            opener=opener,
            delay=0,
            sleeper=lambda _delay: None,
        )

        return client, opener

    def make_valid_responses(self):
        locations_url = f"{BASE_URL}/api/open/locations"

        schools_url = (
            f"{BASE_URL}/api/open/senior-schools?location_id=loc-1"
        )

        profile_url = (
            f"{BASE_URL}/api/open/school-profile?school_id=new-school"
        )

        responses = {
            locations_url: {
                "success": True,
                "response": [
                    {
                        "id": "loc-1",
                        "county": "Kiambu",
                        "sub_county": "Kikuyu",
                    }
                ],
            },
            schools_url: {
                "success": True,
                "response": [
                    {
                        "id": "new-school",
                        "institution_name": "New School",
                        "institution_code": "I-1",
                        "knec_code": "KNEC-1",
                        "county": "Kiambu",
                        "sub_county": "Kikuyu",
                        "region": "Central",
                        "institution_type": "PUBLIC",
                        "cluster": "C1",
                        "category": "REGULAR",
                        "gender": "MIXED",
                        "accomodation_type": "BOARDING",
                        "disability_type": None,
                    }
                ],
            },
            profile_url: {
                "success": True,
                "response": {
                    "school_data": {
                        "institution_name": "New School"
                    },
                    "subjects": [],
                },
            },
        }

        return responses

    def install_fake_client(self, responses):
        def fake_client(connection):
            return PublicJsonClient(
                connection,
                opener=FakeOpener(responses),
                delay=0,
                sleeper=lambda _delay: None,
            )

        return patch(
            "kemis_staging_import.PublicJsonClient",
            side_effect=fake_client,
        )

    # FETCHING AND SOURCE PRESERVATION

    def test_fetches_public_profiles_and_preserves_raw_source_relationships(self):
        locations_url = f"{BASE_URL}/api/open/locations"

        schools_url = (
            f"{BASE_URL}/api/open/senior-schools?location_id=loc-1"
        )

        profile_url = (
            f"{BASE_URL}/api/open/school-profile?school_id=kemis-1"
        )

        responses = {
            locations_url: {
                "success": True,
                "response": [
                    {
                        "id": "loc-1",
                        "county": "Kiambu",
                        "sub_county": "Kikuyu",
                    }
                ],
            },
            schools_url: {
                "success": True,
                "response": [
                    {
                        "id": "kemis-1",
                        "institution_name": "Test School",
                        "institution_code": "I-1",
                        "knec_code": "",
                        "county": "Kiambu",
                        "sub_county": "Kikuyu",
                        "region": "Central",
                        "institution_type": "PUBLIC",
                        "cluster": "C1",
                        "category": "REGULAR",
                        "gender": "MIXED",
                        "accomodation_type": "BOARDING",
                        "disability_type": None,
                    }
                ],
            },
            profile_url: {
                "success": True,
                "response": {
                    "school_data": {
                        "institution_name": "Test School"
                    },
                    "subjects": [
                        {
                            "pathway": "STEM",
                            "track": "PURE SCIENCES",
                            "subject_combination_code": "ST1042",
                            "subject_combination_name": (
                                "Agriculture,Biology,Chemistry"
                            ),
                        }
                    ],
                },
            },
        }

        client, opener = self.make_client(responses)
        before = self.production_path.read_bytes()

        totals = fetch_and_stage(self.connection, client)

        self.assertEqual(totals["schools"], 1)
        self.assertEqual(totals["profiles_ok"], 1)
        self.assertEqual(totals["relationships"], 1)

        school = self.connection.execute(
            "SELECT * FROM staged_schools"
        ).fetchone()

        self.assertEqual(school["portal_school_id"], "kemis-1")
        self.assertEqual(school["knec_code_raw"], "")

        self.assertIn(
            '"accomodation_type":"BOARDING"',
            school["directory_json"],
        )

        relationship = self.connection.execute(
            "SELECT * FROM staged_relationships"
        ).fetchone()

        self.assertEqual(relationship["pathway_raw"], "STEM")
        self.assertEqual(relationship["code_raw"], "ST1042")

        self.assertEqual(len(opener.urls), 3)

        stored = self.connection.execute(
            "SELECT response_sha256, raw_json FROM source_responses"
        ).fetchall()

        self.assertEqual(len(stored), 3)

        self.assertTrue(
            all(
                hashlib.sha256(
                    row["raw_json"].encode()
                ).hexdigest() == row["response_sha256"]
                for row in stored
            )
        )

        self.assertEqual(
            self.production_path.read_bytes(),
            before,
        )

    def test_cache_reuses_response_and_records_endpoint_parameters(self):
        url = f"{BASE_URL}/api/open/locations"

        client, opener = self.make_client(
            {
                url: {
                    "success": True,
                    "response": [],
                }
            }
        )

        first, first_meta = client.get_json(
            "/api/open/locations"
        )

        second, second_meta = client.get_json(
            "/api/open/locations"
        )

        self.assertEqual(first, second)
        self.assertFalse(first_meta["cache_hit"])
        self.assertTrue(second_meta["cache_hit"])
        self.assertEqual(len(opener.urls), 1)

        row = self.connection.execute(
            """
            SELECT endpoint, parameters_json
            FROM source_responses
            """
        ).fetchone()

        self.assertEqual(row["endpoint"], url)
        self.assertEqual(row["parameters_json"], "{}")

    # PRODUCTION DATABASE PROTECTION

    def test_report_reads_production_database_read_only(self):
        before = self.production_path.read_bytes()

        report = build_validation_report(
            self.connection,
            self.production_path,
        )

        self.assertIn(
            "Production database inspected read-only",
            report,
        )

        self.assertEqual(
            self.production_path.read_bytes(),
            before,
        )

        connection = sqlite3.connect(
            f"file:{self.production_path.as_posix()}?mode=ro",
            uri=True,
        )

        try:
            with self.assertRaises(sqlite3.OperationalError):
                connection.execute(
                    "INSERT INTO schools VALUES ('x', 'x')"
                )
        finally:
            connection.close()

    # FAILED REFRESH PROTECTION

    def test_failed_refresh_preserves_previous_staging_snapshot(self):
        self.connection.execute(
            """
            INSERT INTO staged_schools (
                portal_school_id,
                directory_json,
                profile_status
            )
            VALUES (?, ?, ?)
            """,
            (
                "previous-good-school",
                '{"id":"previous-good-school"}',
                "ok",
            ),
        )

        self.connection.commit()

        locations_url = f"{BASE_URL}/api/open/locations"

        responses = {
            locations_url: {
                "success": True,
                "response": [],
            }
        }

        _, opener = self.make_client(responses)

        def fake_client(connection):
            return PublicJsonClient(
                connection,
                opener=opener,
                delay=0,
                sleeper=lambda _delay: None,
            )

        report_path = self.root / "validation.md"

        with patch(
            "kemis_staging_import.PublicJsonClient",
            side_effect=fake_client,
        ):
            with self.assertRaises(RuntimeError):
                run_import(
                    self.stage_path,
                    self.production_path,
                    report_path,
                    refresh=True,
                )

        row = self.connection.execute(
            """
            SELECT portal_school_id
            FROM staged_schools
            """
        ).fetchone()

        self.assertEqual(
            row["portal_school_id"],
            "previous-good-school",
        )

        report = report_path.read_text(encoding="utf-8")

        self.assertIn("INCOMPLETE", report)
        self.assertIn("NOT PROMOTED", report)

    # SUCCESSFUL PROMOTION

    def test_successful_refresh_promotes_valid_snapshot(self):
        self.connection.execute(
            """
            INSERT INTO staged_schools (
                portal_school_id,
                directory_json,
                profile_status
            )
            VALUES (?, ?, ?)
            """,
            (
                "old-school",
                '{"id":"old-school"}',
                "ok",
            ),
        )

        self.connection.commit()
        self.connection.close()

        responses = self.make_valid_responses()
        report_path = self.root / "successful-validation.md"

        with self.install_fake_client(responses):
            totals = run_import(
                self.stage_path,
                self.production_path,
                report_path,
                refresh=True,
            )

        self.assertEqual(totals["schools"], 1)
        self.assertEqual(totals["profiles_ok"], 1)

        promoted = sqlite3.connect(self.stage_path)

        try:
            ids = [
                row[0]
                for row in promoted.execute(
                    "SELECT portal_school_id FROM staged_schools"
                )
            ]
        finally:
            promoted.close()

        self.assertEqual(ids, ["new-school"])

        report = report_path.read_text(encoding="utf-8")

        self.assertIn("COMPLETE", report)
        self.assertIn("READY FOR REVIEW", report)

    # FAILED PROMOTION

    def test_failed_promotion_preserves_previous_snapshot_and_report(self):
        self.connection.execute(
            """
            INSERT INTO staged_schools (
                portal_school_id,
                directory_json,
                profile_status
            )
            VALUES (?, ?, ?)
            """,
            (
                "previous-good-school",
                '{"id":"previous-good-school"}',
                "ok",
            ),
        )

        self.connection.commit()
        self.connection.close()

        report_path = self.root / "failed-promotion-validation.md"

        with self.install_fake_client(self.make_valid_responses()):
            with patch(
                "kemis_staging_import.os.replace",
                side_effect=OSError("simulated replacement failure"),
            ):
                with self.assertRaisesRegex(
                    RuntimeError,
                    "promotion failed",
                ):
                    run_import(
                        self.stage_path,
                        self.production_path,
                        report_path,
                        refresh=True,
                    )

        promoted = sqlite3.connect(self.stage_path)

        try:
            ids = [
                row[0]
                for row in promoted.execute(
                    "SELECT portal_school_id FROM staged_schools"
                )
            ]
        finally:
            promoted.close()

        self.assertEqual(ids, ["previous-good-school"])

        report = report_path.read_text(encoding="utf-8")

        self.assertIn("PROMOTION FAILED", report)
        self.assertNotIn(
            "IMPORT STATUS: COMPLETE",
            report,
        )

    # API RESPONSE VALIDATION

    def test_rejects_api_response_with_success_false(self):
        document = {
            "success": False,
            "message": "Request failed",
            "response": [],
        }

        with self.assertRaisesRegex(
            ValueError,
            "KEMIS API reported failure",
        ):
            response_payload(document)

    # SCHOOL DIRECTORY VALIDATION

    def test_rejects_malformed_school_directory_entries(self):
        locations_url = f"{BASE_URL}/api/open/locations"

        schools_url = (
            f"{BASE_URL}/api/open/senior-schools?location_id=loc-1"
        )

        responses = {
            locations_url: {
                "success": True,
                "response": [
                    {
                        "id": "loc-1",
                        "county": "Kiambu",
                    }
                ],
            },
            schools_url: {
                "success": True,
                "response": [
                    {
                        "id": "kemis-1",
                        "institution_name": "Valid School",
                    },
                    "not-a-school-object",
                ],
            },
        }

        client, _ = self.make_client(responses)

        totals = fetch_and_stage(
            self.connection,
            client,
        )

        self.assertEqual(totals.get("schools", 0), 0)

        failure_count = self.connection.execute(
            "SELECT COUNT(*) FROM fetch_failures"
        ).fetchone()[0]

        self.assertGreater(failure_count, 0)

    # SCHOOL PROFILE VALIDATION

    def test_rejects_malformed_profile_subjects(self):
        locations_url = f"{BASE_URL}/api/open/locations"

        schools_url = (
            f"{BASE_URL}/api/open/senior-schools?location_id=loc-1"
        )

        profile_url = (
            f"{BASE_URL}/api/open/school-profile?school_id=kemis-1"
        )

        responses = {
            locations_url: {
                "success": True,
                "response": [
                    {
                        "id": "loc-1",
                        "county": "Kiambu",
                    }
                ],
            },
            schools_url: {
                "success": True,
                "response": [
                    {
                        "id": "kemis-1",
                        "institution_name": "Test School",
                    }
                ],
            },
            profile_url: {
                "success": True,
                "response": {
                    "school_data": {
                        "institution_name": "Test School"
                    },
                    "subjects": [
                        "invalid-subject-entry"
                    ],
                },
            },
        }

        client, _ = self.make_client(responses)

        totals = fetch_and_stage(
            self.connection,
            client,
        )

        self.assertEqual(totals.get("profiles_ok", 0), 0)

        failure_count = self.connection.execute(
            "SELECT COUNT(*) FROM fetch_failures"
        ).fetchone()[0]

        self.assertGreater(failure_count, 0)

    def test_accepts_valid_profile_with_empty_subjects(self):
        locations_url = f"{BASE_URL}/api/open/locations"

        schools_url = (
            f"{BASE_URL}/api/open/senior-schools?location_id=loc-1"
        )

        profile_url = (
            f"{BASE_URL}/api/open/school-profile?school_id=kemis-1"
        )

        responses = {
            locations_url: {
                "success": True,
                "response": [
                    {
                        "id": "loc-1",
                        "county": "Kiambu",
                    }
                ],
            },
            schools_url: {
                "success": True,
                "response": [
                    {
                        "id": "kemis-1",
                        "institution_name": "Test School",
                    }
                ],
            },
            profile_url: {
                "success": True,
                "response": {
                    "school_data": {
                        "institution_name": "Test School"
                    },
                    "subjects": [],
                },
            },
        }

        client, _ = self.make_client(responses)

        totals = fetch_and_stage(
            self.connection,
            client,
        )

        self.assertEqual(totals["schools"], 1)
        self.assertEqual(totals["profiles_ok"], 1)
        self.assertEqual(totals.get("relationships", 0), 0)
        self.assertEqual(totals.get("profile_failures", 0), 0)


if __name__ == "__main__":
    unittest.main()
