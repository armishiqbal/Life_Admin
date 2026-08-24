"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Plus,
  Calendar as CalendarIcon,
  Archive,
  Bell,
  ArrowRight,
  ShieldCheck,
  Zap,
  CheckCircle2
} from "lucide-react";
import TimelineView from "@/components/timeline-view";
import ReceiptModal from "@/components/receipt-modal";
import DailyReminderPopup from "@/components/daily-reminder-popup";
import { Obligation, ReceiptProof } from "@/lib/types";
import { StoreManager } from "@/lib/db";
import { INITIAL_OBLIGATIONS } from "@/lib/sample-data";

export default function DashboardPage() {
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

  const handleOpenPopup = () => {
    window.dispatchEvent(new Event("trigger-daily-reminder-popup"));
  };

  return (
    <div className="space-y-16 animate-fade-in">
      
      {/* Stable Audio 2-Column Hero Section on Lavender Feature Panel */}
      <div className="panel-lavender rounded-[4px] p-8 sm:p-12 border border-hairline">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Bold Headline & Action Stack */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Tag Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pure-paper border border-charcoal text-xs font-bold text-charcoal">
              <span className="w-2 h-2 rounded-full bg-lime-signal border border-charcoal" />
              <span>Sovereign Life Admin Autopilot</span>
            </div>

            {/* 40px Bold Inter Headline */}
            <h1 className="text-3xl sm:text-5xl font-bold text-charcoal tracking-tight leading-[1.1]">
              Life administration on <span className="underline decoration-amber-pulse decoration-4 underline-offset-4">trusted autopilot</span>.
            </h1>

            {/* Body Description */}
            <p className="text-base text-ink-stone leading-relaxed max-w-xl font-normal">
              AI continuously monitors utility bills, vehicle taxes, insurance policies, and tickets.
              Proactive 10-day alerts notify you before every deadline with zero late fees.
            </p>

            {/* Action Stack */}
            <div className="flex items-center gap-3 pt-2 flex-wrap">
              <Link
                href="/upload"
                className="btn-stable-amber"
              >
                <Plus className="w-4 h-4 text-charcoal" />
                <span>Upload Documents</span>
                <ArrowRight className="w-4 h-4 text-charcoal" />
              </Link>

              <button
                onClick={handleOpenPopup}
                className="btn-stable-ghost"
              >
                <Bell className="w-3.5 h-3.5 text-charcoal" />
                <span>Test 10-Day Alert</span>
              </button>

              <Link
                href="/calendar"
                className="btn-stable-ghost"
              >
                <CalendarIcon className="w-3.5 h-3.5 text-charcoal" />
                <span>Calendar Matrix</span>
              </Link>
            </div>

          </div>

          {/* Right Column: White Product Mockup Card (4px radius with signature sun-burst motif) */}
          <div className="lg:col-span-5">
            <div className="stable-card bg-pure-paper p-6 space-y-4 border-2 border-charcoal">
              
              {/* Signature Track Artwork Block (Half-circle lime-green #a0f32f sun motif) */}
              <div className="w-full h-32 rounded-[4px] bg-khaki-paper border border-hairline relative overflow-hidden flex items-end justify-center">
                <div className="w-48 h-24 rounded-t-full bg-lime-signal border-t-2 border-x-2 border-charcoal" />
                <div className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-pure-paper text-[10px] font-bold text-charcoal border border-charcoal">
                  1LINK READY
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-charcoal">LESCO Electricity Bill</h3>
                  <span className="font-bold font-mono text-sm text-charcoal">Rs. 8,450</span>
                </div>
                <p className="text-xs text-ash mt-0.5">
                  Due in 4 days • Ref: 08 11234 5678901 U
                </p>
              </div>

              {/* Waveform Visualization Bars */}
              <div className="p-2.5 rounded-[4px] bg-warm-canvas border border-hairline flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-charcoal">
                  <ShieldCheck className="w-4 h-4 text-lime-signal" />
                  <span>Zero-Trust Verified</span>
                </div>
                <span className="text-[11px] font-mono text-ash">1-Tap Settle</span>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Main Timeline View */}
      <TimelineView
        obligations={obligations}
        onRefresh={loadData}
        onOpenReceipt={(rcpt) => setActiveReceipt(rcpt)}
      />

      {/* Daily Proactive Pop-up Modal */}
      <DailyReminderPopup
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
