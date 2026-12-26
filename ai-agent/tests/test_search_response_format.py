import sys
import unittest
from pathlib import Path
from unittest.mock import patch

AGENT_DIR = Path(__file__).resolve().parents[1]
if str(AGENT_DIR) not in sys.path:
    sys.path.insert(0, str(AGENT_DIR))

from agent import (
    SchoolFinderAgent,
    _format_school_details_result,
    _format_school_search_result,
    _format_subject_combinations_result,
    _format_basic_kjsea_answer,
    _infer_school_details_name,
    _infer_school_search_args,
    _search_result_matches_inferred_filters,
)
from memory import ConversationStore


class TestSearchResponseFormat(unittest.TestCase):
    def test_subject_combinations_response_shows_only_verified_records_and_counts(self):
        response = _format_subject_combinations_result(
            {
                "pathway": "STEM",
                "county": "KIAMBU",
                "school_name": None,
                "track": None,
                "total_matches": 1,
                "combinations": [
                    {
                        "code": "ST1042",
                        "name": "Agriculture,Biology,Chemistry",
                        "pathway": "STEM",
                        "track": "PURE SCIENCES",
                        "school_count": 34,
                    }
                ],
            }
        )

        self.assertIn("1 distinct subject combinations in STEM in Kiambu County", response)
        self.assertIn("**ST1042** — Agriculture, Biology, Chemistry", response)
        self.assertIn("PURE SCIENCES · 34 schools", response)

    def test_subject_combinations_formatter_keeps_empty_results_empty(self):
        response = _format_subject_combinations_result(
            {"pathway": "NO SUCH PATHWAY", "total_matches": 0, "combinations": []}
        )

        self.assertIn("couldn't find any subject combinations", response)
        self.assertNotIn("ST1042", response)

    def test_agent_does_not_repeat_model_empty_claim_for_nonempty_pathway_data(self):
        class FakeOllama:
            model = "qwen3:8b"

            async def chat(self, messages, tools=None):
                if any(message.get("role") == "tool" for message in messages):
                    return {"message": {"role": "assistant", "content": "There are no combinations."}}
                return {
                    "message": {
                        "role": "assistant",
                        "tool_calls": [{
                            "function": {
                                "name": "get_subject_combinations",
                                "arguments": {"track": "STEM"},
                            }
                        }],
                    }
                }

        async def fake_execute(tool_name, arguments, client):
            self.assertEqual(tool_name, "get_subject_combinations")
            self.assertEqual(arguments, {"track": "STEM"})
            return {
                "ok": True,
                "pathway": "STEM",
                "track": None,
                "county": None,
                "school_name": None,
                "total_matches": 1,
                "combinations": [{
                    "code": "ST1042",
                    "name": "Agriculture,Biology,Chemistry",
                    "pathway": "STEM",
                    "track": "PURE SCIENCES",
                    "school_count": 34,
                }],
            }

        class ImmediateResult:
            @staticmethod
            def run(coroutine):
                try:
                    coroutine.send(None)
                except StopIteration as completed:
                    return completed.value
                finally:
                    coroutine.close()
                raise AssertionError("Agent unexpectedly yielded to external I/O")

        agent = SchoolFinderAgent(FakeOllama(), object(), ConversationStore())
        with patch("agent.execute_tool", fake_execute):
            result = ImmediateResult.run(agent.run("What subject combinations are available in STEM?"))

        self.assertIn("I found 1 distinct subject combinations in STEM", result["response"])
        self.assertIn("**ST1042** — Agriculture, Biology, Chemistry", result["response"])
        self.assertNotIn("There are no combinations", result["response"])

    def test_basic_kjsea_answer_is_concise_and_avoids_unverified_placement_claims(self):
        answer = _format_basic_kjsea_answer(
            "What does KJSEA do in the Grade 9 to Grade 10 transition?"
        )

        self.assertEqual(
            answer,
            "KJSEA (Kenya Junior School Education Assessment) measures learners' competencies, "
            "provides feedback, and is designed to guide their choice of senior-school pathway.",
        )
        self.assertIsNone(_format_basic_kjsea_answer("What is the KJSEA placement process?"))

    def test_search_response_is_concise_and_uses_only_returned_records(self):
        response = _format_school_search_result(
            {
                "total_matches": 249,
                "offset": 0,
                "next_offset": 5,
                "filters_applied": {"county": "KIAMBU", "pathway": "STEM"},
                "schools": [
                    {
                        "name": "ALLIANCE GIRLS",
                        "sub_county": "Kiambu",
                        "gender": "GIRLS",
                        "accommodation": "BOARDING",
                        "cluster": "C1",
                        "matching_combinations_count": 14,
                        "matching_combinations_preview": [
                            {"code": "ST1001", "name": "Biology, Chemistry, Physics"},
                            {"code": "ST1002", "name": "Biology, Chemistry, Computer Studies"},
                            {"code": "ST1003", "name": "Agriculture, Biology, Chemistry"},
                        ],
                    }
                ],
            }
        )

        self.assertIn("I found 249 schools", response)
        self.assertIn("in Kiambu County for STEM", response)
        self.assertIn("**1. ALLIANCE GIRLS**", response)
        self.assertIn("showing 3 of 14", response)
        self.assertIn("ST1001 — Biology, Chemistry, Physics", response)
        self.assertIn("ask me to show the next group", response)
        self.assertNotIn("recommendation", response.lower())
        self.assertNotIn("next steps", response.lower())

    def test_agent_returns_grounded_search_format_instead_of_verbose_model_summary(self):
        class FakeOllama:
            model = "qwen3:8b"

            async def chat(self, messages, tools=None):
                if any(message.get("role") == "tool" for message in messages):
                    return {"message": {"role": "assistant", "content": "Here is a summary of the data provided. Next Steps: ..."}}
                if tools is not None:
                    return {
                        "message": {
                            "role": "assistant",
                            "tool_calls": [
                                {
                                    "function": {
                                        "name": "search_schools",
                                        "arguments": {"county": "Kiambu County", "pathway": "STEM"},
                                    }
                                },
                                {
                                    "function": {
                                        "name": "get_filter_options",
                                        "arguments": {},
                                    }
                                },
                            ],
                        }
                    }
                return {"message": {"role": "assistant", "content": "Here is a summary of the data provided. Next Steps: ..."}}

        async def fake_execute(tool_name, arguments, client):
            if tool_name == "search_schools":
                return {
                    "ok": True,
                    "total_matches": 1,
                    "returned": 1,
                    "offset": 0,
                    "next_offset": None,
                    "filters_applied": {"county": "KIAMBU", "pathway": "STEM"},
                    "schools": [
                        {
                            "school_id": "school-1",
                            "name": "Alliance Girls",
                            "county": "KIAMBU",
                            "gender": "GIRLS",
                            "accommodation": "BOARDING",
                            "cluster": "C1",
                            "match_count": 1,
                            "matching_combinations_count": 1,
                            "matching_combinations_preview": [
                                {"code": "ST1042", "name": "Agriculture,Biology,Chemistry"}
                            ],
                        }
                    ],
                    "notes": [],
                }
            return {"ok": True, "options": {}}

        class ImmediateResult:
            @staticmethod
            def run(coroutine):
                try:
                    coroutine.send(None)
                except StopIteration as completed:
                    return completed.value
                finally:
                    coroutine.close()
                raise AssertionError("Agent unexpectedly yielded to external I/O")

        agent = SchoolFinderAgent(FakeOllama(), object(), ConversationStore())
        with patch("agent.execute_tool", fake_execute):
            result = ImmediateResult.run(agent.run("Find Kiambu STEM schools"))

        self.assertIn("I found 1 school matching your search", result["response"])
        self.assertIn("**1. Alliance Girls**", result["response"])
        self.assertIn("ST1042 — Agriculture, Biology, Chemistry", result["response"])
        self.assertNotIn("Here is a summary", result["response"])
        self.assertNotIn("Next Steps", result["response"])
        self.assertEqual(
            [tool["name"] for tool in result["tools_used"]],
            ["search_schools", "get_filter_options"],
        )

    def test_agent_runs_explicit_search_when_model_skips_search_tool(self):
        class FakeOllama:
            model = "qwen3:8b"

            async def chat(self, messages, tools=None):
                return {"message": {"role": "assistant", "content": "Let me find those schools."}}

        class FakeSchoolClient:
            def __init__(self):
                self.params = None

            async def get(self, path, params=None):
                self.params = params
                return []

        class ImmediateResult:
            @staticmethod
            def run(coroutine):
                try:
                    coroutine.send(None)
                except StopIteration as completed:
                    return completed.value
                finally:
                    coroutine.close()
                raise AssertionError("Agent unexpectedly yielded to external I/O")

        client = FakeSchoolClient()
        agent = SchoolFinderAgent(FakeOllama(), client, ConversationStore())
        result = ImmediateResult.run(
            agent.run("Find schools named No Such School 900 in Kiambu County that offer STEM")
        )

        self.assertEqual(
            client.params,
            {"school_name": "No Such School 900", "county": "KIAMBU", "pathway": "STEM"},
        )
        self.assertIn("couldn't find schools", result["response"])
        self.assertEqual(result["tools_used"][0]["name"], "search_schools")

    def test_school_details_formatter_lists_exact_codes_and_supports_more(self):
        response = _format_school_details_result(
            {
                "ok": True,
                "school": {
                    "name": "Alliance Girls",
                    "total_combinations": 10,
                    "combinations_offset": 0,
                    "combinations": [
                        {"code": f"ST{1000 + index}", "name": f"Biology,Subject {index},Physics"}
                        for index in range(8)
                    ],
                },
            }
        )

        self.assertIn("has 10 subject combinations recorded", response)
        self.assertIn("**ST1000** — Biology, Subject 0, Physics", response)
        self.assertIn("ask me to show the next group", response)

    def test_agent_uses_full_school_details_for_a_combination_followup(self):
        class FakeOllama:
            model = "qwen3:8b"

            async def chat(self, messages, tools=None):
                if any(message.get("role") == "tool" for message in messages):
                    return {"message": {"role": "assistant", "content": "A verbose answer that may omit the codes."}}
                return {
                    "message": {
                        "role": "assistant",
                        "tool_calls": [
                            {
                                "function": {
                                    "name": "search_schools",
                                    "arguments": {"school_name": "Alliance Girls", "pathway": "STEM"},
                                }
                            }
                        ],
                    }
                }

        async def fake_execute(tool_name, arguments, client):
            if tool_name == "search_schools":
                return {
                    "ok": True,
                    "total_matches": 1,
                    "returned": 1,
                    "offset": 0,
                    "next_offset": None,
                    "filters_applied": {"school_name": "Alliance Girls", "pathway": "STEM"},
                    "schools": [{"school_id": "alliance-girls-id", "name": "Alliance Girls"}],
                }
            return {
                "ok": True,
                "school": {
                    "name": "Alliance Girls",
                    "total_combinations": 2,
                    "combinations_offset": 0,
                    "combinations": [
                        {"code": "ST1042", "name": "Agriculture,Biology,Chemistry"},
                        {"code": "SS2095", "name": "Business Studies,Computer Studies,History & Citizenship"},
                    ],
                },
            }

        class ImmediateResult:
            @staticmethod
            def run(coroutine):
                try:
                    coroutine.send(None)
                except StopIteration as completed:
                    return completed.value
                finally:
                    coroutine.close()
                raise AssertionError("Agent unexpectedly yielded to external I/O")

        self.assertEqual(_infer_school_details_name("Which subject combinations does Alliance Girls offer?"), "Alliance Girls")
        agent = SchoolFinderAgent(FakeOllama(), object(), ConversationStore())
        with patch("agent.execute_tool", fake_execute):
            result = ImmediateResult.run(agent.run("Which subject combinations does Alliance Girls offer?"))

        self.assertEqual(result["tools_used"][-1]["name"], "get_school_details")
        self.assertIn("has 2 subject combinations recorded", result["response"])
        self.assertIn("**ST1042** — Agriculture, Biology, Chemistry", result["response"])
        self.assertIn("**SS2095** — Business Studies, Computer Studies, History & Citizenship", result["response"])

    def test_search_argument_inference_uses_prior_range_for_more_results(self):
        args = _infer_school_search_args(
            "Show me the next five schools.",
            [
                {"role": "user", "content": "Find STEM schools in Kiambu County."},
                {
                    "role": "assistant",
                    "content": "I found 249 schools matching your search in Kiambu County for STEM. Here are results 1–5 of 249:",
                },
            ],
        )

        self.assertEqual(args, {"county": "Kiambu", "pathway": "STEM", "offset": 5, "limit": 5})

        first_page = {"offset": 0, "filters_applied": {"county": "KIAMBU", "pathway": "STEM"}}
        second_page = {"offset": 5, "filters_applied": {"county": "KIAMBU", "pathway": "STEM"}}
        self.assertFalse(_search_result_matches_inferred_filters(first_page, args))
        self.assertTrue(_search_result_matches_inferred_filters(second_page, args))

    def test_followup_page_uses_its_offset_and_does_not_claim_more_when_finished(self):
        response = _format_school_search_result(
            {
                "total_matches": 7,
                "offset": 5,
                "next_offset": None,
                "filters_applied": {"county": "KIAMBU", "pathway": "STEM"},
                "schools": [
                    {"name": "SCHOOL SIX", "matching_combinations_count": 1},
                    {"name": "SCHOOL SEVEN", "matching_combinations_count": 0},
                ],
            }
        )

        self.assertIn("results 6–7 of 7", response)
        self.assertNotIn("There are more results available", response)
        self.assertIn("Matching combinations recorded: 0", response)
        self.assertIn("names are unavailable in the returned record", response)

    def test_no_match_response_does_not_create_school_records(self):
        response = _format_school_search_result(
            {
                "total_matches": 0,
                "offset": 0,
                "next_offset": None,
                "filters_applied": {"county": "KIAMBU", "pathway": "STEM"},
                "schools": [],
            }
        )

        self.assertIn("couldn't find schools", response)
        self.assertNotIn("ALLIANCE", response)
        self.assertNotIn("0 schools", response)


if __name__ == "__main__":
    unittest.main()
