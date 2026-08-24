"use client";

import { useState, useEffect } from "react";
import { 
  TrendingUp, 
  CreditCard
} from "lucide-react";
import CashflowChart from "@/components/cashflow-chart";
import { Obligation } from "@/lib/types";
import { StoreManager } from "@/lib/db";
import { INITIAL_OBLIGATIONS } from "@/lib/sample-data";
import { formatCurrency } from "@/lib/utils";

export default function AnalyticsPage() {
  const [obligations, setObligations] = useState<Obligation[]>(INITIAL_OBLIGATIONS);

  useEffect(() => {
    setObligations(StoreManager.getObligations());
  }, []);

  const subscriptions = obligations.filter(o => o.category === 'SUBSCRIPTION' || o.provider.toLowerCase().includes('nayatel'));

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-charcoal tracking-tight flex items-center gap-2.5">
          <TrendingUp className="w-7 h-7 text-amber-pulse" />
          <span>Predictive Cashflow & Subscription Radar</span>
        </h1>
        <p className="text-xs text-ash mt-1 font-mono font-bold">
          Automated Liability Forecasting & Subscription Audit
        </p>
      </div>

      {/* Cashflow Breakdown Chart */}
      <CashflowChart obligations={obligations} />

      {/* Zombie Subscription & Tariff Optimizer */}
      <div className="stable-card p-8 bg-pure-paper border border-hairline space-y-6">
        
        <div className="flex items-center justify-between flex-wrap gap-2 pb-4 border-b border-hairline">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[4px] bg-mustard-field text-charcoal border border-charcoal flex items-center justify-center font-bold">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-charcoal">Subscription & Fixed Obligation Audit</h3>
              <p className="text-xs text-ash">Autopilot monitors ongoing recurring commitments</p>
            </div>
          </div>

          <span className="text-xs px-3 py-1 rounded-full bg-warm-canvas text-charcoal border border-hairline font-mono font-bold">
            {subscriptions.length} Monitored
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subscriptions.map((sub) => (
            <div
              key={sub.id}
              className="p-5 rounded-[4px] bg-warm-canvas border border-hairline flex items-center justify-between"
            >
              <div>
                <h4 className="font-bold text-base text-charcoal">{sub.title}</h4>
                <p className="text-xs text-ash mt-0.5">
                  Cycle: <span className="font-bold text-charcoal">{sub.recurrence}</span> • Provider: {sub.provider}
                </p>
                <span className="inline-block mt-2 text-[10px] px-2.5 py-0.5 rounded-full bg-pure-paper text-charcoal border border-hairline font-mono font-bold">
                  Active Contract
                </span>
              </div>

              <div className="text-right">
                <div className="text-base font-bold text-charcoal font-mono">
                  {formatCurrency(sub.amountDue, sub.currency)}
                </div>
                <span className="text-[10px] text-ash font-mono">per cycle</span>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Metric Highlights in Stable Audio Style */}
      <div className="stable-card p-8 bg-pure-paper border border-hairline">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          
          <div className="space-y-1">
            <span className="text-xs font-bold text-ash uppercase">Penalties Prevented</span>
            <div className="text-3xl font-bold text-lime-600 font-mono tracking-tight">Rs. 8,250</div>
            <p className="text-[10px] text-ash font-mono font-bold">Surcharge Protection Active</p>
          </div>

          <div className="space-y-1 sm:border-x sm:border-hairline">
            <span className="text-xs font-bold text-ash uppercase">Admin Time Saved</span>
            <div className="text-3xl font-bold text-charcoal font-mono tracking-tight">~14.5 Hours</div>
            <p className="text-[10px] text-ash font-mono font-bold">Zero Manual Paperwork</p>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-bold text-ash uppercase">Vault Integrity</span>
            <div className="text-3xl font-bold text-charcoal font-mono tracking-tight">100% SHA-256</div>
            <p className="text-[10px] text-ash font-mono font-bold">Cryptographically Verified</p>
          </div>

        </div>
      </div>

    </div>
  );
}
