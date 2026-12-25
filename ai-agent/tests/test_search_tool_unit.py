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
        self.assertEqual(result["returned"], 10)
        self.assertEqual(result["schools"][0]["name"], "School 01")
        self.assertEqual(
            result["schools"][0]["matching_combinations_preview"][0]["name"],
            "Biology,Chemistry,Physics",
        )
        self.assertNotIn("recommendation_score", result["schools"][0])
        self.assertNotIn("stats", result["schools"][0])
        self.assertTrue(any("More matching schools are available" in n for n in result["notes"]))

    def test_pathway_filter_drops_unmatched_combinations(self):
        client = FakeSchoolClient([school_row(1, "SOCIAL SCIENCES")])

        result = run_without_io(
            tool_search_schools(client, {"county": "Nairobi", "pathway": "STEM"})
        )

        self.assertEqual(result["total_matches"], 0)
        self.assertEqual(result["schools"], [])


if __name__ == "__main__":
    unittest.main()
