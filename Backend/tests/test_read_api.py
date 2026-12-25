import unittest

from Main import health
from routers.search import search_schools


class TestReadApi(unittest.TestCase):
    def test_health_checks_database(self):
        self.assertEqual(health(), {"status": "healthy", "database": "reachable"})

    def test_pathway_and_county_filters_return_matching_schools(self):
        rows = search_schools(
            county="NAIROBI",
            subjects=[],
            pathway="STEM",
            limit=25,
        )

        self.assertGreater(len(rows), 0)
        for school in rows:
            self.assertEqual(school["county"], "NAIROBI")
            self.assertTrue(school["matching_combinations"])
            self.assertTrue(
                all(
                    "STEM" in (combo.get("pathway") or "").upper()
                    for combo in school["matching_combinations"]
                )
            )


if __name__ == "__main__":
    unittest.main()
