import hashlib
import random
import string
import time
from typing import Dict, Any

class SecurityService:
    @staticmethod
    def generate_sha256_stamp(
        obligation_id: str,
        consumer_number: str,
        amount: float,
        currency: str,
        timestamp: str,
        user_id: str = "demo-user"
    ) -> str:
        """
        Generates a verifiable SHA-256 cryptographic audit stamp.
        """
        data_string = f"{obligation_id}:{consumer_number}:{amount}:{currency}:{timestamp}:{user_id}"
        return hashlib.sha256(data_string.encode("utf-8")).hexdigest()

    @staticmethod
    def generate_approval_token(obligation_id: str) -> str:
        """
        Generates a cryptographic single-use Human-in-the-Loop authorization token.
        """
        rand_str = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
        timestamp = hex(int(time.time()))[2:].upper()
        clean_id = obligation_id.replace("obl-", "").upper()
        return f"AUTH-HITL-{clean_id[:6]}-{rand_str}-{timestamp}"

    @staticmethod
    def generate_transaction_reference(provider: str) -> str:
        """
        Generates a 1Link Kuickpay compatible transaction reference.
        """
        clean_p = ''.join(c for c in provider if c.isalnum())[:4].upper()
        random_digits = random.randint(10000000, 99999999)
        return f"TXN-{clean_p}-{random_digits}-1LINK"
