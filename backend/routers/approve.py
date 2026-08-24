from fastapi import APIRouter, HTTPException
from backend.models import ApprovalRequest, ApprovalResponse, ReceiptProof
from backend.database import Database
from backend.services.security_service import SecurityService
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/approve", tags=["Human-In-The-Loop Execution"])

@router.post("", response_model=ApprovalResponse)
async def approve_and_execute_payment(request: ApprovalRequest):
    if not request.obligationId or request.amount <= 0:
        raise HTTPException(status_code=400, detail="Valid obligationId and amount are required")

    # Idempotency Protection Check
    if request.approvalToken:
        if Database.is_token_processed(request.approvalToken):
            raise HTTPException(
                status_code=409,
                detail="Transaction has already been processed with this token (Idempotency Protection Active)."
            )
        Database.mark_token_processed(request.approvalToken)

    # Security PIN Validation (Demo default '1234')
    if request.pin and len(request.pin) < 4:
        raise HTTPException(status_code=401, detail="Invalid Security PIN. 4 digits required.")

    timestamp = datetime.now().isoformat()
    transaction_ref = SecurityService.generate_transaction_reference(request.provider)

    # Generate Cryptographic SHA-256 Digital Stamp
    digital_stamp = SecurityService.generate_sha256_stamp(
        obligation_id=request.obligationId,
        consumer_number=request.consumerNumber,
        amount=request.amount,
        currency=request.currency,
        timestamp=timestamp
    )

    receipt_dict = {
        "id": f"rcpt-{uuid.uuid4().hex[:8]}",
        "obligationId": request.obligationId,
        "obligationTitle": request.title,
        "provider": request.provider,
        "consumerNumber": request.consumerNumber,
        "transactionReference": transaction_ref,
        "paidAmount": request.amount,
        "currency": request.currency,
        "paymentMethod": "1Link Kuickpay Sandbox Gateway",
        "digitalStampHash": digital_stamp,
        "paidAt": timestamp
    }

    # Save receipt and update obligation status
    Database.add_receipt(receipt_dict)
    Database.update_obligation(request.obligationId, {"status": "PAID"})

    return ApprovalResponse(
        success=True,
        message=f"Successfully settled {request.currency} {request.amount:,.2f} to {request.provider}.",
        receipt=ReceiptProof(**receipt_dict)
    )
