import re

from sqlalchemy.orm import Session

from app.models.model_tools import ModelTools
from app.services.send_subsidy_info_service import SubsidyInfoService, subsidy_info_service
from app.services.district_service import DistrictService, district_service

class ChatFlowService:
    max_option_summary_chars = 750
    summary_language_replacements = {
        "De Haags Sport Initiatief": "Het Haags Sport Initiatief",
        "indienere criteria": "indieningscriteria",
        "indienere": "indienings",
    }

    # constructor voor erfen andere classes
    def __init__(self, subsidy_info_service: SubsidyInfoService, district_service: DistrictService):
        self.subsidy_info_service = subsidy_info_service
        self.district_service = district_service
        self.llmtools = ModelTools()
        

    def get_start_message(self) -> dict: # chatflow
        return {
            "message": (
                "Hi, Ik ben Subbi de chatbot! Ik zal je graag van dienst zijn met vragen over subsidies hier in Den Haag! "
                "Waarmee kan ik je helpen?"
            ),
            "options": [
                {
                    "id": "subsidies_den_haag",
                    "label": "Welke subsidies zijn er in Den Haag?",
                },
                {
                    "id": "subsidielimiet_stadsdeel",
                    "label": "Wat is de subsidielimiet per stadsdeel?",
                },
                {
                    "id": "subsidie_aanvragen",
                    "label": "Ik wil een subsidie aanvragen",
                },
                {
                    "id": "aanmerking_checken",
                    "label": "Kom ik in aanmerking voor subsidie?",
                },
                {
                    "id": "documenten_nodig",
                    "label": "Welke documenten heb ik nodig?",
                },
            ],
        }

    def handle_option(self, option_id: str, db: Session) -> dict: # chatflow
        if option_id in self.district_service.district_option_ids:
            response = self._get_district_subsidy_limit_response(option_id, db)
            return self._with_llm_option_summary(option_id, response)

        if option_id.startswith("aanvraag_"):
            response = self._get_application_topic_response(option_id.replace("aanvraag_", ""))
            return self._with_llm_option_summary(option_id, response)

        if option_id.startswith("documenten_"):
            response = self._get_documents_topic_response(option_id.replace("documenten_", ""))
            return self._with_llm_option_summary(option_id, response)

        if option_id.startswith("aanvrager_"):
            response = self._get_applicant_type_response(option_id.replace("aanvrager_", ""))
            return self._with_llm_option_summary(option_id, response)

        responses = {
            "subsidies_den_haag": self.get_subsidies_den_haag_response,
            "subsidielimiet_stadsdeel": lambda: self.get_subsidielimiet_stadsdeel_response(db),
            "subsidie_aanvragen": self.get_subsidie_aanvragen_response,
            "aanmerking_checken": self.get_aanmerking_checken_response,
            "documenten_nodig": self.get_documenten_nodig_response,
            "zoeken_op_onderwerp": self._get_topic_picker_response,
            "zoeken_op_stadsdeel": lambda: self.get_subsidielimiet_stadsdeel_response(db),
        }

        response = responses.get(option_id)

        if response is None:
            return {
                "message": (
                    "Ik herken deze keuze niet. Kies een onderwerp hieronder, "
                    "dan help ik je verder."
                ),
                "options": self.get_start_message()["options"],
            }

        return self._with_llm_option_summary(option_id, response())

    def _with_llm_option_summary(self, option_id: str, response: dict) -> dict:
        source_message = response.get("message", "")

        if not source_message:
            return response

        # # Korte menu-antwoorden zijn al geschikt voor de gebruiker. Door hiervoor
        # # geen extra LLM-call te doen reageren de meeste keuzes direct.
        # if len(source_message) <= self.max_option_summary_chars:
        #     return response

        try:
            summary = self._generate_option_summary(
                option_id=option_id,
                source_message=source_message,
            )
        except Exception as error:
            print(f"fout bij keuzemenu-samenvatting: {error}")
            return response

        if not summary or self._contains_unknown_url(summary):
            return response

        response["message"] = self._shorten_option_summary(
            self._sanitize_summary_language(summary)
        )
        return response

    def _generate_option_summary(
        self,
        option_id: str,
        source_message: str,
    ) -> str:
        option_label = self._get_option_label(option_id)
        messages = [
            {
                "role": "system",
                "content": (
                    "Je bent Subbi, een Nederlandstalige chatbot van Gemeente Den Haag. "
                    "Je herschrijft antwoorden voor een interactief keuzemenu. "
                    "Gebruik alleen de betrouwbare broninformatie uit het bericht. "
                    "Verzin geen subsidies, voorwaarden, bedragen, documenten of URLs. "
                    "Behoud officiële titels, bedragen, documentnamen en URLs letterlijk. "
                    "Antwoord kort, concreet en behulpzaam."
                ),
            },
            {
                "role": "user",
                "content": (
                    f"Gekozen optie-id: {option_id}\n"
                    f"Gekozen optie-label: {option_label}\n\n"
                    "Betrouwbare broninformatie:\n"
                    f"{source_message}\n\n"
                    "Schrijf een samenvattend antwoord voor de gebruiker: "
                    "maximaal 3 korte bullets. "
                    "Vertel wat de gebruiker nu moet doen voor het gekozen doel. "
                    "Neem niet de volledige brontekst over. "
                    "Kies alleen de belangrijkste vervolgstappen, documenten, bedragen of links. "
                    "Als je een link noemt, kopieer dan de volledige URL letterlijk uit de broninformatie. "
                    "Gebruik nooit zelfgemaakte domeinnamen of verkorte paginanamen. "
                    "Zeg nooit dat de gebruiker zeker wel of niet in aanmerking komt. "
                    "Zeg bij twijfel 'mogelijk' of 'controleer de voorwaarden'. "
                    "Noem geen interne option_id's."
                ),
            },
        ]

        return self.llmtools.generate(messages).strip()

    def _get_option_label(self, option_id: str) -> str:
        all_options = [
            *self.get_start_message()["options"],
            *self.district_service.get_district_options(),
            *self._get_topic_options("aanvraag"),
            *self._get_topic_options("documenten"),
            *self._get_applicant_options(),
            {"id": "zoeken_op_onderwerp", "label": "Zoeken op onderwerp"},
            {"id": "zoeken_op_stadsdeel", "label": "Zoeken op stadsdeel"},
        ]

        for option in all_options:
            if option["id"] == option_id:
                return option["label"]

        return option_id.replace("_", " ")

    def _contains_unknown_url(self, response: str) -> bool:
        urls = [
            url.rstrip(").,]")
            for url in re.findall(r"https?://[^\s)]+|/api/[^\s)]+", response)
        ]
        allowed_urls = self.subsidy_info_service.get_allowed_urls()
        domains = re.findall(r"\b[a-zA-Z0-9.-]+\.(?:nl|com|org|net|eu)\b", response)
        unknown_domains = [
            domain
            for domain in domains
            if not any(domain in allowed_url for allowed_url in allowed_urls)
        ]

        return bool(unknown_domains) or any(url not in allowed_urls for url in urls)

    def _shorten_option_summary(self, response: str) -> str:
        lines = [
            line
            for line in response.strip().splitlines()
            if line.strip()
        ]
        shortened_response = "\n".join(lines[:5])

        if len(shortened_response) <= self.max_option_summary_chars:
            return shortened_response

        candidate = shortened_response[: self.max_option_summary_chars + 1]
        sentence_endings = [
            candidate.rfind(ending)
            for ending in (".", "?", "!")
        ]
        last_sentence_end = max(sentence_endings)

        if last_sentence_end >= self.max_option_summary_chars // 2:
            return candidate[: last_sentence_end + 1]

        return candidate[: self.max_option_summary_chars].rsplit(" ", 1)[0].rstrip(".:,; ") + "."

    def _sanitize_summary_language(self, response: str) -> str:
        sanitized_response = response

        for artifact, replacement in self.summary_language_replacements.items():
            sanitized_response = sanitized_response.replace(artifact, replacement)

        return sanitized_response
    
    def get_subsidies_den_haag_response(self) -> dict:
        return {
            "message": (
                "In Den Haag zijn er subsidies voor verschillende onderwerpen, "
                "zoals jeugd, sport, cultuur, welzijn, onderwijs, zorg en wonen. "
                "Wil je zoeken op onderwerp of op stadsdeel?"
            ),
            "options": [
                {"id": "zoeken_op_onderwerp", "label": "Zoeken op onderwerp"},
                {"id": "zoeken_op_stadsdeel", "label": "Zoeken op stadsdeel"},
                {"id": "subsidie_aanvragen", "label": "Ik wil een subsidie aanvragen"},
            ],
        }

    def get_subsidielimiet_stadsdeel_response(self, db: Session) -> dict: #chatflow
        districts = self.district_service.get_districts_with_subsidy_limits(db)

        if not districts:
            return {
                "message": (
                    "Ik kan de subsidielimieten nu niet ophalen uit de database. "
                    "Probeer het later opnieuw."
                ),
                "options": self.get_start_message()["options"],
            }

        limit_lines = [
            f"{district['name']}: {self.district_service.format_euro(district['subsidy_limit'])}"
            for district in districts
        ]

        return {
            "message": (
                "Dit zijn de maximale subsidiebedragen per stadsdeel:\n\n"
                + "\n".join(limit_lines)
                + "\n\nKies een stadsdeel als je de limiet daarvan apart wilt bekijken."
            ),
            "options": self.district_service.get_district_options(districts),
        }

    def _get_district_subsidy_limit_response(self, option_id: str, db: Session) -> dict: #chatflow
        district_id = self.district_service.district_option_ids[option_id]
        district = self.district_service.get_district_with_subsidy_limit(db, district_id)

        if district is None:
            return {
                "message": (
                    "Ik kan dit stadsdeel niet vinden in de database. "
                    "Kies eventueel een ander stadsdeel."
                ),
                "options": self.district_service.get_district_options(self.district_service.get_districts_with_subsidy_limits(db)),
            }

        return {
            "message": (
                f"Voor {district['name']} kunt u maximaal "
                f"{self.district_service.format_euro(district['subsidy_limit'])} subsidie aanvragen."
            ),
            "options": [
                {"id": "subsidielimiet_stadsdeel", "label": "Bekijk alle stadsdelen"},
                {"id": "subsidie_aanvragen", "label": "Ik wil een subsidie aanvragen"},
                {"id": "aanmerking_checken", "label": "Kom ik in aanmerking?"},
            ],
        }

    def get_subsidie_aanvragen_response(self) -> dict: #chatflow
        return {
            "message": (
                "Ik help je stap voor stap met je subsidieaanvraag. "
                "Om te beginnen: voor welk soort activiteit wilt u subsidie aanvragen?"
            ),
            "options": self._get_topic_options("aanvraag"),
        }

    def get_aanmerking_checken_response(self) -> dict: #chatflow
        return {
            "message": (
                "Ik kan met een paar vragen helpen inschatten of je mogelijk in "
                "aanmerking komt. Kies eerst wat voor aanvrager je bent."
            ),
            "options": self._get_applicant_options(),
        }

    def get_documenten_nodig_response(self) -> dict: #chatflow
        return {
            "message": (
                "Voor een subsidieaanvraag heb je meestal een projectplan, begroting, "
                "planning, gegevens van de aanvrager en soms extra bewijsstukken nodig. "
                "Welke documenten precies nodig zijn, hangt af van de subsidie. "
                "Waar wilt u subsidie voor aanvragen?"
            ),
            "options": self._get_topic_options("documenten"),
        }

    def _get_topic_picker_response(self) -> dict: # chatflow
        return {
            "message": "Kies een onderwerp. Dan geef ik de meest passende subsidiepagina en vervolgstappen.",
            "options": self._get_topic_options("aanvraag"),
        }

    def _get_application_topic_response(self, topic_id: str) -> dict: #chatflow
        topic = self.subsidy_info_service.subsidy_topics.get(topic_id)

        if topic is None:
            return self._get_unknown_topic_response()

        return {
            "message": (
                f"Voor {topic['label'].lower()} past meestal: {topic['title']}.\n\n"
                f"Deze regeling is {topic['for_who']} en is bedoeld {topic['summary']}.\n\n"
                "Officiële aanvraagpagina van Gemeente Den Haag:\n"
                f"{topic['url']}\n\n"
                "Controleer op die pagina altijd de actuele voorwaarden, aanvraagperiode "
                "en manier van indienen voordat u de aanvraag verstuurt."
            ),
            "options": [
                {"id": f"documenten_{topic_id}", "label": "Welke documenten heb ik nodig?"},
                {"id": "aanmerking_checken", "label": "Kom ik in aanmerking?"},
                {"id": "subsidielimiet_stadsdeel", "label": "Bekijk limiet per stadsdeel"},
            ],
        }

    def _get_documents_topic_response(self, topic_id: str) -> dict: # chatflow
        topic = self.subsidy_info_service.subsidy_topics.get(topic_id)

        if topic is None:
            return self._get_unknown_topic_response()

        document_lines = [f"- {document}" for document in topic["documents"]]
        download_url = topic.get("download_url")
        download_text = (
            "\n\nDownload het aanvraagformulier hier:\n"
            f"[Aanvraagformulier sociale initiatieven in de wijk]({download_url})"
            if download_url
            else ""
        )

        return {
            "message": (
                f"Voor {topic['title']} heeft u meestal deze documenten nodig:\n\n"
                + "\n".join(document_lines)
                + download_text
                + "\n\nBekijk de officiële pagina voor de complete en actuele lijst:\n"
                + topic["url"]
            ),
            "options": [
                {"id": f"aanvraag_{topic_id}", "label": "Ga naar aanvraaginformatie"},
                {"id": "subsidie_aanvragen", "label": "Kies een ander onderwerp"},
            ],
        }

    def _get_applicant_type_response(self, applicant_type: str) -> dict: # chatflow
        applicant_responses = {
            "bewoner": (
                "Als bewoner kunt u niet elke subsidie direct zelf aanvragen. "
                "Sommige regelingen zijn wel voor inwoners, zoals sportinitiatieven, "
                "maar veel wijk- en welzijnssubsidies vragen om een organisatie, "
                "stichting of vereniging.\n\n"
                "Start daarom bij het overzicht van Gemeente Den Haag en kies de regeling "
                "die past bij uw activiteit:\n"
                f"{self.subsidy_info_service.subsidies_overview_url}\n\n"
                "Voor aanvragen via het subsidieportaal heeft u vaak DigiD of eHerkenning nodig:\n"
                f"{self.subsidy_info_service.subsidy_portal_info_url}"
            ),
            "organisatie": (
                "Als organisatie kunt u voor meerdere Haagse subsidies in aanmerking komen. "
                "Voor veel regelingen heeft u een KvK-inschrijving, statuten, begroting "
                "en projectplan nodig.\n\n"
                "Bekijk het officiële subsidieoverzicht en kies de regeling die past bij uw activiteit:\n"
                f"{self.subsidy_info_service.subsidies_overview_url}"
            ),
            "vereniging": (
                "Als vereniging valt u vaak onder rechtspersonen. U kunt dus mogelijk "
                "subsidie aanvragen als uw activiteit past bij de voorwaarden van de regeling. "
                "Houd meestal rekening met KvK-inschrijving, statuten, begroting en projectplan.\n\n"
                f"Bekijk de regelingen hier: {self.subsidy_info_service.subsidies_overview_url}"
            ),
            "stichting": (
                "Als stichting kunt u vaak subsidie aanvragen voor maatschappelijke, culturele, "
                "sportieve of jeugdactiviteiten, zolang uw plan past bij de regeling. "
                "Meestal zijn statuten, KvK-inschrijving, begroting en een projectplan nodig.\n\n"
                f"Bekijk de officiële regelingen hier: {self.subsidy_info_service.subsidies_overview_url}"
            ),
        }

        message = applicant_responses.get(applicant_type)

        if message is None:
            return {
                "message": "Ik herken dit type aanvrager niet. Kies hieronder een type aanvrager.",
                "options": self._get_applicant_options(),
            }

        return {
            "message": message,
            "options": [
                {"id": "subsidie_aanvragen", "label": "Kies een subsidieonderwerp"},
                {"id": "documenten_nodig", "label": "Bekijk documenten"},
                {"id": "subsidielimiet_stadsdeel", "label": "Bekijk limiet per stadsdeel"},
            ],
        }

    def _get_unknown_topic_response(self) -> dict:
        return {
            "message": "Ik herken dit onderwerp nog niet. Kies hieronder een subsidieonderwerp.",
            "options": self._get_topic_options("aanvraag"),
        }

    def _get_topic_options(self, prefix: str) -> list[dict]:
        return [
            {"id": f"{prefix}_{topic_id}", "label": topic["label"]}
            for topic_id, topic in self.subsidy_info_service.subsidy_topics.items()
        ]

    def _get_applicant_options(self) -> list[dict]:
        return [
            {"id": "aanvrager_bewoner", "label": "Bewoner"},
            {"id": "aanvrager_organisatie", "label": "Organisatie"},
            {"id": "aanvrager_vereniging", "label": "Vereniging"},
            {"id": "aanvrager_stichting", "label": "Stichting"},
        ]

    
chat_flow_service = ChatFlowService(
    subsidy_info_service=subsidy_info_service,
    district_service=district_service,
)
