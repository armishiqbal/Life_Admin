"use client";

import { useState, useEffect } from "react";
import { 
  Calendar as CalendarIcon
} from "lucide-react";
import CalendarView from "@/components/calendar-view";
import ReceiptModal from "@/components/receipt-modal";
import { Obligation, ReceiptProof } from "@/lib/types";
import { StoreManager } from "@/lib/db";
import { INITIAL_OBLIGATIONS } from "@/lib/sample-data";

export default function CalendarPage() {
  const [obligations, setObligations] = useState<Obligation[]>(INITIAL_OBLIGATIONS);
  const [activeReceipt, setActiveReceipt] = useState<ReceiptProof | null>(null);

  const loadData = () => {
    setObligations(StoreManager.getObligations());
  };

  useEffect(() => {
    loadData();

    const handleUpdate = () => {
      loadData();
    };

    window.addEventListener("life-admin-data-updated", handleUpdate);
    return () => window.removeEventListener("life-admin-data-updated", handleUpdate);
  }, []);

  return (
    <div className="space-y-4 animate-fade-in">
      
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-charcoal tracking-tight flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-amber-pulse" />
            <span>Digital Life Admin Calendar</span>
          </h1>
          <p className="text-xs text-ash">
            Visual monthly deadline matrix for bills, taxes, insurance, and ticket reminders.
          </p>
        </div>
      </div>

      {/* Compact Main Calendar Component */}
      <CalendarView
        obligations={obligations}
        onRefresh={loadData}
        onOpenReceipt={(rcpt) => setActiveReceipt(rcpt)}
      />

      {/* Receipt Modal */}
      {activeReceipt && (
        <ReceiptModal
          receipt={activeReceipt}
          onClose={() => setActiveReceipt(null)}
        />
      )}

    </div>
  );
}
