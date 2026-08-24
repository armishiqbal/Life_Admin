"use client";

import { useState } from "react";
import { 
  ShieldCheck, 
  CreditCard, 
  AlertTriangle, 
  CheckCircle2, 
  Lock, 
  ArrowRight, 
  Loader2, 
  FileCheck2,
  Calendar,
  ExternalLink,
  Trash2,
  Ticket,
  Clock,
  Edit2
} from "lucide-react";
import confetti from "canvas-confetti";
import { Obligation, ReceiptProof } from "@/lib/types";
import { formatCurrency, formatRelativeDate } from "@/lib/utils";
import { StoreManager } from "@/lib/db";
import { generateGoogleCalendarUrl } from "@/lib/calendar-export";

interface ApprovalCardProps {
  obligation: Obligation;
  onProcessed?: () => void;
  onOpenReceipt?: (receipt: ReceiptProof) => void;
}

export default function ApprovalCard({ obligation, onProcessed, onOpenReceipt }: ApprovalCardProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isApproved, setIsApproved] = useState(obligation.status === 'PAID');
  const [pin, setPin] = useState("1234");
  const [showPinModal, setShowPinModal] = useState(false);
  const [generatedReceipt, setGeneratedReceipt] = useState<ReceiptProof | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [isEditingDate, setIsEditingDate] = useState(false);
  const [currentDueDate, setCurrentDueDate] = useState(obligation.dueDate);

  const isPureReminder = obligation.amountDue <= 0 || obligation.category === 'EVENT_TICKET' || obligation.category === 'ID_DOCUMENT';
  const relative = formatRelativeDate(currentDueDate);

  const handleUpdateDate = (newDate: string) => {
    setCurrentDueDate(newDate);
    StoreManager.updateObligation(obligation.id, { dueDate: newDate });
    setIsEditingDate(false);
    if (onProcessed) onProcessed();
  };

  const handleAcknowledgeReminder = () => {
    StoreManager.updateObligation(obligation.id, { status: "PAID" });
    setIsApproved(true);

    confetti({
      particleCount: 50,
      spread: 40,
      origin: { y: 0.7 },
      colors: ["#f9a916", "#a0f32f", "#27262b"],
    });

    if (onProcessed) onProcessed();
  };

  const handleDelete = () => {
    StoreManager.deleteObligation(obligation.id);
    if (onProcessed) onProcessed();
  };

  const handleConfirmPayment = async () => {
    setIsProcessing(true);
    setErrorMsg("");

    try {
      const response = await fetch("/api/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          obligationId: obligation.id,
          title: obligation.title,
          provider: obligation.provider,
          consumerNumber: obligation.consumerNumber,
          amount: obligation.amountDue,
          currency: obligation.currency,
          approvalToken: obligation.approvalToken,
          pin: pin,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to process payment");
      }

      StoreManager.updateObligation(obligation.id, { status: "PAID" });
      if (data.receipt) {
        StoreManager.addReceipt(data.receipt);
        setGeneratedReceipt(data.receipt);
      }

      setIsApproved(true);
      setShowPinModal(false);

      confetti({
        particleCount: 60,
        spread: 45,
        origin: { y: 0.7 },
        colors: ["#f9a916", "#a0f32f", "#27262b"],
      });

      if (onProcessed) onProcessed();
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred during payment execution");
    } finally {
      setIsProcessing(false);
    }
  };

  if (isApproved) {
    return (
      <div className="stable-card p-5 bg-pure-paper border border-hairline">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[4px] bg-warm-canvas border border-hairline text-charcoal flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-lime-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-charcoal text-sm">{obligation.title}</span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-lime-signal text-charcoal font-bold border border-charcoal">
                  {isPureReminder ? "Attended / Done" : "Settled"}
                </span>
              </div>
              <p className="text-xs text-ash mt-0.5 font-mono">
                {isPureReminder ? `Event Date: ${currentDueDate}` : `${formatCurrency(obligation.amountDue, obligation.currency)} • ${obligation.provider}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isPureReminder && (
              <button
                onClick={() => {
                  if (generatedReceipt && onOpenReceipt) {
                    onOpenReceipt(generatedReceipt);
                  }
                }}
                className="btn-stable-ghost text-xs"
              >
                <FileCheck2 className="w-3.5 h-3.5" />
                <span>View Receipt</span>
              </button>
            )}
            
            <button
              onClick={handleDelete}
              className="p-2 rounded-full text-ash hover:text-rose-600 hover:bg-warm-canvas transition-colors"
              title="Delete from list"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Pure Non-Payable Event / Ticket Reminder Card
  if (isPureReminder) {
    return (
      <div className="stable-card-interactive p-5 bg-pure-paper border border-hairline space-y-3.5">
        
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[4px] bg-mustard-field text-charcoal border border-charcoal flex items-center justify-center font-bold">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-bold text-base text-charcoal">{obligation.title}</h4>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-khaki-paper text-charcoal border border-hairline">
                  Event Reminder
                </span>
              </div>
              <p className="text-xs text-ash mt-0.5">
                Authority: <span className="font-bold text-charcoal">{obligation.provider}</span> • Ref / PNR: <span className="font-mono text-charcoal">{obligation.consumerNumber}</span>
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs font-bold text-charcoal font-mono">
              No Payment Due
            </div>
            <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-warm-canvas text-charcoal border border-hairline mt-0.5">
              {relative.label}
            </span>
          </div>
        </div>

        {/* Date & Time Row */}
        <div className="flex items-center justify-between p-3 rounded-[4px] bg-warm-canvas border border-hairline text-xs">
          <div className="flex items-center gap-2 text-charcoal font-normal">
            <Clock className="w-3.5 h-3.5 text-charcoal" />
            <span>Scheduled: <strong className="font-bold font-mono text-charcoal">{currentDueDate.replace("T", " at ")}</strong></span>
          </div>

          {!isEditingDate ? (
            <button
              onClick={() => setIsEditingDate(true)}
              className="text-[11px] font-bold text-charcoal hover:underline flex items-center gap-1"
            >
              <Edit2 className="w-3 h-3" />
              <span>Change Time</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <input
                type="datetime-local"
                defaultValue={currentDueDate.includes("T") ? currentDueDate : `${currentDueDate}T21:00`}
                onChange={(e) => handleUpdateDate(e.target.value)}
                className="stable-input px-2 py-1 text-[11px]"
              />
              <button
                onClick={() => setIsEditingDate(false)}
                className="btn-stable-dark text-[10px] py-1 px-2.5"
              >
                Done
              </button>
            </div>
          )}
        </div>

        {/* Insight / Notes */}
        {obligation.notes && (
          <div className="px-3.5 py-2.5 rounded-[4px] bg-warm-canvas border border-hairline text-xs text-ink-stone flex items-start gap-2">
            <span className="font-bold text-charcoal shrink-0">Reminder:</span>
            <span className="text-ash leading-relaxed font-normal">{obligation.notes}</span>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-3 border-t border-hairline flex items-center justify-between flex-wrap gap-2.5">
          <a
            href={generateGoogleCalendarUrl({ ...obligation, dueDate: currentDueDate })}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-bold text-charcoal hover:underline"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Sync to Calendar</span>
            <ExternalLink className="w-3 h-3 text-ash" />
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDelete}
              className="btn-stable-ghost text-xs text-ash hover:text-rose-600"
            >
              Dismiss
            </button>
            <button
              type="button"
              onClick={handleAcknowledgeReminder}
              className="btn-stable-dark text-xs"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-lime-signal" />
              <span>Mark Acknowledged</span>
            </button>
          </div>
        </div>

      </div>
    );
  }

  // Payable Bill / Tax Card (Stable Audio Light Theme with Amber CTA)
  return (
    <div className="stable-card-interactive p-5 bg-pure-paper border border-hairline">
      
      {/* Top Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[4px] bg-amber-pulse text-charcoal border border-charcoal flex items-center justify-center">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-bold text-base text-charcoal">{obligation.title}</h4>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-khaki-paper text-charcoal border border-hairline">
                1Link Verified
              </span>
            </div>
            <p className="text-xs text-ash mt-0.5">
              Provider: <span className="font-bold text-charcoal">{obligation.provider}</span> • Ref: <span className="font-mono text-charcoal">{obligation.consumerNumber}</span>
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="text-xl font-bold text-charcoal font-mono">
            {formatCurrency(obligation.amountDue, obligation.currency)}
          </div>
          <span className="inline-block text-[10px] font-bold font-mono px-2.5 py-0.5 rounded-full bg-warm-canvas text-charcoal border border-hairline mt-0.5">
            {relative.label}
          </span>
        </div>
      </div>

      {/* Note / Well */}
      {obligation.notes && (
        <div className="mt-3.5 px-3.5 py-2.5 rounded-[4px] bg-warm-canvas border border-hairline text-xs text-ink-stone flex items-start gap-2">
          <span className="font-bold text-charcoal shrink-0">Insight:</span>
          <span className="text-ash leading-relaxed font-normal">{obligation.notes}</span>
        </div>
      )}

      {/* Action Footer */}
      <div className="mt-4 pt-3.5 border-t border-hairline flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-1.5 text-xs text-ash">
          <ShieldCheck className="w-4 h-4 text-charcoal" />
          <span>Zero-Trust 1-Tap Authorization</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDelete}
            className="p-2 rounded-full text-ash hover:text-rose-600 hover:bg-warm-canvas transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          {/* Amber CTA Button */}
          <button
            onClick={() => setShowPinModal(true)}
            className="btn-stable-amber text-xs"
          >
            <Lock className="w-3.5 h-3.5 text-charcoal" />
            <span>Approve & Settle {formatCurrency(obligation.amountDue, obligation.currency)}</span>
            <ArrowRight className="w-3.5 h-3.5 text-charcoal" />
          </button>
        </div>
      </div>

      {/* PIN Confirmation Modal (4px radius, Pure Paper surface) */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-[4px] bg-pure-paper border-2 border-charcoal p-6 text-charcoal space-y-4">
            
            <div className="flex items-center gap-3 pb-3 border-b border-hairline">
              <div className="w-9 h-9 rounded-[4px] bg-amber-pulse text-charcoal border border-charcoal flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-charcoal">Authorize Settlement</h3>
                <p className="text-xs text-ash">Human-in-the-Loop Financial Gateway</p>
              </div>
            </div>

            <div className="p-3.5 rounded-[4px] bg-warm-canvas border border-hairline space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-ash">Obligation:</span>
                <span className="font-bold text-charcoal">{obligation.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ash">Settlement:</span>
                <span className="font-mono font-bold text-charcoal">{formatCurrency(obligation.amountDue, obligation.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ash">Reference ID:</span>
                <span className="font-mono text-charcoal">{obligation.consumerNumber}</span>
              </div>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-[4px] bg-rose-50 border border-rose-300 text-rose-700 text-xs flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Enter Security PIN (Demo: 1234)
              </label>
              <input
                type="password"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="stable-input w-full px-3.5 py-2.5 text-center text-lg tracking-widest font-mono font-bold text-charcoal"
                placeholder="••••"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowPinModal(false)}
                disabled={isProcessing}
                className="btn-stable-ghost flex-1 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPayment}
                disabled={isProcessing}
                className="btn-stable-amber flex-1 py-2 text-xs"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-charcoal" />
                    <span>Signing...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-charcoal" />
                    <span>Confirm & Pay</span>
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
