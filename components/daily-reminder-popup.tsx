"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { 
  Bell, 
  X, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  Volume2, 
  ArrowRight,
  ShieldCheck,
  CreditCard,
  Ticket
} from "lucide-react";
import confetti from "canvas-confetti";
import { Obligation, ReceiptProof } from "@/lib/types";
import { formatCurrency, formatRelativeDate } from "@/lib/utils";
import { playNotificationChime } from "@/lib/audio";
import { StoreManager } from "@/lib/db";

interface DailyReminderPopupProps {
  obligations: Obligation[];
  onRefresh: () => void;
  onOpenReceipt: (receipt: ReceiptProof) => void;
}

export default function DailyReminderPopup({ obligations, onRefresh, onOpenReceipt }: DailyReminderPopupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSnoozed, setIsSnoozed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleTrigger = () => {
      setIsOpen(true);
      playNotificationChime();
    };

    window.addEventListener("trigger-daily-reminder-popup", handleTrigger);
    return () => window.removeEventListener("trigger-daily-reminder-popup", handleTrigger);
  }, []);

  const pendingItems = obligations.filter(
    (o) => o.status !== "PAID"
  );

  const handleQuickPay = async (item: Obligation) => {
    if (item.amountDue <= 0 || item.category === "EVENT_TICKET" || item.category === "ID_DOCUMENT") {
      StoreManager.updateObligation(item.id, { status: "PAID" });
      confetti({ particleCount: 50, spread: 40, colors: ["#f9a916", "#a0f32f", "#27262b"] });
      onRefresh();
      return;
    }

    try {
      const response = await fetch("/api/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          obligationId: item.id,
          title: item.title,
          provider: item.provider,
          consumerNumber: item.consumerNumber,
          amount: item.amountDue,
          currency: item.currency,
          approvalToken: item.approvalToken,
          pin: "1234",
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      StoreManager.updateObligation(item.id, { status: "PAID" });
      if (data.receipt) {
        StoreManager.addReceipt(data.receipt);
        onOpenReceipt(data.receipt);
      }

      confetti({ particleCount: 50, spread: 40, colors: ["#f9a916", "#a0f32f", "#27262b"] });
      onRefresh();
    } catch (err: any) {
      alert("Payment error: " + err.message);
    }
  };

  const handleSnooze = () => {
    setIsSnoozed(true);
    setIsOpen(false);
  };

  if (!isOpen || !mounted || pendingItems.length === 0) return null;

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-charcoal/60 backdrop-blur-xs animate-fade-in">
      
      {/* Backdrop */}
      <div className="fixed inset-0" onClick={() => setIsOpen(false)} />

      <div className="relative z-10 w-full max-w-xl rounded-[4px] bg-pure-paper border-2 border-charcoal text-charcoal shadow-2xl overflow-hidden space-y-4 p-6 my-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-hairline">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[4px] bg-amber-pulse text-charcoal border border-charcoal flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-charcoal">Daily 10-Day Life Admin Alert</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-lime-signal text-charcoal border border-charcoal">
                  AUDIO ALERT PLAYED
                </span>
              </div>
              <p className="text-xs text-ash font-mono font-bold">
                {pendingItems.length} active deadline{pendingItems.length > 1 ? "s" : ""} requiring review
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            className="p-1 rounded-full text-ash hover:text-charcoal transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable list of 10-day items */}
        <div className="max-h-72 overflow-y-auto space-y-3 pr-1">
          {pendingItems.map((item) => {
            const relative = formatRelativeDate(item.dueDate);
            const isTicket = item.category === "EVENT_TICKET" || item.amountDue <= 0;

            return (
              <div
                key={item.id}
                className="p-4 rounded-[4px] bg-warm-canvas border border-hairline flex items-center justify-between gap-4 flex-wrap"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-charcoal">{item.title}</span>
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-pure-paper text-charcoal border border-hairline">
                      {relative.label}
                    </span>
                  </div>
                  <p className="text-xs text-ash font-mono">
                    {isTicket ? `Scheduled: ${item.dueDate}` : `Due: ${item.dueDate} • Ref: ${item.consumerNumber}`}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {!isTicket && (
                    <div className="text-right font-mono font-bold text-base text-charcoal">
                      {formatCurrency(item.amountDue, item.currency)}
                    </div>
                  )}

                  <button
                    onClick={() => handleQuickPay(item)}
                    className="btn-stable-amber text-xs py-1.5 px-4"
                  >
                    {isTicket ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-charcoal" />
                        <span>Acknowledge</span>
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-3.5 h-3.5 text-charcoal" />
                        <span>1-Tap Pay</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="pt-3 border-t border-hairline flex items-center justify-between flex-wrap gap-3">
          <span className="text-xs text-ash flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-charcoal" />
            <span>Zero-Trust Human-in-the-Loop Gateway</span>
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSnooze}
              className="btn-stable-ghost text-xs py-1.5 px-4"
            >
              Snooze for 24h
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="btn-stable-dark text-xs py-1.5 px-5"
            >
              Done
            </button>
          </div>
        </div>

      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
