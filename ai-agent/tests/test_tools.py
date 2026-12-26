import asyncio
import sys
import unittest
import urllib.error
from pathlib import Path
from unittest.mock import AsyncMock, patch

AGENT_DIR = Path(__file__).resolve().parents[1]
if str(AGENT_DIR) not in sys.path:
    sys.path.insert(0, str(AGENT_DIR))
TESTS_DIR = Path(__file__).resolve().parent
if str(TESTS_DIR) not in sys.path:
    sys.path.insert(0, str(TESTS_DIR))

from api_client import SchoolAPIClient, SchoolAPINotFoundError, SchoolAPIServerError, SchoolAPITimeoutError, SchoolAPIUnavailableError
from real_db_api_server import RealSchoolAPIServer
from tools import execute_tool


def run(coro):
    return asyncio.run(coro)


class TestToolsAgainstRealDB(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = RealSchoolAPIServer()
        cls.server.__enter__()
        cls.client = SchoolAPIClient(cls.server.url, timeout=10.0)

    @classmethod
    def tearDownClass(cls):
        cls.server.__exit__(None, None, None)

    def test_statistics(self):
        res = run(execute_tool("get_statistics", {}, self.client))
        self.assertTrue(res["ok"])
        stats = res["statistics"]
        self.assertEqual(stats["schools"], 9211)
        self.assertEqual(stats["subject_combinations"], 418)
        self.assertGreaterEqual(stats["counties"], 47)
        self.assertGreater(stats["subjects"], 0)

    def test_counties_and_regions(self):
        res = run(execute_tool("get_counties_and_regions", {}, self.client))
        self.assertTrue(res["ok"])
        self.assertIn("NAIROBI", res["counties"])
        self.assertEqual(res["region_count"], 0)
        self.assertTrue(any("HOMA BAY" in n for n in res["notes"]))

    def test_sub_counties_reports_empty_honestly(self):
        res = run(execute_tool("get_sub_counties", {"county": "Nairobi"}, self.client))
        self.assertTrue(res["ok"])
        self.assertEqual(res["sub_county_count"], 0)
        self.assertTrue(any("No sub-county records" in n for n in res["notes"]))

    def test_filter_options(self):
        res = run(execute_tool("get_filter_options", {}, self.client))
        self.assertTrue(res["ok"])
        opts = res["options"]
        self.assertIn("C1", opts["clusters"])
        self.assertIn("BOYS", opts["genders"])
        self.assertIn("BOARDING", opts["accommodations"])
        self.assertIn("REGULAR", opts["categories"])
        # Trailing-space duplicate should be cleaned.
        self.assertEqual(opts["accommodations"].count("BOARDING"), 1)

    def test_pathways_and_tracks(self):
        pw = run(execute_tool("get_pathways", {}, self.client))
        self.assertTrue(pw["ok"])
        self.assertIn("STEM", pw["pathways"])
        self.assertIn("SOCIAL SCIENCES", pw["pathways"])
        self.assertIn("ARTS & SPORTS SCIENCES", pw["pathways"])

        tr = run(execute_tool("get_tracks", {"pathway": "stem"}, self.client))
        self.assertTrue(tr["ok"])
        self.assertIn("PURE SCIENCES", tr["tracks"])
        self.assertIn("APPLIED SCIENCES", tr["tracks"])

    def test_subject_combinations(self):
        res = run(execute_tool("get_subject_combinations", {"track": "pure sciences", "subject": "Biology"}, self.client))
        self.assertTrue(res["ok"])
        self.assertGreater(res["total_matches"], 0)
        self.assertTrue(all("biology" in c["name"].lower() for c in res["combinations"]))

        clarify = run(execute_tool("get_subject_combinations", {}, self.client))
        self.assertTrue(clarify["ok"])
        self.assertTrue(clarify["needs_clarification"])
        self.assertGreater(len(clarify["available_tracks"]), 0)

    def test_general_stem_combinations_accept_pathway_from_track_argument(self):
        result = run(execute_tool("get_subject_combinations", {"track": "STEM"}, self.client))

        self.assertTrue(result["ok"])
        self.assertEqual(result["pathway"], "STEM")
        self.assertIsNone(result["track"])
        self.assertGreater(result["total_matches"], 0)
        codes = [combo["code"] for combo in result["combinations"]]
        self.assertEqual(len(codes), len(set(codes)))
        self.assertTrue(all(combo["pathway"] == "STEM" for combo in result["combinations"]))
        self.assertTrue(all(combo["school_count"] > 0 for combo in result["combinations"]))

    def test_stem_combinations_preserve_kiambu_filter(self):
        result = run(execute_tool(
            "get_subject_combinations",
            {"pathway": "STEM", "county": "Kiambu County", "limit": 50},
            self.client,
        ))

        self.assertTrue(result["ok"])
        self.assertEqual(result["county"], "KIAMBU")
        self.assertGreater(result["total_matches"], 0)
        self.assertTrue(all(combo["pathway"] == "STEM" for combo in result["combinations"]))

    def test_stem_combinations_preserve_school_filter(self):
        result = run(execute_tool(
            "get_subject_combinations",
            {"pathway": "STEM", "school_name": "Alliance High"},
            self.client,
        ))

        self.assertTrue(result["ok"])
        self.assertEqual(result["school_name"], "Alliance High")
        self.assertGreater(result["total_matches"], 0)
        self.assertTrue(all(combo["pathway"] == "STEM" for combo in result["combinations"]))

    def test_nonexistent_pathway_returns_a_real_empty_result(self):
        result = run(execute_tool(
            "get_subject_combinations",
            {"pathway": "NO SUCH PATHWAY"},
            self.client,
        ))

        self.assertTrue(result["ok"])
        self.assertEqual(result["total_matches"], 0)
        self.assertEqual(result["combinations"], [])

    def test_search_schools_filters_and_bounds(self):
        res = run(execute_tool("search_schools", {
            "county": "nairobi",
            "cluster": "c1",
            "pathway": "STEM",
            "limit": 5,
        }, self.client))
        self.assertTrue(res["ok"])
        self.assertLessEqual(res["returned"], 5)
        self.assertGreaterEqual(res["total_matches"], res["returned"])
        for school in res["schools"]:
            self.assertEqual(school["county"], "NAIROBI")

    def test_search_schools_requires_filter(self):
        res = run(execute_tool("search_schools", {}, self.client))
        self.assertFalse(res["ok"])
        self.assertIn("filter is required", res["error"])

    def test_search_schools_sub_county_note(self):
        res = run(execute_tool("search_schools", {"county": "NAIROBI", "sub_county": "Westlands"}, self.client))
        self.assertTrue(res["ok"])
        self.assertEqual(res["total_matches"], 0)
        self.assertTrue(any("sub_county" in n for n in res["notes"]))

    def test_search_schools_county_spelling_variants(self):
        res = run(execute_tool("search_schools", {"county": "Homa Bay", "limit": 10}, self.client))
        self.assertTrue(res["ok"])
        # Real DB has 271 HOMA BAY + 56 HOMABAY = 327 schools
        self.assertGreater(res["total_matches"], 271)

    def test_get_school_details_by_id_and_name(self):
        res_by_id = run(execute_tool(
            "get_school_details",
            {"school_id": "db4b9c05-2347-57c0-b69b-5f6bf3bd0126"},
            self.client,
        ))
        self.assertTrue(res_by_id["ok"])
        self.assertEqual(res_by_id["school"]["name"], "CHAVAKALI HIGH SCHOOL")
        self.assertIn("school_fees", res_by_id["unavailable_fields"])

        res_by_name = run(execute_tool(
            "get_school_details",
            {"school_name": "CHAVAKALI HIGH SCHOOL"},
            self.client,
        ))
        self.assertTrue(res_by_name["ok"])
        self.assertEqual(res_by_name["school"]["school_id"], "db4b9c05-2347-57c0-b69b-5f6bf3bd0126")

    def test_get_school_details_ambiguous_and_not_found(self):
        amb = run(execute_tool("get_school_details", {"school_name": "ST MARY"}, self.client))
        self.assertTrue(amb["ok"])
        self.assertTrue(amb.get("ambiguous"))
        self.assertGreater(len(amb["candidates"]), 1)

        missing = run(execute_tool("get_school_details", {"school_name": "NONEXISTENT XYZ 99999"}, self.client))
        self.assertFalse(missing["ok"])

    def test_schools_by_combination_and_404_fallback(self):
        res = run(execute_tool("get_schools_by_combination", {"code": "ST1044", "limit": 5}, self.client))
        self.assertTrue(res["ok"])
        self.assertGreater(res["total_matches"], 0)
        self.assertEqual(res["returned"], 5)

        with RealSchoolAPIServer(shadow_by_combination=True) as shadowed_srv:
            shadow_client = SchoolAPIClient(shadowed_srv.url, timeout=10.0)
            fb = run(execute_tool("get_schools_by_combination", {"code": "ST1044", "limit": 5}, shadow_client))
            self.assertTrue(fb["ok"])
            self.assertGreater(fb["total_matches"], 0)
            self.assertTrue(any("fallback" in n for n in fb["notes"]))

    def test_compare_schools_real_data(self):
        res = run(execute_tool("compare_schools", {
            "schools": [
                "CHAVAKALI HIGH SCHOOL",
                "MUSINGU HIGH SCH",
            ]
        }, self.client))
        self.assertTrue(res["ok"])
        self.assertEqual(res["compared_count"], 2)
        self.assertIn("school_fees", res["unavailable_comparison_fields"])
        names = [s["name"] for s in res["schools"]]
        self.assertIn("CHAVAKALI HIGH SCHOOL", names)
        self.assertIn("MUSINGU HIGH SCH", names)

    def test_compare_schools_validation(self):
        too_few = run(execute_tool("compare_schools", {"schools": ["CHAVAKALI HIGH SCHOOL"]}, self.client))
        self.assertFalse(too_few["ok"])

        unresolved = run(execute_tool("compare_schools", {"schools": ["FAKE A 999", "FAKE B 999"]}, self.client))
        self.assertFalse(unresolved["ok"])
        self.assertEqual(len(unresolved["issues"]), 2)

    def test_careers_empty_table_honest_reporting(self):
        res = run(execute_tool("get_careers", {}, self.client))
        self.assertTrue(res["ok"])
        self.assertEqual(res["data_status"], "empty")
        self.assertEqual(res["total_matches"], 0)

    def test_careers_client_side_filter_with_mocked_records(self):
        # Unit test solely for filtering logic (explicitly mocked, not real DB rows).
        mock_client = AsyncMock()
        mock_client.get.return_value = [
            {
                "id": 1,
                "name": "Example Engineer",
                "category": "STEM",
                "pathway": "STEM",
                "track": "PURE SCIENCES",
                "aliases": ["builder"],
                "description": "Test record",
            },
            {
                "id": 2,
                "name": "Example Artist",
                "category": "ARTS",
                "pathway": "ARTS & SPORTS SCIENCES",
                "track": "ARTS",
                "aliases": ["painter"],
                "description": "Test record",
            },
        ]
        res = run(execute_tool("get_careers", {"query": "engineer", "pathway": "STEM"}, mock_client))
        self.assertTrue(res["ok"])
        self.assertEqual(res["data_status"], "available")
        self.assertEqual(res["total_matches"], 1)
        self.assertEqual(res["careers"][0]["name"], "Example Engineer")

    def test_unknown_tool(self):
        res = run(execute_tool("nonexistent_tool", {}, self.client))
        self.assertFalse(res["ok"])
        self.assertIn("Unknown tool", res["error"])

    def test_school_id_path_traversal_blocked(self):
        res = run(execute_tool("get_school_details", {"school_id": "../../debug-all-combinations"}, self.client))
        self.assertFalse(res["ok"])

    def test_invalid_api_url_scheme_rejected(self):
        with self.assertRaises(ValueError):
            SchoolAPIClient("file:///etc/passwd")


class TestSchoolAPIFailures(unittest.TestCase):
    def test_server_500_error(self):
        with RealSchoolAPIServer(force_status=500) as srv:
            client = SchoolAPIClient(srv.url, timeout=5.0)
            with self.assertRaises(SchoolAPIServerError):
                run(client.get("/statistics"))
            res = run(execute_tool("get_statistics", {}, client))
            self.assertFalse(res["ok"])
            self.assertEqual(res["error_type"], "SchoolAPIServerError")

    def test_malformed_json_error(self):
        with RealSchoolAPIServer(malformed_json=True) as srv:
            client = SchoolAPIClient(srv.url, timeout=5.0)
            res = run(execute_tool("get_statistics", {}, client))
            self.assertFalse(res["ok"])
            self.assertIn("invalid JSON", res["error"])

    def test_timeout_error(self):
        with RealSchoolAPIServer(delay_seconds=0.8) as srv:
            client = SchoolAPIClient(srv.url, timeout=0.1)
            with self.assertRaises(SchoolAPITimeoutError):
                run(client.get("/statistics"))

    def test_unreachable_server(self):
        client = SchoolAPIClient("http://127.0.0.1:1", timeout=1.0)
        with patch("urllib.request.urlopen", side_effect=urllib.error.URLError(ConnectionRefusedError("refused"))):
            with self.assertRaises(SchoolAPIUnavailableError):
                run(client.get("/statistics"))
            res = run(execute_tool("get_statistics", {}, client))
            self.assertFalse(res["ok"])
            self.assertEqual(res["error_type"], "SchoolAPIUnavailableError")

    def test_not_found_error(self):
        with RealSchoolAPIServer() as srv:
            client = SchoolAPIClient(srv.url, timeout=5.0)
            with self.assertRaises(SchoolAPINotFoundError):
                run(client.get("/schools/does-not-exist-id"))


if __name__ == "__main__":
    unittest.main()
