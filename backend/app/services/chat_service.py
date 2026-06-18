import re

from sqlalchemy.orm import Session

# from app.models.llm_model import LLMModel
from app.models.model_tools import ModelTools
from app.services.district_service import DistrictService, district_service
from app.services.get_prompts_service import (
    SUBBI_SYSTEM_MESSAGE,
    build_subsidies_overview_response,
)
from app.services.send_subsidy_info_service import SubsidyInfoService, subsidy_info_service


class ChatService:
    max_response_chars = 1200
    max_response_bullets = 20
    language_replacements = {
        "Allgemeinen": "algemene",
        "Allgemeine": "algemene",
        "Allgemein": "algemeen",
        "Gemeinde Den Haag": "Gemeente Den Haag",
        "Gemeinde": "gemeente",
        "Subsidienoverzicht": "subsidieoverzicht",
        "Subventions-Überblick": "subsidieoverzicht",
        "Subsidie Overzicht": "Subsidieoverzicht",
        "Subsidien": "subsidies",
        " in der ": " van de ",
        "Vervrag": "Vervolgvraag",
        "Vervraag": "Vervolgvraag",
        "keine": "geen",
        "needed": "nodig",
        "sportsactiviteiten": "sportactiviteiten",
        "leeftijdsbeschikking": "leeftijdsvoorwaarde",
        "rechtsperson ": "rechtspersoon ",
        "voorwendselsonderhandelingen": "voorwaarden",
        "dekkingstakenplan": "dekkingsplan",
        "dekkingstaken": "dekkingsplan",
        "veronderstelt u te gebruiken": "wil je bekijken",
        "subsidievoor": "subsidie voor",
        "overlaps": "overlap",
        "vereisen:": "vereist meestal:",
        "/api/downloads/sociale-initiatieven-aanvraag formulier": "/api/downloads/sociale-initiatieven-aanvraagformulier",
    }

    def __init__(
        self,
        subsidy_info_service: SubsidyInfoService,
        district_service: DistrictService,
    ):
        self.llmtools = ModelTools()
        self.subsidy_info_service = subsidy_info_service
        self.district_service = district_service
        self.system_message = SUBBI_SYSTEM_MESSAGE

    def find_mentioned_district(self, user_message: str) -> str | None:
        normalized_message = user_message.lower()

        for option in self.district_service.get_district_options():
            label = option["label"].lower()
            district_id = self.district_service.district_option_ids.get(option["id"])

            if label in normalized_message or (district_id and district_id in normalized_message):
                return option["label"]

        return None

    def is_subsidies_overview_request(self, user_message: str) -> bool:
        normalized_message = user_message.lower()

        return (
            ("subsidie" in normalized_message or "subsidies" in normalized_message)
            and any(term in normalized_message for term in ("pagina", "website", "site", "link", "overzicht"))
            and any(term in normalized_message for term in ("breng", "stuur", "open", "naar", "geef"))
        )

    def get_district_limit(self, db: Session, district_name: str) -> dict | None:
        normalized_district_name = district_name.lower().replace(" ", "-")

        for option in self.district_service.get_district_options():
            if option["label"].lower() == district_name.lower():
                normalized_district_name = self.district_service.district_option_ids.get(
                    option["id"],
                    normalized_district_name,
                )
                break

        district = self.district_service.get_district_with_subsidy_limit(
            db,
            normalized_district_name,
        )

        if district is None:
            return None

        return {
            "id": district["id"],
            "name": district["name"],
            "subsidy_limit": self.district_service.format_euro(district["subsidy_limit"]),
        }

    def build_compressed_tool_context(self, user_message: str, db: Session) -> str:
        matched_topics = self.subsidy_info_service.find_subsidies_by_topic(user_message)
        topic_lines = []
        normalized_message = user_message.lower()
        asks_for_overview = (
            ("subsidie" in normalized_message or "subsidies" in normalized_message)
            and any(term in normalized_message for term in ("pagina", "website", "site", "link", "overzicht"))
            and any(term in normalized_message for term in ("breng", "stuur", "open", "naar", "geef"))
        )

        for topic in matched_topics[:2]:
            documents = ", ".join(topic["documents"][:3])
            download_url = topic.get("download_url")
            download_context = f"; download_url={download_url}" if download_url else ""
            topic_lines.append(
                (
                    f"- titel={topic['title']}; onderwerp={topic['label']}; "
                    f"samenvatting={topic['summary']}; voor_wie={topic['for_who']}; "
                    f"documenten={documents}; url={topic['url']}{download_context}"
                )
            )

        if not topic_lines:
            topics = self.subsidy_info_service.get_subsidy_topics()
            topic_lines = [
                f"- onderwerp={topic['label']}; titel={topic['title']}; url={topic['url']}"
                for topic in topics
            ]

        context_parts = [
            "Gecomprimeerde tool-context. Gebruik alleen deze brondata voor subsidies en URLs.",
            "Kopieer titels, documentnamen, stadsdeellimieten en URLs letterlijk. Niet parafraseren.",
            (
                "De gebruiker vraagt om de algemene subsidiepagina. Antwoord met de algemene "
                "overzichtslink en maak geen andere links."
                if asks_for_overview
                else (
                    "Antwoord met maximaal 2 bullets en 1 korte vervolgvraag. "
                    "Noem geen interne ids. Zeg 'kan mogelijk passen' bij twijfel. "
                    "Als een regeling gesloten is, zeg dat kort. "
                    "Als download_url aanwezig is en de gebruiker vraagt naar aanvragen, "
                    "formulieren, documenten of sociale initiatieven in de wijk, geef dan "
                    "een Markdown-link naar dat downloadbestand."
                )
            ),
            "Relevante subsidies:",
            *topic_lines,
            f"Algemeen subsidieoverzicht: {self.subsidy_info_service.subsidies_overview_url}",
        ]

        district_name = self.find_mentioned_district(user_message)
        if district_name:
            district_limit = self.get_district_limit(db, district_name)
            if district_limit:
                context_parts.append(
                    (
                        "Genoemd stadsdeel: "
                        f"{district_limit['name']} met subsidielimiet {district_limit['subsidy_limit']}."
                    )
                )

        return "\n".join(context_parts)

    def build_history_messages(self, history: list[dict], limit: int = 8) -> list[dict]:
        history_messages = []

        for message in history[-limit:]:
            role = message.get("role")
            content = message.get("content")

            if role not in {"user", "assistant"} or not content:
                continue

            history_messages.append(
                {
                    "role": role,
                    "content": content,
                }
            )

        return history_messages

    def find_unknown_urls(self, response: str) -> list[str]:
        urls = [
            url.rstrip(").,]")
            for url in re.findall(r"https?://[^\s)]+", response)
        ]
        allowed_urls = self.subsidy_info_service.get_allowed_urls()

        return [
            url
            for url in urls
            if url not in allowed_urls
        ]

    def correct_response_urls(self, response: str, messages: list[dict]) -> str:
        corrected_response = response

        for url in self.find_unknown_urls(response):
            corrected_response = corrected_response.replace(
                url,
                self.subsidy_info_service.subsidies_overview_url,
            )

        return corrected_response

    def is_response_too_long(self, response: str) -> bool:
        bullet_count = len(re.findall(r"^\s*[-*]\s+", response, flags=re.MULTILINE))

        return (
            len(response) > self.max_response_chars
            or bullet_count > self.max_response_bullets
        )

    def shorten_response(self, response: str, messages: list[dict]) -> str:
        lines = [
            line
            for line in response.strip().splitlines()
            if line.strip()
        ]
        shortened_response = "\n".join(lines[:4])

        if len(shortened_response) > self.max_response_chars:
            candidate = shortened_response[: self.max_response_chars + 1]
            sentence_endings = [
                candidate.rfind(ending)
                for ending in (".", "?", "!")
            ]
            last_sentence_end = max(sentence_endings)

            if last_sentence_end >= self.max_response_chars // 2:
                shortened_response = candidate[: last_sentence_end + 1]
            else:
                shortened_response = candidate[: self.max_response_chars].rsplit(" ", 1)[0]

        return shortened_response.rstrip(".:,; ") + "." 

    def sanitize_language_artifacts(self, response: str) -> str:
        sanitized_response = response

        for artifact, replacement in self.language_replacements.items():
            sanitized_response = sanitized_response.replace(artifact, replacement)

        return sanitized_response

    def should_include_social_initiatives_form(self, user_message: str) -> bool:
        normalized_message = user_message.lower()
        topic_terms = ("sociale initiatieven", "wijk", "welzijn", "sociale")

        return any(term in normalized_message for term in topic_terms)

    def add_social_initiatives_form_link(self, response: str, user_message: str) -> str:
        form_url = self.subsidy_info_service.social_initiatives_application_form_url

        if not self.should_include_social_initiatives_form(user_message):
            return response

        response_without_duplicate_form_links = re.sub(
            r"\n?\s*\[Aanvraagformulier sociale initiatieven in de wijk\]\(/api/downloads/sociale-initiatieven-aanvraag\s*formulier\)\.?",
            "",
            response,
            flags=re.IGNORECASE,
        )

        if form_url in response_without_duplicate_form_links:
            return response_without_duplicate_form_links

        return (
            response_without_duplicate_form_links.rstrip()
            + "\n\nDownload het aanvraagformulier hier: "
            + f"[Aanvraagformulier sociale initiatieven in de wijk]({form_url})."
        )

    def send_anonymous_message(
        self,
        user_message: str,
        db: Session,
        history: list[dict] | None = None,
    ) -> str:
        if self.is_subsidies_overview_request(user_message):
            return build_subsidies_overview_response(
                self.subsidy_info_service.subsidies_overview_url,
            )

        messages = [
            {"role": "system", "content": self.system_message},
            {
                "role": "system",
                "content": (
                    self.build_compressed_tool_context(user_message, db)
                    + "\nAls de gebruiker vraagt om de subsidiespagina van Gemeente Den Haag, "
                    "gebruik dan exact de algemene overzichtslink uit deze context."
                    "\nBeantwoord alleen de laatste gebruikersvraag. Verzin geen gebruikersdetails, "
                    "aantallen, stadsdelen of activiteiten die niet in de vraag staan."
                ),
            },
            *self.build_history_messages(history or [], limit=4),
            {"role": "user", "content": user_message},
        ]

        response = self.llmtools.generate(messages)
        response = self.sanitize_language_artifacts(response)

        if self.find_unknown_urls(response):
            response = self.correct_response_urls(response, messages)

        if self.is_response_too_long(response):
            response = self.shorten_response(response, messages)

        response = self.add_social_initiatives_form_link(response, user_message)

        return response


chat_service = ChatService(
    subsidy_info_service=subsidy_info_service,
    district_service=district_service,
)
