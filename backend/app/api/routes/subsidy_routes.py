from fastapi import APIRouter, HTTPException

from app.services.subsidy_service import get_city_trend, get_district, list_districts


router = APIRouter(prefix="/api", tags=["subsidies"])


@router.get("/districts")
def read_districts():
    return list_districts()


@router.get("/districts/{district_id}")
def read_district(district_id: str):
    district = get_district(district_id)
    if district is None:
        raise HTTPException(status_code=404, detail="District not found")
    return district


@router.get("/city/trend")
def read_city_trend():
    return get_city_trend()
