from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.services.get_subsidy_service import (
    get_city_trend,
    get_district,
    get_district_heatmap,
    list_districts,
)


router = APIRouter(prefix="/api", tags=["subsidies"])
DATA_DIR = Path(__file__).resolve().parents[2] / "core" / "data"
SOCIAL_INITIATIVES_APPLICATION_FORM = DATA_DIR / "240364_DPZ_Aanvraagformulier_Sociale_Initiatieven_SH_v4t.pdf"


@router.get("/districts")
def read_districts(db: Session = Depends(get_db)):
    return list_districts(db)


@router.get("/districts/heatmap")
def read_district_heatmap(
    year: int | None = None,
    category: str | None = None,
    db: Session = Depends(get_db),
):
    return get_district_heatmap(db, year=year, category=category)


@router.get("/districts/{district_id}")
def read_district(district_id: str, db: Session = Depends(get_db)):
    district = get_district(db, district_id)
    if district is None:
        raise HTTPException(status_code=404, detail="District not found")
    return district


@router.get("/city/trend")
def read_city_trend(db: Session = Depends(get_db)):
    return get_city_trend(db)


@router.get("/downloads/sociale-initiatieven-aanvraagformulier")
def download_social_initiatives_application_form():
    if not SOCIAL_INITIATIVES_APPLICATION_FORM.exists():
        raise HTTPException(status_code=404, detail="Application form not found")

    return FileResponse(
        SOCIAL_INITIATIVES_APPLICATION_FORM,
        media_type="application/pdf",
        filename="aanvraagformulier-sociale-initiatieven-in-de-wijk.pdf",
    )
