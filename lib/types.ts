export type ObligationCategory = 
  | 'UTILITY_BILL'
  | 'VEHICLE_TAX'
  | 'INSURANCE_RENEWAL'
  | 'ID_DOCUMENT'
  | 'SUBSCRIPTION'
  | 'EDUCATION'
  | 'EVENT_TICKET'
  | 'OTHER';

export type ObligationStatus = 
  | 'PENDING'
  | 'ACTION_PREPARED'
  | 'APPROVED'
  | 'PAID'
  | 'EXPIRED';

export type RecurrenceType = 
  | 'ONCE'
  | 'MONTHLY'
  | 'QUARTERLY'
  | 'ANNUAL';

export interface BoundingBox {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
  label?: string;
}

export interface ExtractedField<T> {
  value: T;
  confidence: number; // 0.0 to 1.0
  box?: BoundingBox;
}

export interface Obligation {
  id: string;
  title: string;
  category: ObligationCategory;
  provider: string; // e.g. "LESCO", "Excise & Taxation Punjab", "PIA / Emirates", "NADRA"
  consumerNumber: string; // e.g. "08 11234 5678901 U", "PNR-98214"
  amountDue: number;
  currency: string; // "PKR", "USD"
  dueDate: string; // ISO date string YYYY-MM-DD
  lateDueDate?: string;
  lateAmount?: number;
  recurrence: RecurrenceType;
  confidenceScore: number;
  status: ObligationStatus;
  notes?: string;
  documentId?: string;
  documentUrl?: string;
  approvalToken?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  cnic: string;
  cnicExpiry: string;
  passportNumber: string;
  passportExpiry: string;
  drivingLicenseNumber: string;
  vehicleRegistration: string;
  vehicleEngineCc: string;
  electricityConsumerNumber: string;
  gasConsumerNumber: string;
  internetConsumerNumber: string;
  emailAlertsEnabled: boolean;
  alertWindowDays: number; // e.g. 10
  securityPin: string; // default "1234"
  address: string;
  city: string;
  createdAt: string;
  updatedAt: string;
}

export interface IngestedDocument {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  source: 'WEB_UPLOAD' | 'CAMERA' | 'WHATSAPP' | 'EMAIL' | 'CHROME_EXTENSION';
  extractedData?: Partial<Obligation>;
  rawOcrText?: string;
  boundingBoxes?: Record<string, BoundingBox>;
  createdAt: string;
}

export interface ReceiptProof {
  id: string;
  obligationId: string;
  obligationTitle: string;
  provider: string;
  consumerNumber: string;
  transactionReference: string;
  paidAmount: number;
  currency: string;
  paymentMethod: string;
  digitalStampHash: string;
  ipAddress?: string;
  paidAt: string;
  receiptPdfUrl?: string;
}

export interface ActionLog {
  id: string;
  obligationId: string;
  actionType: 'PREPARE_PAYMENT' | 'APPROVE_PAYMENT' | 'REJECT_PAYMENT' | 'GENERATE_RECEIPT';
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  actor: 'AI_AUTOPILOT' | 'USER_HUMAN_IN_THE_LOOP';
  details: string;
  timestamp: string;
}

export interface CashflowForecast {
  month: string;
  totalLiability: number;
  breakdown: {
    utilities: number;
    taxes: number;
    insurance: number;
    subscriptions: number;
    other: number;
  };
  stressLevel: 'LOW' | 'MODERATE' | 'HIGH';
  recommendations: string[];
}
