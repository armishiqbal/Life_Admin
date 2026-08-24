from datetime import datetime
from typing import List, Dict, Any
from backend.database import Database

class SchedulerService:
    @staticmethod
    def check_deadlines() -> Dict[str, Any]:
        """
        Runs periodic check on all upcoming deadlines and categorizes urgency.
        """
        obligations = Database.get_obligations()
        today = datetime.now().date()

        alerts = []
        for o in obligations:
            if o.get("status") == "PAID":
                continue
            
            try:
                due = datetime.strptime(o["dueDate"], "%Y-%m-%d").date()
                diff = (due - today).days

                if diff < 0:
                    alerts.append({
                        "level": "CRITICAL",
                        "title": f"Overdue by {abs(diff)} days: {o['title']}",
                        "amount": o["amountDue"],
                        "obligationId": o["id"],
                        "action": "Immediate settlement required to avoid penalties"
                    })
                elif diff <= 3:
                    alerts.append({
                        "level": "URGENT",
                        "title": f"Due in {diff} days: {o['title']}",
                        "amount": o["amountDue"],
                        "obligationId": o["id"],
                        "action": "Prepared for 1-Tap Authorization"
                    })
                elif diff <= 10:
                    alerts.append({
                        "level": "NOTICE",
                        "title": f"Due in {diff} days: {o['title']}",
                        "amount": o["amountDue"],
                        "obligationId": o["id"],
                        "action": "Funds reserved in radar"
                    })
            except Exception:
                continue

        return {
            "checkedAt": datetime.now().isoformat(),
            "totalPending": len([o for o in obligations if o.get("status") != "PAID"]),
            "alerts": alerts
        }
