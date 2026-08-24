from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from backend.models import Obligation, ObligationCreate, ObligationUpdate, ObligationCategory
from backend.database import Database
from backend.services.security_service import SecurityService
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/obligations", tags=["Obligations"])

@router.get("", response_model=List[Obligation])
async def get_all_obligations(
    category: Optional[str] = Query(None),
    status: Optional[str] = Query(None)
):
    obligations = Database.get_obligations()
    filtered = obligations

    if category and category != "ALL":
        filtered = [o for o in filtered if o.get("category") == category]

    if status and status != "ALL":
        filtered = [o for o in filtered if o.get("status") == status]

    return [Obligation(**o) for o in filtered]

@router.post("", response_model=Obligation)
async def create_obligation(payload: ObligationCreate):
    obligation_id = f"obl-{uuid.uuid4().hex[:8]}"
    approval_token = SecurityService.generate_approval_token(obligation_id)

    obligation_dict = {
        "id": obligation_id,
        "title": payload.title,
        "category": payload.category.value,
        "provider": payload.provider,
        "consumerNumber": payload.consumerNumber,
        "amountDue": payload.amountDue,
        "currency": payload.currency,
        "dueDate": payload.dueDate,
        "lateDueDate": payload.lateDueDate,
        "lateAmount": payload.lateAmount,
        "recurrence": payload.recurrence.value,
        "confidenceScore": payload.confidenceScore,
        "status": payload.status.value,
        "notes": payload.notes,
        "approvalToken": approval_token,
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }

    saved = Database.add_obligation(obligation_dict)
    return Obligation(**saved)

@router.patch("/{obligation_id}", response_model=Obligation)
async def update_obligation(obligation_id: str, updates: ObligationUpdate):
    update_data = {k: v for k, v in updates.dict(exclude_unset=True).items() if v is not None}
    updated = Database.update_obligation(obligation_id, update_data)
    if not updated:
        raise HTTPException(status_code=404, detail="Obligation not found")
    return Obligation(**updated)

@router.post("/reset", response_model=dict)
async def reset_database():
    Database.reset_db()
    return {"success": True, "message": "Database reset to sample state"}
