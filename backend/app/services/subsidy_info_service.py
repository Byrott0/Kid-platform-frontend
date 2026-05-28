from sqlalchemy import text
from sqlalchemy.orm import Session

from app.services.district_service import DistrictService, district_service


class SubsidyInfoService:
    
    subsidies_overview_url = "https://www.denhaag.nl/nl/subsidies/"
    subsidy_portal_info_url = "https://www.denhaag.nl/nl/subsidies/uitleg-bij-het-subsidieportaal/"

    def __init__(self, district_service: DistrictService):
        self.district_service = district_service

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
                "activiteitenplan",
                "begroting",
                "gegevens van de organisatie",
                "onderbouwing van het doel en de doelgroep",
                "bij eerste aanvraag: KvK-inschrijving, statuten en recent rekeningafschrift",
            ],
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