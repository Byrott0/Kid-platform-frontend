import json
from collections.abc import Callable
from typing import Any
from app.models.llm_model import LLMModel
from ollama import chat, ChatResponse

class ModelTools(LLMModel):

  def generate_with_tools(
        self,
        messages: list,
        tools: list[Callable],
        max_tool_rounds: int = 3,
    ) -> str:
        tool_map = {tool.__name__: tool for tool in tools}

        try:
            for _ in range(max_tool_rounds):
                response: ChatResponse = chat(
                    model=self.model_name,
                    messages=messages,
                    tools=tools,
                    options=self.default_options,
                )
                assistant_message = self._get_response_message(response)
                messages.append(assistant_message)

                tool_calls = self._get_message_value(assistant_message, "tool_calls") or []

                if not tool_calls:
                    return self._get_message_value(assistant_message, "content") or ""

                for tool_call in tool_calls:
                    tool_name = self._get_tool_call_name(tool_call)
                    tool_arguments = self._get_tool_call_arguments(tool_call)
                    tool = tool_map.get(tool_name)

                    if tool is None:
                        tool_result: Any = {"error": f"Onbekende tool: {tool_name}"}
                    else:
                        tool_result = tool(**tool_arguments)

                    messages.append(
                        {
                            "role": "tool",
                            "name": tool_name,
                            "content": json.dumps(tool_result, ensure_ascii=False),
                        }
                    )

            final_response: ChatResponse = chat(
                model=self.model_name,
                messages=messages,
                options=self.default_options,
            )
            final_message = self._get_response_message(final_response)
            return self._get_message_value(final_message, "content") or self._build_fallback_response(messages)
        except Exception as e:
            print(f"fout opgetreden bij tool calling {e}")
            raise

  def _build_fallback_response(self, messages: list[dict]) -> str:
        tool_messages = [
            message
            for message in messages
            if self._get_message_value(message, "role") == "tool"
        ]

        if not tool_messages:
            return (
                "Ik kon nog geen antwoord vormen. Kun je je vraag iets concreter maken, "
                "bijvoorbeeld met het soort activiteit, doelgroep en stadsdeel?"
            )

        return (
            "Ik heb de subsidie-informatie opgehaald, maar kon er nog geen duidelijk "
            "antwoord van maken. Kun je kort aangeven voor welke activiteit, doelgroep "
            "en welk stadsdeel je subsidie zoekt?"
        )

  def _get_response_message(self, response: ChatResponse) -> Any:
        if isinstance(response, dict):
            return response["message"]

        return response.message

  def _get_message_value(self, message: Any, key: str) -> Any:
        if isinstance(message, dict):
            return message.get(key)

        return getattr(message, key, None)

  def _get_tool_call_name(self, tool_call: Any) -> str:
        function = self._get_message_value(tool_call, "function")
        name = self._get_message_value(function, "name")

        return name or ""

  def _get_tool_call_arguments(self, tool_call: Any) -> dict:
        function = self._get_message_value(tool_call, "function")
        arguments = self._get_message_value(function, "arguments") or {}

        if isinstance(arguments, str):
            return json.loads(arguments)

        return dict(arguments)
