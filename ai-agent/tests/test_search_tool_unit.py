import sys
import unittest
from pathlib import Path

AGENT_DIR = Path(__file__).resolve().parents[1]
if str(AGENT_DIR) not in sys.path:
    sys.path.insert(0, str(AGENT_DIR))

from tools import tool_search_schools


def run_without_io(coroutine):
    """Run a coroutine that must complete without yielding to external I/O."""
    try:
        coroutine.send(None)
    except StopIteration as completed:
        return completed.value
    finally:
        coroutine.close()
    raise AssertionError("Search tool unexpectedly yielded to asynchronous I/O")


class FakeSchoolClient:
    def __init__(self, rows):
        self.rows = rows
        self.calls = []

    async def get(self, path, params=None):
        self.calls.append((path, params))
        return self.rows


def school_row(index: int, pathway: str = "STEM") -> dict:
    return {
        "school_id": f"school-{index:02d}",
        "name": f"School {index:02d}",
        "county": "NAIROBI",
        "sub_county": None,
        "cluster": "C1",
        "gender": "MIXED",
        "accommodation": "DAY",
        "stats": {"stem": 8, "social": 3, "arts": 1, "total": 12},
        "recommendation_score": 100,
        "matching_combinations": [
            {
                "code": "ST1048",
                "name": "Biology,Chemistry,Physics",
                "pathway": pathway,
                "track": "PURE SCIENCES",
                "cluster": "C1",
                "gender": "MIXED",
                "accommodation": "DAY",
            }
        ],
    }


class TestSearchToolUnit(unittest.TestCase):
    def test_nairobi_county_stem_query_is_grounded_and_concise(self):
        client = FakeSchoolClient([school_row(i) for i in range(1, 13)])

        result = run_without_io(
            tool_search_schools(
                client,
                {"county": "Nairobi County", "pathway": "STEM"},
            )
        )

        self.assertEqual(
            client.calls,
            [("/search", {"county": "NAIROBI", "pathway": "STEM"})],
        )
        self.assertEqual(result["filters_applied"]["county"], "NAIROBI")
        self.assertEqual(result["filters_applied"]["pathway"], "STEM")
        self.assertEqual(result["total_matches"], 12)
        self.assertEqual(result["returned"], 5)
        self.assertEqual(result["offset"], 0)
        self.assertEqual(result["next_offset"], 5)
        self.assertEqual(result["schools"][0]["name"], "School 01")
        self.assertEqual(
            result["schools"][0]["matching_combinations_preview"][0]["name"],
            "Biology,Chemistry,Physics",
        )
        self.assertNotIn("recommendation_score", result["schools"][0])
        self.assertNotIn("stats", result["schools"][0])
        self.assertTrue(any("More matching schools are available" in n for n in result["notes"]))

    def test_search_schools_returns_next_page_without_repeating_first_page(self):
        client = FakeSchoolClient([school_row(i) for i in range(1, 13)])

        result = run_without_io(
            tool_search_schools(
                client,
                {"county": "Nairobi County", "pathway": "STEM", "offset": 5},
            )
        )

        self.assertEqual(result["total_matches"], 12)
        self.assertEqual(result["returned"], 5)
        self.assertEqual(result["offset"], 5)
        self.assertEqual(result["next_offset"], 10)
        self.assertEqual(result["schools"][0]["name"], "School 06")
        self.assertEqual(result["schools"][-1]["name"], "School 10")

    def test_search_schools_limits_combination_preview_without_losing_count(self):
        row = school_row(1)
        row["matching_combinations"] = [
            {"code": f"ST10{i}", "name": f"Subjects {i}", "pathway": "STEM", "track": "PURE SCIENCES"}
            for i in range(6)
        ]

        result = run_without_io(tool_search_schools(FakeSchoolClient([row]), {"county": "Nairobi"}))

        school = result["schools"][0]
        self.assertEqual(school["matching_combinations_count"], 6)
        self.assertEqual(len(school["matching_combinations_preview"]), 3)
        self.assertEqual(school["more_matching_combinations"], 3)

    def test_search_schools_reports_no_matches_without_fabricating_rows(self):
        client = FakeSchoolClient([])

        result = run_without_io(
            tool_search_schools(client, {"county": "Kiambu County", "pathway": "STEM"})
        )

        self.assertEqual(result["total_matches"], 0)
        self.assertEqual(result["returned"], 0)
        self.assertIsNone(result["next_offset"])
        self.assertEqual(result["schools"], [])
        self.assertEqual(result["filters_applied"]["county"], "KIAMBU")
        self.assertEqual(result["filters_applied"]["pathway"], "STEM")

    def test_pathway_filter_drops_unmatched_combinations(self):
        client = FakeSchoolClient([school_row(1, "SOCIAL SCIENCES")])

        result = run_without_io(
            tool_search_schools(client, {"county": "Nairobi", "pathway": "STEM"})
        )

        self.assertEqual(result["total_matches"], 0)
        self.assertEqual(result["schools"], [])


if __name__ == "__main__":
    unittest.main()
