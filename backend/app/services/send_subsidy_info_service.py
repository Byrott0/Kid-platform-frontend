from app.services.district_service import DistrictService, district_service

class SubsidyInfoService:
    search_stop_words = {
        "aan",
        "als",
        "bij",
        "de",
        "een",
        "en",
        "er",
        "graag",
        "hallo",
        "help",
        "helpen",
        "het",
        "hoe",
        "ik",
        "in",
        "is",
        "je",
        "kan",
        "kun",
        "kunt",
        "kost",
        "me",
        "mijn",
        "nodig",
        "of",
        "om",
        "op",
        "subsidie",
        "subsidies",
        "te",
        "voor",
        "wat",
        "welke",
        "wil",
        "zijn",
    }
    
    subsidies_overview_url = "https://www.denhaag.nl/nl/subsidies/"
    subsidy_portal_info_url = "https://www.denhaag.nl/nl/subsidies/uitleg-bij-het-subsidieportaal/"
    social_initiatives_application_form_url = "/api/downloads/sociale-initiatieven-aanvraagformulier"

    def __init__(self, district_service: DistrictService):
        self.district_service = district_service

    def get_subsidy_topics(self) -> list[dict]:
        return [
            {
                "id": topic_id,
                "label": topic["label"],
                "title": topic["title"],
                "url": topic["url"],
                "for_who": topic["for_who"],
                "summary": topic["summary"],
                "documents": topic["documents"],
                "download_url": topic.get("download_url"),
            }
            for topic_id, topic in self.subsidy_topics.items()
        ]

    def find_subsidies_by_topic(self, query: str) -> list[dict]:
        normalized_query = query.lower()
        search_terms = [
            word.strip(".,?!:;()[]{}\"'")
            for word in normalized_query.split()
        ]
        search_terms = [
            word
            for word in search_terms
            if len(word) > 2 and word not in self.search_stop_words
        ]

        if not search_terms:
            return []

        matched_topics = []

        if "sociale initiatieven" in normalized_query:
            welzijn_topic = self.subsidy_topics["welzijn"]
            return [
                {
                    "id": "welzijn",
                    "label": welzijn_topic["label"],
                    "title": welzijn_topic["title"],
                    "url": welzijn_topic["url"],
                    "for_who": welzijn_topic["for_who"],
                    "summary": welzijn_topic["summary"],
                    "documents": welzijn_topic["documents"],
                    "download_url": welzijn_topic.get("download_url"),
                }
            ]

        if "wijk" in normalized_query:
            welzijn_topic = self.subsidy_topics["welzijn"]
            matched_topics.append(
                {
                    "id": "welzijn",
                    "label": welzijn_topic["label"],
                    "title": welzijn_topic["title"],
                    "url": welzijn_topic["url"],
                    "for_who": welzijn_topic["for_who"],
                    "summary": welzijn_topic["summary"],
                    "documents": welzijn_topic["documents"],
                    "download_url": welzijn_topic.get("download_url"),
                }
            )

        for topic in self.get_subsidy_topics():
            if any(existing_topic["id"] == topic["id"] for existing_topic in matched_topics):
                continue

            searchable_text = " ".join(
                [
                    topic["id"],
                    topic["label"],
                    topic["title"],
                    topic["for_who"],
                    topic["summary"],
                    " ".join(topic["documents"]),
                ]
            ).lower()

            if any(
                word in searchable_text
                or any(
                    len(token) > 2 and (word in token or token in word)
                    for token in searchable_text.split()
                )
                for word in search_terms
            ):
                matched_topics.append(topic)

        return matched_topics

    def get_documents_for_subsidy(self, topic_id: str) -> list[str]:
        topic = self.subsidy_topics.get(topic_id)

        if topic is None:
            return []

        return topic["documents"]

    def get_allowed_urls(self) -> set[str]:
        return {
            self.subsidies_overview_url,
            self.subsidy_portal_info_url,
            self.social_initiatives_application_form_url,
            *[
                topic["url"]
                for topic in self.subsidy_topics.values()
            ],
        }

    subsidy_topics = {
        "jeugd": {
            "label": "Jeugd",
            "title": "Subsidie jeugdpreventie",
            "url": "https://www.denhaag.nl/nl/subsidies/subsidie-jeugdpreventie-aanvragen/",
            "for_who": "voor rechtspersonen, zoals stichtingen, verenigingen en bedrijven",
            "summary": (
                "voor activiteiten voor jongeren tot 27 jaar en hun gezin, bijvoorbeeld "
                "informatie, ondersteuning of mentale weerbaarheid"
            ),
            "documents": [
                "begroting en dekkingsplan",
                "communicatieplan",
                "toelichting op deskundigheid, opleiding en begeleiding",
                "onderzoek naar wensen van de doelgroep",
                "eventueel een activiteitenplan",
                "bij eerste aanvraag: KvK-inschrijving, statuten en recent rekeningafschrift",
            ],
        },
        "sport": {
            "label": "Sport",
            "title": "Subsidie Haags Sport Initiatief",
            "url": "https://www.denhaag.nl/nl/subsidies/subsidie-haags-sport-initiatief-aanvragen/",
            "for_who": "voor inwoners en rechtspersonen die sport en bewegen stimuleren",
            "summary": (
                "voor activiteiten waardoor inwoners meer gaan sporten of bewegen. "
                "Let op: volgens de gemeentepagina is deze regeling op dit moment gesloten"
            ),
            "documents": [
                "aanvraagformulier",
                "begrotingsformat",
                "projectplan van maximaal 5 pagina's",
                "overzicht van verrekenbare en niet-verrekenbare btw",
                "bij eerste aanvraag als inwoner: identiteitsbewijs en recent rekeningafschrift",
                "bij eerste aanvraag als rechtspersoon: KvK-inschrijving, statuten en recent rekeningafschrift",
            ],
        },
        "cultuur": {
            "label": "Cultuur",
            "title": "Subsidie Haagse kunst- en cultuurprojecten",
            "url": "https://www.denhaag.nl/nl/subsidies/subsidie-kunst-en-cultuurprojecten-aanvragen/",
            "for_who": "voor kunst- en cultuurprojecten die maximaal 1 jaar duren",
            "summary": (
                "voor Haagse kunst- en cultuurprojecten. Aanvragen kan alleen tijdens "
                "vaste aanvraagperiodes"
            ),
            "documents": [
                "aanvraagformulier",
                "begrotingsformat",
                "projectplan of inhoudelijke toelichting",
                "bij eerste aanvraag: oprichtingsstatuten voor rechtspersonen",
                "bij eerste aanvraag: identiteitsbewijs voor natuurlijke personen",
                "KvK-inschrijving",
                "recent rekeningafschrift of bankdocument",
            ],
        },
        "welzijn": {
            "label": "Welzijn",
            "title": "Subsidie sociale initiatieven in de wijk",
            "url": "https://www.denhaag.nl/nl/subsidies/subsidie-sociale-initiatieven-in-de-wijk-aanvragen/",
            "for_who": "voor rechtspersonen, zoals organisaties",
            "summary": (
                "voor sociale, culturele of sportieve activiteiten die bewoners in een "
                "buurt, wijk of stadsdeel dichter bij elkaar brengen"
            ),
            "documents": [
                "aanvraagformulier sociale initiatieven in de wijk",
                "activiteitenplan",
                "begroting",
                "gegevens van de organisatie",
                "onderbouwing van het doel en de doelgroep",
                "bij eerste aanvraag: KvK-inschrijving, statuten en recent rekeningafschrift",
            ],
            "download_url": social_initiatives_application_form_url,
        },
        "onderwijs": {
            "label": "Onderwijs",
            "title": "Subsidie voor activiteiten studentenorganisaties",
            "url": "https://www.denhaag.nl/nl/subsidies/studentenorganisaties-subsidie-aanvragen/",
            "for_who": "voor studentenorganisaties, zoals studentenverenigingen, studieverenigingen en studentenraden",
            "summary": (
                "voor activiteiten die Den Haag aantrekkelijker maken voor studenten, "
                "mensen verbinden of hoger onderwijs toegankelijker maken"
            ),
            "documents": [
                "aanvraagformulier",
                "beschrijving van de activiteit",
                "begroting",
                "gegevens van de studentenorganisatie",
                "bij eerste aanvraag: KvK-inschrijving, statuten en recent rekeningafschrift als de gemeente daarom vraagt",
            ],
        },
    }
    

subsidy_info_service = SubsidyInfoService(district_service=district_service)
