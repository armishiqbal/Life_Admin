import json
import os
from typing import List, Dict, Optional
from datetime import datetime, timedelta
from backend.models import Obligation, ReceiptProof, ObligationStatus, ObligationCategory, RecurrenceType

DB_FILE = os.path.join(os.path.dirname(__file__), "data_store.json")

INITIAL_OBLIGATIONS: List[Dict[str, Any]] = [
    {
        "id": "obl-001",
        "title": "Electricity Bill (August 2026)",
        "category": "UTILITY_BILL",
        "provider": "LESCO",
        "consumerNumber": "08 11234 5678901 U",
        "amountDue": 8450.0,
        "currency": "PKR",
        "dueDate": (datetime.now() + timedelta(days=4)).strftime("%Y-%m-%d"),
        "lateDueDate": (datetime.now() + timedelta(days=12)).strftime("%Y-%m-%d"),
        "lateAmount": 9200.0,
        "recurrence": "MONTHLY",
        "confidenceScore": 0.98,
        "status": "ACTION_PREPARED",
        "notes": "Calculated using 340 units peak summer tariff. 1Link payment payload ready.",
        "approvalToken": "AUTH-HITL-LESCO-89X2-1A",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat(),
    },
    {
        "id": "obl-002",
        "title": "Honda Civic Annual Token Tax",
        "category": "VEHICLE_TAX",
        "provider": "Excise & Taxation Punjab",
        "consumerNumber": "LEB-19-4821",
        "amountDue": 24500.0,
        "currency": "PKR",
        "dueDate": (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d"),
        "lateDueDate": (datetime.now() + timedelta(days=20)).strftime("%Y-%m-%d"),
        "lateAmount": 27000.0,
        "recurrence": "ANNUAL",
        "confidenceScore": 0.95,
        "status": "ACTION_PREPARED",
        "notes": "Engine capacity 1798cc. Pay before deadline to avoid 10% late surcharge penalty.",
        "approvalToken": "AUTH-HITL-EXCISE-99K1-4B",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat(),
    },
    {
        "id": "obl-003",
        "title": "Nayatel Ultra 50 Mbps Fiber",
        "category": "UTILITY_BILL",
        "provider": "Nayatel",
        "consumerNumber": "NT-492019",
        "amountDue": 3850.0,
        "currency": "PKR",
        "dueDate": (datetime.now() + timedelta(days=12)).strftime("%Y-%m-%d"),
        "lateDueDate": (datetime.now() + timedelta(days=18)).strftime("%Y-%m-%d"),
        "lateAmount": 4100.0,
        "recurrence": "MONTHLY",
        "confidenceScore": 0.99,
        "status": "PENDING",
        "notes": "Monthly high-speed internet & IPTV subscription.",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat(),
    },
    {
        "id": "obl-004",
        "title": "Comprehensive Car Insurance Renewal",
        "category": "INSURANCE_RENEWAL",
        "provider": "EFU General Insurance",
        "consumerNumber": "POL-EFU-9204812",
        "amountDue": 45000.0,
        "currency": "PKR",
        "dueDate": (datetime.now() + timedelta(days=27)).strftime("%Y-%m-%d"),
        "recurrence": "ANNUAL",
        "confidenceScore": 0.92,
        "status": "PENDING",
        "notes": "Policy covers total loss, third-party liability, and accidental damages for Honda Civic LEB-19-4821.",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat(),
    },
    {
        "id": "obl-005",
        "title": "Smart National ID Card (CNIC) Expiry",
        "category": "ID_DOCUMENT",
        "provider": "NADRA Pakistan",
        "consumerNumber": "35202-1234567-1",
        "amountDue": 2500.0,
        "currency": "PKR",
        "dueDate": (datetime.now() + timedelta(days=175)).strftime("%Y-%m-%d"),
        "recurrence": "ONCE",
        "confidenceScore": 0.99,
        "status": "PENDING",
        "notes": "Expires in ~6 months. Early renewal window opens 6 months prior to expiry.",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat(),
    },
    {
        "id": "obl-006",
        "title": "Netflix Premium 4K Plan",
        "category": "SUBSCRIPTION",
        "provider": "Netflix",
        "consumerNumber": "user@netflix.com",
        "amountDue": 1500.0,
        "currency": "PKR",
        "dueDate": (datetime.now() + timedelta(days=9)).strftime("%Y-%m-%d"),
        "recurrence": "MONTHLY",
        "confidenceScore": 1.0,
        "status": "PENDING",
        "notes": "Auto-debit recurring subscription.",
        "createdAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat(),
    }
]

INITIAL_RECEIPTS: List[Dict[str, Any]] = [
    {
        "id": "rcpt-101",
        "obligationId": "hist-001",
        "obligationTitle": "SNGPL Sui Gas Bill (July 2026)",
        "provider": "SNGPL",
        "consumerNumber": "19482019482",
        "transactionReference": "TXN-SNGP-84729104-1LINK",
        "paidAmount": 2150.0,
        "currency": "PKR",
        "paymentMethod": "1Link Kuickpay Direct Sandbox",
        "digitalStampHash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        "paidAt": (datetime.now() - timedelta(days=26)).isoformat(),
    },
    {
        "id": "rcpt-102",
        "obligationId": "hist-002",
        "obligationTitle": "LESCO Electricity Bill (July 2026)",
        "provider": "LESCO",
        "consumerNumber": "08 11234 5678901 U",
        "transactionReference": "TXN-LESC-59281729-1LINK",
        "paidAmount": 7890.0,
        "currency": "PKR",
        "paymentMethod": "1Link Kuickpay Direct Sandbox",
        "digitalStampHash": "f4c8996fb92427ae41e4649b934ca495991b7852b855e3b0c44298fc1c149afb",
        "paidAt": (datetime.now() - timedelta(days=30)).isoformat(),
    }
]

class Database:
    @staticmethod
    def _read_data() -> Dict[str, Any]:
        if not os.path.exists(DB_FILE):
            data = {
                "obligations": INITIAL_OBLIGATIONS,
                "receipts": INITIAL_RECEIPTS,
                "processedTokens": []
            }
            Database._write_data(data)
            return data
        try:
            with open(DB_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return {
                "obligations": INITIAL_OBLIGATIONS,
                "receipts": INITIAL_RECEIPTS,
                "processedTokens": []
            }

    @staticmethod
    def _write_data(data: Dict[str, Any]):
        with open(DB_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)

    @classmethod
    def get_obligations(cls) -> List[Dict[str, Any]]:
        return cls._read_data().get("obligations", [])

    @classmethod
    def add_obligation(cls, obligation_dict: Dict[str, Any]):
        data = cls._read_data()
        data["obligations"].insert(0, obligation_dict)
        cls._write_data(data)
        return obligation_dict

    @classmethod
    def update_obligation(cls, obligation_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        data = cls._read_data()
        for i, item in enumerate(data.get("obligations", [])):
            if item["id"] == obligation_id:
                data["obligations"][i] = {**item, **updates, "updatedAt": datetime.now().isoformat()}
                cls._write_data(data)
                return data["obligations"][i]
        return None

    @classmethod
    def get_receipts(cls) -> List[Dict[str, Any]]:
        return cls._read_data().get("receipts", [])

    @classmethod
    def add_receipt(cls, receipt_dict: Dict[str, Any]):
        data = cls._read_data()
        data["receipts"].insert(0, receipt_dict)
        cls._write_data(data)
        return receipt_dict

    @classmethod
    def is_token_processed(cls, token: str) -> bool:
        data = cls._read_data()
        return token in data.get("processedTokens", [])

    @classmethod
    def mark_token_processed(cls, token: str):
        data = cls._read_data()
        if "processedTokens" not in data:
            data["processedTokens"] = []
        data["processedTokens"].append(token)
        cls._write_data(data)

    @classmethod
    def reset_db(cls):
        data = {
            "obligations": INITIAL_OBLIGATIONS,
            "receipts": INITIAL_RECEIPTS,
            "processedTokens": []
        }
        cls._write_data(data)
