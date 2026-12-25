import unittest

from fastapi import HTTPException

from routers.careers import authorize_career_write


class TestCareerWriteAuth(unittest.TestCase):
    def test_write_disabled_without_server_secret(self):
        with self.assertRaises(HTTPException) as error:
            authorize_career_write("supplied", "")
        self.assertEqual(error.exception.status_code, 503)

    def test_wrong_or_missing_token_is_rejected(self):
        for token in (None, "wrong"):
            with self.subTest(token=token):
                with self.assertRaises(HTTPException) as error:
                    authorize_career_write(token, "configured-secret")
                self.assertEqual(error.exception.status_code, 403)

    def test_matching_token_is_accepted(self):
        authorize_career_write("configured-secret", "configured-secret")


if __name__ == "__main__":
    unittest.main()
