import unittest

from services.search_text import normalize_school_search


class TestSchoolSearchNormalization(unittest.TestCase):
    def test_collapses_all_whitespace_and_casefolds(self):
        self.assertEqual(normalize_school_search("  Moi   Girls\tHigh  "), "moigirlshigh")

    def test_empty_values_remain_empty(self):
        self.assertEqual(normalize_school_search(None), "")
        self.assertEqual(normalize_school_search(" \n\t "), "")


if __name__ == "__main__":
    unittest.main()
