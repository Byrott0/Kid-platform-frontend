from sqlalchemy import text
from sqlalchemy.orm import Session

from app.services.send_subsidy_info_service import SubsidyInfoService, subsidy_info_service
from app.services.district_service import DistrictService, district_service

class ChatFlowService:

    # constructor voor erfen andere classes
    def __init__(self, subsidy_info_service: SubsidyInfoService, district_service: DistrictService):
        self.subsidy_info_service = subsidy_info_service
        self.district_service = district_service
        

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
            return self._get_district_subsidy_limit_response(option_id, db)

        if option_id.startswith("aanvraag_"):
            return self._get_application_topic_response(option_id.replace("aanvraag_", ""))

        if option_id.startswith("documenten_"):
            return self._get_documents_topic_response(option_id.replace("documenten_", ""))

        if option_id.startswith("aanvrager_"):
            return self._get_applicant_type_response(option_id.replace("aanvrager_", ""))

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

        return response()
    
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
