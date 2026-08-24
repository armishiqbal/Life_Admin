"use client";

import { 
  TrendingUp, 
  ShieldCheck, 
  Lightbulb, 
  Zap, 
  Car, 
  CreditCard, 
  Shield 
} from "lucide-react";
import { Obligation } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

interface CashflowChartProps {
  obligations: Obligation[];
}

export default function CashflowChart({ obligations }: CashflowChartProps) {
  const utilitiesTotal = obligations
    .filter(o => o.category === 'UTILITY_BILL' && o.status !== 'PAID')
    .reduce((sum, o) => sum + o.amountDue, 0);

  const vehicleTaxesTotal = obligations
    .filter(o => o.category === 'VEHICLE_TAX' && o.status !== 'PAID')
    .reduce((sum, o) => sum + o.amountDue, 0);

  const insuranceTotal = obligations
    .filter(o => o.category === 'INSURANCE_RENEWAL' && o.status !== 'PAID')
    .reduce((sum, o) => sum + o.amountDue, 0);

  const subscriptionsTotal = obligations
    .filter(o => o.category === 'SUBSCRIPTION' && o.status !== 'PAID')
    .reduce((sum, o) => sum + o.amountDue, 0);

  const otherTotal = obligations
    .filter(o => !['UTILITY_BILL', 'VEHICLE_TAX', 'INSURANCE_RENEWAL', 'SUBSCRIPTION'].includes(o.category) && o.status !== 'PAID')
    .reduce((sum, o) => sum + o.amountDue, 0);

  const totalMonthlyLiability = utilitiesTotal + vehicleTaxesTotal + insuranceTotal + subscriptionsTotal + otherTotal;

  const categories = [
    { label: "Vehicle & Excise Taxes", amount: vehicleTaxesTotal, color: "bg-amber-pulse", icon: Car },
    { label: "Insurance Renewals", amount: insuranceTotal, color: "bg-lime-signal", icon: Shield },
    { label: "Utility Bills (Power, Net)", amount: utilitiesTotal, color: "bg-mustard-field", icon: Zap },
    { label: "Digital Subscriptions", amount: subscriptionsTotal, color: "bg-lavender-wash", icon: CreditCard },
  ].filter(c => c.amount > 0);

  return (
    <div className="space-y-6">
      
      {/* Header Stat Card */}
      <div className="stable-card p-8 bg-pure-paper border border-hairline">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <span className="text-xs font-mono text-ash uppercase tracking-wider flex items-center gap-1.5 font-bold">
              <TrendingUp className="w-4 h-4 text-amber-pulse" />
              <span>30-Day Obligation Radar</span>
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-charcoal font-mono mt-1 tracking-tight">
              {formatCurrency(totalMonthlyLiability, "PKR")}
            </h2>
            <p className="text-xs text-ash mt-1">
              Total upcoming fixed commitments across all active contracts and obligations.
            </p>
          </div>

          <div className="px-4 py-2 rounded-full bg-warm-canvas border border-hairline text-right">
            <span className="text-[10px] text-ash block font-mono font-bold">Compliance</span>
            <span className="text-xs font-mono font-bold text-charcoal flex items-center gap-1 mt-0.5">
              <ShieldCheck className="w-4 h-4 text-lime-600" />
              <span>100% On-Time</span>
            </span>
          </div>
        </div>

        {/* Progress Bar Breakdown */}
        {totalMonthlyLiability > 0 && (
          <div className="mt-6 space-y-4">
            <div className="h-3 w-full rounded-full bg-warm-canvas overflow-hidden flex border border-hairline">
              {categories.map((cat, i) => {
                const percent = (cat.amount / totalMonthlyLiability) * 100;
                return (
                  <div
                    key={i}
                    style={{ width: `${percent}%` }}
                    className={`${cat.color} h-full transition-all duration-500 border-r border-charcoal/20`}
                    title={`${cat.label}: ${formatCurrency(cat.amount)} (${Math.round(percent)}%)`}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {categories.map((cat, i) => {
                const Icon = cat.icon;
                const percent = Math.round((cat.amount / totalMonthlyLiability) * 100);
                return (
                  <div key={i} className="p-4 rounded-[4px] bg-warm-canvas border border-hairline">
                    <div className="flex items-center gap-1.5 text-xs text-ash mb-1">
                      <Icon className="w-4 h-4 text-charcoal" />
                      <span className="truncate font-bold text-charcoal">{cat.label}</span>
                    </div>
                    <div className="text-base font-bold text-charcoal font-mono">
                      {formatCurrency(cat.amount, "PKR")}
                    </div>
                    <span className="text-[10px] font-mono text-ash">{percent}% of total</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* AI Smart Optimization Insights */}
      <div className="stable-card p-6 bg-pure-paper border border-hairline space-y-4">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-amber-pulse" />
          <h3 className="text-xs font-bold text-charcoal uppercase tracking-wider font-mono">
            Radar Intelligence & Optimization
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="p-4 rounded-[4px] bg-warm-canvas border border-hairline space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-charcoal font-mono">
              <ShieldCheck className="w-4 h-4 text-lime-600" />
              <span>Late Penalty Protection</span>
            </div>
            <p className="text-xs text-ash leading-relaxed">
              Autopilot has prepared the <strong className="text-charcoal font-bold">Honda Civic Token Tax</strong> (Rs. 24,500). Settle before deadline to prevent <strong className="text-charcoal font-bold">Rs. 2,500 in late fees</strong>.
            </p>
          </div>

          <div className="p-4 rounded-[4px] bg-warm-canvas border border-hairline space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-charcoal font-mono">
              <Zap className="w-4 h-4 text-amber-pulse" />
              <span>Summer Peak Tariff Alert</span>
            </div>
            <p className="text-xs text-ash leading-relaxed">
              Your <strong className="text-charcoal font-bold">LESCO Electricity bill</strong> is calculated based on 340 units peak tariff. 1Link settlement payload ready.
            </p>
          </div>

        </div>
      </div>

    </div>
  );
}
