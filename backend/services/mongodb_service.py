import os
from typing import Dict, Any, List, Optional
from pymongo import MongoClient
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()

MONGODB_URI = os.getenv(
    "MONGODB_URI",
    "mongodb+srv://armiishiqbal_db_user:c7ZVfBRUUTeufoox@cluster0.8jnioqm.mongodb.net/lifeadmin?retryWrites=true&w=majority"
)

class MongoDBService:
    _client: Optional[MongoClient] = None
    _db = None

    @classmethod
    def get_db(cls):
        if cls._db is None:
            try:
                cls._client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)
                cls._db = cls._client["lifeadmin"]
                print("[MongoDBService] Connected to MongoDB Atlas cluster0.8jnioqm.mongodb.net")
            except Exception as e:
                print(f"[MongoDBService] Connection warning: {e}")
                cls._db = None
        return cls._db

    @classmethod
    def save_obligation(cls, obligation_data: Dict[str, Any]) -> bool:
        try:
            db = cls.get_db()
            if db is not None:
                obligation_data["syncedAt"] = datetime.now().isoformat()
                db.obligations.update_one(
                    {"id": obligation_data.get("id")},
                    {"$set": obligation_data},
                    upsert=True
                )
                return True
        except Exception as e:
            print(f"[MongoDBService] save_obligation error: {e}")
        return False

    @classmethod
    def save_receipt(cls, receipt_data: Dict[str, Any]) -> bool:
        try:
            db = cls.get_db()
            if db is not None:
                receipt_data["syncedAt"] = datetime.now().isoformat()
                db.receipts.update_one(
                    {"id": receipt_data.get("id")},
                    {"$set": receipt_data},
                    upsert=True
                )
                return True
        except Exception as e:
            print(f"[MongoDBService] save_receipt error: {e}")
        return False

    @classmethod
    def log_broadcast(cls, broadcast_data: Dict[str, Any]) -> bool:
        try:
            db = cls.get_db()
            if db is not None:
                broadcast_data["timestamp"] = datetime.now().isoformat()
                db.broadcasts.insert_one(broadcast_data)
                return True
        except Exception as e:
            print(f"[MongoDBService] log_broadcast error: {e}")
        return False

    @classmethod
    def ping(cls) -> Dict[str, Any]:
        try:
            db = cls.get_db()
            if db is not None:
                db.command("ping")
                return {
                    "connected": True,
                    "database": "lifeadmin",
                    "cluster": "cluster0.8jnioqm.mongodb.net",
                    "obligations_count": db.obligations.count_documents({}),
                    "receipts_count": db.receipts.count_documents({})
                }
        except Exception as e:
            return {"connected": False, "error": str(e)}
        return {"connected": False, "error": "Database not initialized"}
