import os
import sys
import unittest
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
os.environ["DATABASE_URL"] = f"sqlite:///{BACKEND_DIR.joinpath('schools.db').as_posix()}"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from routers.search import search_schools
from routers.subject_combinations import get_subject_combinations


class TestSubjectCombinationsAgainstRealDatabase(unittest.TestCase):
    def test_general_stem_combinations_are_distinct_and_offered(self):
        combinations = get_subject_combinations(pathway="STEM")

        self.assertGreater(len(combinations), 0)
        codes = [item["code"] for item in combinations]
        self.assertEqual(len(codes), len(set(codes)))
        self.assertTrue(all(item["pathway"] == "STEM" for item in combinations))
        self.assertTrue(all(item["school_count"] > 0 for item in combinations))

    def test_kiambu_stem_combinations_match_kiambu_school_search(self):
        combinations = get_subject_combinations(pathway="STEM", county="KIAMBU")
        matching_schools = search_schools(pathway="STEM", county="KIAMBU", subjects=[], limit=500)

        self.assertGreater(len(combinations), 0)
        self.assertTrue(all(item["pathway"] == "STEM" for item in combinations))
        school_search_codes = {
            combination["code"]
            for school in matching_schools
            for combination in school["matching_combinations"]
        }
        self.assertEqual({item["code"] for item in combinations}, school_search_codes)

    def test_alliance_high_stem_combinations_match_school_search(self):
        combinations = get_subject_combinations(pathway="STEM", school_name="Alliance High")
        matching_schools = search_schools(pathway="STEM", school_name="Alliance High", subjects=[], limit=500)

        self.assertGreater(len(combinations), 0)
        self.assertTrue(all(item["pathway"] == "STEM" for item in combinations))
        school_search_codes = {
            combination["code"]
            for school in matching_schools
            for combination in school["matching_combinations"]
        }
        self.assertEqual({item["code"] for item in combinations}, school_search_codes)

    def test_nonexistent_pathway_returns_no_combinations(self):
        self.assertEqual(
            get_subject_combinations(pathway="NO SUCH PATHWAY"),
            [],
        )


if __name__ == "__main__":
    unittest.main()
