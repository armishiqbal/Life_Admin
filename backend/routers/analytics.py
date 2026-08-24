from fastapi import APIRouter
from typing import Dict, Any
from backend.database import Database
from backend.services.scheduler_service import SchedulerService

router = APIRouter(prefix="/api/analytics", tags=["Analytics & Cashflow"])

@router.get("/cashflow")
async def get_cashflow_radar() -> Dict[str, Any]:
    obligations = Database.get_obligations()

    utilities = sum(o["amountDue"] for o in obligations if o.get("category") == "UTILITY_BILL" and o.get("status") != "PAID")
    taxes = sum(o["amountDue"] for o in obligations if o.get("category") == "VEHICLE_TAX" and o.get("status") != "PAID")
    insurance = sum(o["amountDue"] for o in obligations if o.get("category") == "INSURANCE_RENEWAL" and o.get("status") != "PAID")
    subscriptions = sum(o["amountDue"] for o in obligations if o.get("category") == "SUBSCRIPTION" and o.get("status") != "PAID")
    other = sum(o["amountDue"] for o in obligations if o.get("category") not in ["UTILITY_BILL", "VEHICLE_TAX", "INSURANCE_RENEWAL", "SUBSCRIPTION"] and o.get("status") != "PAID")

    total = utilities + taxes + insurance + subscriptions + other

    return {
        "totalLiability": total,
        "currency": "PKR",
        "breakdown": {
            "utilities": utilities,
            "taxes": taxes,
            "insurance": insurance,
            "subscriptions": subscriptions,
            "other": other
        },
        "penaltiesPrevented": 8250.0,
        "adminHoursSaved": 14.5,
        "complianceScore": "100% On-Time"
    }

@router.get("/check-deadlines")
async def trigger_deadline_check():
    return SchedulerService.check_deadlines()
