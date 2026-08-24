"use client";

import { useState } from "react";
import { 
  Zap, 
  Car, 
  ShieldCheck, 
  FileText, 
  TrendingUp, 
  Layers,
  Filter,
  Ticket
} from "lucide-react";
import ApprovalCard from "./approval-card";
import { Obligation, ReceiptProof } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

interface TimelineViewProps {
  obligations: Obligation[];
  onRefresh: () => void;
  onOpenReceipt: (receipt: ReceiptProof) => void;
}

export default function TimelineView({ obligations, onRefresh, onOpenReceipt }: TimelineViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const categories: { label: string; value: string; icon: any }[] = [
    { label: "All Items", value: "ALL", icon: Layers },
    { label: "Tickets & Events", value: "EVENT_TICKET", icon: Ticket },
    { label: "Utility Bills", value: "UTILITY_BILL", icon: Zap },
    { label: "Vehicle Taxes", value: "VEHICLE_TAX", icon: Car },
    { label: "Insurance", value: "INSURANCE_RENEWAL", icon: ShieldCheck },
    { label: "ID & Passports", value: "ID_DOCUMENT", icon: FileText },
  ];

  const filteredObligations = obligations.filter((item) => {
    if (selectedCategory === "ALL") return true;
    return item.category === selectedCategory;
  });

  const totalUpcomingLiability = obligations
    .filter(o => o.status !== 'PAID' && o.amountDue > 0)
    .reduce((acc, curr) => acc + curr.amountDue, 0);

  const totalPaid = obligations
    .filter(o => o.status === 'PAID' && o.amountDue > 0)
    .reduce((acc, curr) => acc + curr.amountDue, 0);

  return (
    <div className="space-y-8">
      
      {/* 3 Stable Audio Metric Cards (4px radius on Warm Canvas) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="stable-card p-6 bg-pure-paper border border-hairline">
          <div className="flex items-center justify-between text-ash mb-2">
            <span className="text-xs font-bold text-charcoal uppercase tracking-wider">30-Day Upcoming Liabilities</span>
            <TrendingUp className="w-4 h-4 text-amber-pulse" />
          </div>
          <div className="text-3xl font-bold text-charcoal font-mono">
            {formatCurrency(totalUpcomingLiability)}
          </div>
          <p className="text-xs text-ash mt-1">
            Excludes 0-cost event reminders
          </p>
        </div>

        <div className="stable-card p-6 bg-pure-paper border border-hairline">
          <div className="flex items-center justify-between text-ash mb-2">
            <span className="text-xs font-bold text-charcoal uppercase tracking-wider">Automated Settlements</span>
            <ShieldCheck className="w-4 h-4 text-lime-600" />
          </div>
          <div className="text-3xl font-bold text-charcoal font-mono">
            {formatCurrency(totalPaid)}
          </div>
          <p className="text-xs text-ash mt-1">
            1Link cryptographic receipt proofs
          </p>
        </div>

        <div className="stable-card p-6 bg-pure-paper border border-hairline">
          <div className="flex items-center justify-between text-ash mb-2">
            <span className="text-xs font-bold text-charcoal uppercase tracking-wider">Sovereign Compliance</span>
            <span className="w-2.5 h-2.5 rounded-full bg-lime-signal border border-charcoal" />
          </div>
          <div className="text-3xl font-bold text-charcoal">
            100% On-Time
          </div>
          <p className="text-xs text-ash mt-1">
            Zero late surcharges incurred
          </p>
        </div>

      </div>

      {/* Filter Pill Group (9999px Pills) */}
      <div className="flex items-center justify-between flex-wrap gap-3 pt-2">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.value;
            return (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  isSelected
                    ? "bg-ink-stone text-white border border-charcoal"
                    : "bg-pure-paper text-charcoal border border-hairline hover:border-charcoal"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? "text-lime-signal" : "text-ash"}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        <span className="text-xs text-ash font-mono font-bold">
          {filteredObligations.length} document{filteredObligations.length > 1 ? "s" : ""}
        </span>
      </div>

      {/* Obligations List */}
      <div className="space-y-4">
        {filteredObligations.map((item) => (
          <ApprovalCard
            key={item.id}
            obligation={item}
            onProcessed={onRefresh}
            onOpenReceipt={onOpenReceipt}
          />
        ))}

        {filteredObligations.length === 0 && (
          <div className="p-12 text-center stable-card bg-pure-paper border border-hairline text-ash space-y-2">
            <Filter className="w-8 h-8 text-ash mx-auto" />
            <p className="text-sm font-bold text-charcoal">No documents found in this category.</p>
            <p className="text-xs text-ash">Upload a new document or reset your filter.</p>
          </div>
        )}
      </div>

    </div>
  );
}
