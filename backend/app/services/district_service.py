from sqlalchemy import text
from sqlalchemy.orm import Session


class DistrictService:

    district_option_ids = {
        "stadsdeel_centrum": "centrum",
        "stadsdeel_escamp": "escamp",
        "stadsdeel_haagse_hout": "haagse-hout",
        "stadsdeel_laak": "laak",
        "stadsdeel_leidschenveen_ypenburg": "leidschenveen-ypenburg",
        "stadsdeel_loosduinen": "loosduinen",
        "stadsdeel_scheveningen": "scheveningen",
        "stadsdeel_segbroek": "segbroek",
    }

    def get_district_option_id(self, district_id: str) -> str:
        for option_id, mapped_district_id in self.district_option_ids.items():
            if mapped_district_id == district_id:
                return option_id

        return f"stadsdeel_{district_id.replace('-', '_')}"

    def get_district_options(self, districts: list[dict] | None = None) -> list[dict]:
        if districts is not None:
            return [
                {
                    "id": self.get_district_option_id(district["id"]),
                    "label": district["name"],
                }
                for district in districts
            ]

        return [
            {"id": "stadsdeel_centrum", "label": "Centrum"},
            {"id": "stadsdeel_escamp", "label": "Escamp"},
            {"id": "stadsdeel_haagse_hout", "label": "Haagse Hout"},
            {"id": "stadsdeel_laak", "label": "Laak"},
            {"id": "stadsdeel_leidschenveen_ypenburg", "label": "Leidschenveen-Ypenburg"},
            {"id": "stadsdeel_loosduinen", "label": "Loosduinen"},
            {"id": "stadsdeel_scheveningen", "label": "Scheveningen"},
            {"id": "stadsdeel_segbroek", "label": "Segbroek"},
        ]

    def get_districts_with_subsidy_limits(self, db: Session) -> list[dict]:
        rows = db.execute(
            text(
                """
                SELECT id, name, subsidy_limit
                FROM districts
                ORDER BY name
                """
            )
        ).mappings().all()

        return [dict(row) for row in rows]

    def get_district_with_subsidy_limit(self, db: Session, district_id: str) -> dict | None:
        row = db.execute(
            text(
                """
                SELECT id, name, subsidy_limit
                FROM districts
                WHERE id = :district_id
                """
            ),
            {"district_id": district_id},
        ).mappings().first()

        return dict(row) if row is not None else None

    def format_euro(self, amount: int | float | None) -> str:
        if amount is None:
            return "onbekend"

        return f"€ {int(amount):,}".replace(",", ".")


district_service = DistrictService()