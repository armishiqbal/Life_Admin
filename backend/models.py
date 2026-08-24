from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from enum import Enum
from datetime import datetime

class ObligationCategory(str, Enum):
    UTILITY_BILL = "UTILITY_BILL"
    VEHICLE_TAX = "VEHICLE_TAX"
    INSURANCE_RENEWAL = "INSURANCE_RENEWAL"
    ID_DOCUMENT = "ID_DOCUMENT"
    SUBSCRIPTION = "SUBSCRIPTION"
    EDUCATION = "EDUCATION"
    EVENT_TICKET = "EVENT_TICKET"
    OTHER = "OTHER"

class ObligationStatus(str, Enum):
    PENDING = "PENDING"
    ACTION_PREPARED = "ACTION_PREPARED"
    APPROVED = "APPROVED"
    PAID = "PAID"
    EXPIRED = "EXPIRED"

class RecurrenceType(str, Enum):
    ONCE = "ONCE"
    MONTHLY = "MONTHLY"
    QUARTERLY = "QUARTERLY"
    ANNUAL = "ANNUAL"

class ObligationBase(BaseModel):
    title: str
    category: ObligationCategory
    provider: str
    consumerNumber: str
    amountDue: float = 0.0
    currency: str = "PKR"
    dueDate: str
    lateDueDate: Optional[str] = None
    lateAmount: Optional[float] = None
    recurrence: RecurrenceType = RecurrenceType.ONCE
    confidenceScore: float = 1.0
    status: ObligationStatus = ObligationStatus.PENDING
    notes: Optional[str] = None
    approvalToken: Optional[str] = None

class ObligationCreate(ObligationBase):
    pass

class ObligationUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[ObligationCategory] = None
    provider: Optional[str] = None
    consumerNumber: Optional[str] = None
    amountDue: Optional[float] = None
    currency: Optional[str] = None
    dueDate: Optional[str] = None
    lateDueDate: Optional[str] = None
    lateAmount: Optional[float] = None
    recurrence: Optional[RecurrenceType] = None
    status: Optional[ObligationStatus] = None
    notes: Optional[str] = None

class Obligation(ObligationBase):
    id: str
    createdAt: str
    updatedAt: str

class ReceiptProof(BaseModel):
    id: str
    obligationId: str
    obligationTitle: str
    provider: str
    consumerNumber: str
    transactionReference: str
    paidAmount: float
    currency: str = "PKR"
    paymentMethod: str = "1Link Kuickpay Sandbox Gateway"
    digitalStampHash: str
    paidAt: str

class ExtractionRequest(BaseModel):
    base64Data: str
    mimeType: Optional[str] = "image/jpeg"
    fileName: Optional[str] = "document.jpg"

class ExtractionResponse(BaseModel):
    success: bool
    data: Obligation
    rawAnalysis: Optional[str] = None

class ApprovalRequest(BaseModel):
    obligationId: str
    title: str
    provider: str
    consumerNumber: str
    amount: float
    currency: str = "PKR"
    approvalToken: Optional[str] = None
    pin: Optional[str] = "1234"

class ApprovalResponse(BaseModel):
    success: bool
    message: str
    receipt: ReceiptProof

class VaultQueryRequest(BaseModel):
    query: str
    contextData: Optional[Dict[str, Any]] = None

class VaultQueryResponse(BaseModel):
    success: bool
    answer: str
