from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.services.subsidy_service import get_city_trend, get_district, list_districts


router = APIRouter(prefix="/api", tags=["subsidies"])


@router.get("/districts")
def read_districts(db: Session = Depends(get_db)):
    return list_districts(db)


@router.get("/districts/{district_id}")
def read_district(district_id: str, db: Session = Depends(get_db)):
    district = get_district(db, district_id)
    if district is None:
        raise HTTPException(status_code=404, detail="District not found")
    return district


@router.get("/city/trend")
def read_city_trend(db: Session = Depends(get_db)):
    return get_city_trend(db)
