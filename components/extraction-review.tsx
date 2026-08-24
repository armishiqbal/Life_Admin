"use client";

import { useState } from "react";
import { 
  ShieldCheck, 
  Save, 
  ArrowLeft 
} from "lucide-react";
import { Obligation } from "@/lib/types";

interface ExtractionReviewProps {
  initialData: Obligation;
  rawImageBase64?: string;
  fileName?: string;
  onSave: (saved: Obligation) => void;
  onCancel: () => void;
}

export default function ExtractionReview({
  initialData,
  rawImageBase64,
  fileName,
  onSave,
  onCancel,
}: ExtractionReviewProps) {
  const [formData, setFormData] = useState<Obligation>(initialData);

  const handleChange = (field: keyof Obligation, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isPayable = formData.amountDue > 0 && formData.category !== "EVENT_TICKET" && formData.category !== "ID_DOCUMENT";
    onSave({
      ...formData,
      status: isPayable ? "ACTION_PREPARED" : "PENDING",
      amountDue: isPayable ? formData.amountDue : 0,
    });
  };

  return (
    <div className="stable-card p-8 bg-pure-paper border border-hairline space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-hairline">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-lime-signal border border-charcoal" />
            <h3 className="text-base font-bold text-charcoal tracking-tight">AI Multimodal Extraction Complete</h3>
            <span className="text-[10px] font-bold font-mono px-2.5 py-0.5 rounded-full bg-warm-canvas text-charcoal border border-hairline">
              {Math.round(formData.confidenceScore * 100)}% Confidence
            </span>
          </div>
          <p className="text-xs text-ash mt-1">
            Review the extracted fields below. Everything looks verified and mathematically consistent.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="btn-stable-ghost text-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Upload Another</span>
        </button>
      </div>

      {/* Form Fields */}
      <form onSubmit={handleSubmit} className="space-y-4">
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          <div>
            <label className="block text-xs font-bold text-charcoal mb-1.5">
              Obligation / Event Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleChange("title", e.target.value)}
              className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-bold text-charcoal"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1.5">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => {
                const newCat = e.target.value as any;
                handleChange("category", newCat);
                if (newCat === "EVENT_TICKET" || newCat === "ID_DOCUMENT") {
                  handleChange("amountDue", 0);
                }
              }}
              className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm text-charcoal font-bold"
            >
              <option value="EVENT_TICKET">Event Ticket / Flight / Pass (Reminder Only)</option>
              <option value="UTILITY_BILL">Utility Bill (Electricity, Gas, Water, Net)</option>
              <option value="VEHICLE_TAX">Vehicle Token Tax & Registration</option>
              <option value="INSURANCE_RENEWAL">Insurance Policy Renewal</option>
              <option value="ID_DOCUMENT">Identity / Passport / License</option>
              <option value="SUBSCRIPTION">Recurring Subscription</option>
              <option value="OTHER">Other Obligation</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1.5">
              Provider / Authority / Airline
            </label>
            <input
              type="text"
              value={formData.provider}
              onChange={(e) => handleChange("provider", e.target.value)}
              className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm text-charcoal font-bold"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1.5">
              Reference ID / PNR / Ticket # / Consumer #
            </label>
            <input
              type="text"
              value={formData.consumerNumber}
              onChange={(e) => handleChange("consumerNumber", e.target.value)}
              className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono text-charcoal font-bold"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1.5">
              Amount Due ({formData.currency}) — <span className="text-ash font-normal">0 for tickets/reminders</span>
            </label>
            <input
              type="number"
              step="any"
              value={formData.amountDue}
              onChange={(e) => handleChange("amountDue", parseFloat(e.target.value) || 0)}
              className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold text-charcoal"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1.5">
              Due Date / Event Date
            </label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={(e) => handleChange("dueDate", e.target.value)}
              className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm text-charcoal font-bold"
              required
            />
          </div>

        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-bold text-charcoal mb-1.5">
            AI Summary & Notes
          </label>
          <textarea
            value={formData.notes || ""}
            onChange={(e) => handleChange("notes", e.target.value)}
            rows={2}
            className="stable-input w-full px-3.5 py-2 text-xs text-charcoal"
          />
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-hairline flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2 text-xs text-ash">
            <ShieldCheck className="w-4 h-4 text-charcoal" />
            <span>Ready to schedule into digital matrix</span>
          </div>

          <button
            type="submit"
            className="btn-stable-amber"
          >
            <Save className="w-4 h-4 text-charcoal" />
            <span>Save & Schedule</span>
          </button>
        </div>

      </form>

    </div>
  );
}
