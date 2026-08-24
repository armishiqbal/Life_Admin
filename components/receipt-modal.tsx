"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { 
  CheckCircle2, 
  Download, 
  Printer, 
  X, 
  ShieldCheck, 
  Copy
} from "lucide-react";
import { ReceiptProof } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

interface ReceiptModalProps {
  receipt: ReceiptProof;
  onClose: () => void;
}

export default function ReceiptModal({ receipt, onClose }: ReceiptModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleCopyHash = () => {
    navigator.clipboard.writeText(receipt.digitalStampHash);
    alert("Digital Stamp SHA-256 Hash copied to clipboard!");
  };

  const handlePrint = () => {
    window.print();
  };

  if (!mounted) return null;

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-charcoal/60 backdrop-blur-xs animate-fade-in">
      
      {/* Backdrop */}
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-lg rounded-[4px] bg-pure-paper border-2 border-charcoal text-charcoal shadow-2xl overflow-hidden my-auto">
        
        {/* Top Header */}
        <div className="p-4 bg-warm-canvas border-b border-hairline flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-charcoal">
            <CheckCircle2 className="w-4 h-4 text-lime-600" />
            <span>Official Settlement Record</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-ash hover:text-charcoal transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Slip */}
        <div className="p-6 space-y-6 print:p-0 print:bg-white print:text-black">
          
          <div className="text-center space-y-1">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-[4px] bg-amber-pulse text-charcoal border border-charcoal mb-2">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-charcoal tracking-tight">
              Life Admin Settlement Slip
            </h2>
            <p className="text-xs text-ash font-mono font-bold">
              Ref: {receipt.transactionReference}
            </p>
          </div>

          {/* Amount Paid Box */}
          <div className="p-5 rounded-[4px] bg-warm-canvas border border-hairline text-center">
            <span className="text-xs text-ash">Total Amount Settled</span>
            <div className="text-3xl font-bold text-charcoal font-mono mt-0.5 tracking-tight">
              {formatCurrency(receipt.paidAmount, receipt.currency)}
            </div>
            <span className="inline-block text-[10px] font-mono font-bold px-2.5 py-0.5 mt-2 rounded-full bg-lime-signal text-charcoal border border-charcoal">
              Verified by {receipt.paymentMethod}
            </span>
          </div>

          {/* Key-Value Details */}
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-2 border-b border-hairline">
              <span className="text-ash">Obligation:</span>
              <span className="text-charcoal font-bold">{receipt.obligationTitle}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-hairline">
              <span className="text-ash">Provider:</span>
              <span className="text-charcoal font-bold">{receipt.provider}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-hairline">
              <span className="text-ash">Reference ID:</span>
              <span className="font-mono text-charcoal font-bold">{receipt.consumerNumber}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-hairline">
              <span className="text-ash">Settlement Date:</span>
              <span className="text-charcoal font-mono">{new Date(receipt.paidAt).toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-hairline">
              <span className="text-ash">Channel:</span>
              <span className="text-charcoal font-bold">1Link Kuickpay Sandbox</span>
            </div>
          </div>

          {/* SHA-256 Digital Stamp */}
          <div className="p-3.5 rounded-[4px] bg-warm-canvas border border-hairline space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-ash font-bold">
              <span>Cryptographic SHA-256 Audit Stamp:</span>
              <button
                type="button"
                onClick={handleCopyHash}
                className="text-charcoal underline flex items-center gap-1 text-[10px]"
              >
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </button>
            </div>
            <p className="font-mono text-[10px] text-charcoal break-all bg-pure-paper p-2.5 rounded-[4px] border border-hairline">
              {receipt.digitalStampHash}
            </p>
          </div>

        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-warm-canvas border-t border-hairline flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="btn-stable-ghost text-xs py-1.5 px-4"
          >
            Close
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="btn-stable-ghost text-xs py-1.5 px-4"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              onClick={handlePrint}
              className="btn-stable-amber text-xs py-1.5 px-5"
            >
              <Download className="w-3.5 h-3.5 text-charcoal" />
              <span>Download Slip</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
