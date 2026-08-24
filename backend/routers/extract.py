from fastapi import APIRouter, HTTPException
from backend.models import ExtractionRequest, ExtractionResponse, Obligation
from backend.services.gemini_service import GeminiExtractionService
from backend.services.security_service import SecurityService
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/extract", tags=["Extraction"])

@router.post("", response_model=ExtractionResponse)
async def extract_document(request: ExtractionRequest):
    if not request.base64Data:
        raise HTTPException(status_code=400, detail="base64Data is required")

    extracted = await GeminiExtractionService.extract_from_base64(
        base64_data=request.base64Data,
        mime_type=request.mimeType or "image/jpeg",
        file_name=request.fileName or "document.jpg"
    )

    obligation_id = f"obl-{uuid.uuid4().hex[:8]}"
    approval_token = SecurityService.generate_approval_token(obligation_id)

    obligation_dict = {
        "id": obligation_id,
        "title": extracted.get("title", "Extracted Obligation"),
        "category": extracted.get("category", "UTILITY_BILL"),
        "provider": extracted.get("provider", "Automated Authority"),
        "consumerNumber": extracted.get("consumerNumber", "N/A"),
        "amountDue": float(extracted.get("amountDue", 0.0)),
        "currency": extracted.get("currency", "PKR"),
        "dueDate": extracted.get("dueDate", datetime.now().strftime("%Y-%m-%d")),
        "lateDueDate": extracted.get("lateDueDate"),
        "lateAmount": float(extracted.get("lateAmount")) if extracted.get("lateAmount") else None,
        "recurrence": extracted.get("recurrence", "MONTHLY"),
        "confidenceScore": float(extracted.get("confidenceScore", 0.95)),
        "status": "ACTION_PREPARED",
        "notes": extracted.get("notes", "Parsed via Gemini 2.0 Multimodal Vision."),
        "approvalToken": approval_token,
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat()
    }

    return ExtractionResponse(
        success=True,
        data=Obligation(**obligation_dict),
        rawAnalysis=extracted.get("rawAnalysis")
    )
