from sqlalchemy import text
from sqlalchemy.orm import Session


GRANTED_STATUS = "toegekend"
REJECTED_STATUS = "afgewezen"
PENDING_STATUS = "in_behandeling"


def _as_int(value) -> int:
    return int(value or 0)


def _district_totals(row) -> dict:
    total_applications = _as_int(row["total_applications"])
    population = _as_int(row["population"])

    return {
        "id": row["id"],
        "name": row["name"],
        "population": population,
        "total_applications": total_applications,
        "granted": _as_int(row["granted"]),
        "rejected": _as_int(row["rejected"]),
        "pending": _as_int(row["pending"]),
        "applications_per_100": round((total_applications / population) * 100, 2) if population else 0,
        "total_granted_amount": _as_int(row["total_granted_amount"]),
    }


def _totals_query(where_clause: str = ""):
    return text(
        f"""
        SELECT
            d.id,
            d.name,
            d.population,
            COUNT(sa.id) AS total_applications,
            COUNT(sa.id) FILTER (WHERE sa.status = :granted_status) AS granted,
            COUNT(sa.id) FILTER (WHERE sa.status = :rejected_status) AS rejected,
            COUNT(sa.id) FILTER (WHERE sa.status = :pending_status) AS pending,
            COALESCE(
                SUM(sa.amount) FILTER (WHERE sa.status = :granted_status),
                0
            ) AS total_granted_amount
        FROM districts d
        LEFT JOIN subsidy_applications sa ON sa.district_id = d.id
        {where_clause}
        GROUP BY d.id, d.name, d.population
        ORDER BY d.name
        """
    )


def _query_params(**extra) -> dict:
    return {
        "granted_status": GRANTED_STATUS,
        "rejected_status": REJECTED_STATUS,
        "pending_status": PENDING_STATUS,
        **extra,
    }


def list_districts(db: Session) -> list[dict]:
    rows = db.execute(_totals_query(), _query_params()).mappings().all()
    return [_district_totals(row) for row in rows]


def get_district_heatmap(
    db: Session,
    year: int | None = None,
    category: str | None = None,
) -> dict:
    join_filters = []
    params = _query_params()

    if year is not None:
        join_filters.append("sa.year = :year")
        params["year"] = year

    if category is not None:
        join_filters.append("sa.category = :category")
        params["category"] = category

    filtered_join = " AND " + " AND ".join(join_filters) if join_filters else ""
    rows = db.execute(
        text(
            f"""
            SELECT
                d.id,
                d.name,
                COUNT(sa.id) AS total_applications,
                COUNT(sa.id) FILTER (WHERE sa.status = :granted_status) AS granted,
                COUNT(sa.id) FILTER (WHERE sa.status = :rejected_status) AS rejected,
                COUNT(sa.id) FILTER (WHERE sa.status = :pending_status) AS pending
            FROM districts d
            LEFT JOIN subsidy_applications sa
                ON sa.district_id = d.id{filtered_join}
            GROUP BY d.id, d.name
            ORDER BY d.name
            """
        ),
        params,
    ).mappings().all()

    years = db.execute(
        text("SELECT DISTINCT year FROM subsidy_applications ORDER BY year")
    ).scalars().all()
    categories = db.execute(
        text(
            """
            SELECT DISTINCT category
            FROM subsidy_applications
            WHERE category IS NOT NULL
            ORDER BY category
            """
        )
    ).scalars().all()

    districts = []
    for row in rows:
        total_applications = _as_int(row["total_applications"])
        granted = _as_int(row["granted"])
        districts.append(
            {
                "id": row["id"],
                "name": row["name"],
                "total_applications": total_applications,
                "granted": granted,
                "rejected": _as_int(row["rejected"]),
                "pending": _as_int(row["pending"]),
                "grant_rate": (
                    round((granted / total_applications) * 100, 1)
                    if total_applications
                    else None
                ),
            }
        )

    return {
        "years": [_as_int(value) for value in years],
        "categories": list(categories),
        "districts": districts,
    }


def get_district(db: Session, district_id: str) -> dict | None:
    district_row = db.execute(
        _totals_query("WHERE d.id = :district_id"),
        _query_params(district_id=district_id),
    ).mappings().first()

    if district_row is None:
        return None

    by_year = db.execute(
        text(
            """
            SELECT
                sa.year,
                COUNT(sa.id) AS total_applications,
                COUNT(sa.id) FILTER (WHERE sa.status = :granted_status) AS granted,
                COUNT(sa.id) FILTER (WHERE sa.status = :rejected_status) AS rejected,
                COUNT(sa.id) FILTER (WHERE sa.status = :pending_status) AS pending
            FROM subsidy_applications sa
            WHERE sa.district_id = :district_id
            GROUP BY sa.year
            ORDER BY sa.year
            """
        ),
        _query_params(district_id=district_id),
    ).mappings().all()

    by_category = db.execute(
        text(
            """
            SELECT
                sa.category,
                COUNT(sa.id) AS total_applications,
                COALESCE(
                    SUM(sa.amount) FILTER (WHERE sa.status = :granted_status),
                    0
                ) AS total_granted_amount
            FROM subsidy_applications sa
            WHERE sa.district_id = :district_id
            GROUP BY sa.category
            ORDER BY total_applications DESC, sa.category
            """
        ),
        _query_params(district_id=district_id),
    ).mappings().all()

    return {
        **_district_totals(district_row),
        "by_year": [
            {
                "year": _as_int(row["year"]),
                "total_applications": _as_int(row["total_applications"]),
                "granted": _as_int(row["granted"]),
                "rejected": _as_int(row["rejected"]),
                "pending": _as_int(row["pending"]),
            }
            for row in by_year
        ],
        "by_category": [
            {
                "category": row["category"],
                "total_applications": _as_int(row["total_applications"]),
                "total_granted_amount": _as_int(row["total_granted_amount"]),
            }
            for row in by_category
        ],
    }


def get_city_trend(db: Session) -> list[dict]:
    rows = db.execute(
        text(
            """
            SELECT
                sa.year,
                COUNT(sa.id) AS total_applications,
                COUNT(sa.id) FILTER (WHERE sa.status = :granted_status) AS granted,
                COUNT(sa.id) FILTER (WHERE sa.status = :rejected_status) AS rejected,
                COUNT(sa.id) FILTER (WHERE sa.status = :pending_status) AS pending
            FROM subsidy_applications sa
            GROUP BY sa.year
            ORDER BY sa.year
            """
        ),
        _query_params(),
    ).mappings().all()

    return [
        {
            "year": _as_int(row["year"]),
            "total_applications": _as_int(row["total_applications"]),
            "granted": _as_int(row["granted"]),
            "rejected": _as_int(row["rejected"]),
            "pending": _as_int(row["pending"]),
        }
        for row in rows
    ]
