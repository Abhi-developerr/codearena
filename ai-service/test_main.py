import asyncio
from types import SimpleNamespace
import unittest
from unittest.mock import patch

from fastapi import HTTPException

import main


class AiCoachTests(unittest.TestCase):
    def test_coach_rejects_missing_service_token(self):
        request = main.CoachRequest(
            action="HINT",
            system_prompt="system",
            user_prompt="question",
        )

        with patch.dict(
            "os.environ",
            {"AI_SERVICE_TOKEN": "expected", "GEMINI_API_KEY": "configured"},
        ):
            with self.assertRaises(HTTPException) as error:
                asyncio.run(main.coach(request, service_token="wrong"))

        self.assertEqual(error.exception.status_code, 401)

    def test_coach_returns_provider_content(self):
        with patch.dict(
            "os.environ",
            {"AI_SERVICE_TOKEN": "expected", "GEMINI_API_KEY": "configured"},
        ):
            for action, expected_guidance in (
                ("HINT", "one progressive hint"),
                ("EXPLAIN", "time and space complexity"),
                ("REVIEW", "Review the submitted code"),
            ):
                with self.subTest(action=action):
                    model = FakeChatModel()
                    with patch.object(
                        main,
                        "ChatGoogleGenerativeAI",
                        return_value=model,
                    ):
                        response = asyncio.run(
                            main.coach(
                                main.CoachRequest(
                                    action=action,
                                    system_prompt="system",
                                    user_prompt="question",
                                ),
                                service_token="expected",
                            )
                        )

                    self.assertEqual(response.response, "Try a hash map.")
                    self.assertIn(expected_guidance, model.messages[0].content)


class FakeChatModel:
    async def ainvoke(self, messages):
        self.messages = messages
        return SimpleNamespace(content=" Try a hash map. ")
