"use client";

import { useState } from "react";
import { 
  Send, 
  Users, 
  Mail, 
  CheckCircle2, 
  AlertTriangle, 
  Loader2, 
  Sparkles, 
  FileText, 
  ShieldCheck, 
  Clock, 
  Plus, 
  Trash2,
  Eye,
  Check
} from "lucide-react";
import confetti from "canvas-confetti";
import { formatCurrency } from "@/lib/utils";

interface DeliveryLog {
  recipient: string;
  status: string;
  timestamp: string;
  subject: string;
}

export default function BroadcastPage() {
  const [recipientInput, setRecipientInput] = useState(
    "finance.executive@company.com, operations.lead@enterprise.org, user.family@gmail.com"
  );
  const [subject, setSubject] = useState("🚨 10-Day Pre-Deadline Alert: LESCO Electricity & Vehicle Tax");
  const [templateType, setTemplateType] = useState<"DEADLINE_ALERT" | "BROADCAST" | "RECEIPT">("DEADLINE_ALERT");
  const [customMessage, setCustomMessage] = useState(
    "Please review your upcoming life administration liabilities before the scheduled deadlines to guarantee 100% surcharge protection and zero penalty fees."
  );

  // Custom bill fields for template preview
  const [billTitle, setBillTitle] = useState("LESCO Electricity Bill & Excise Tax");
  const [billProvider, setBillProvider] = useState("LESCO / Excise Taxation Punjab");
  const [billAmount, setBillAmount] = useState(8450);
  const [billDueDate, setBillDueDate] = useState("2026-08-28");
  const [billRef, setBillRef] = useState("08 11234 5678901 U");

  const [isSending, setIsSending] = useState(false);
  const [deliveryLogs, setDeliveryLogs] = useState<DeliveryLog[]>([
    {
      recipient: "accounts@company.com",
      status: "DELIVERED_VIA_ELASTIC_EMAIL",
      timestamp: "2026-08-24 18:25",
      subject: "10-Day Pre-Deadline Alert: LESCO Electricity",
    },
    {
      recipient: "tax.filing@corporate.net",
      status: "DELIVERED_VIA_ELASTIC_EMAIL",
      timestamp: "2026-08-24 17:10",
      subject: "Excise Token Tax Notice: LEB-19-4821",
    }
  ]);
  const [statusMessage, setStatusMessage] = useState("");

  const getRecipientList = (): string[] => {
    return recipientInput
      .split(/[\n,]+/)
      .map((e) => e.trim())
      .filter((e) => e.includes("@"));
  };

  const recipientCount = getRecipientList().length;

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    const recipients = getRecipientList();

    if (recipients.length === 0) {
      alert("Please enter at least one valid recipient email address.");
      return;
    }

    setIsSending(true);
    setStatusMessage("");

    try {
      const response = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "BULK_DISPATCH",
          recipients: recipients,
          subject: subject,
          customMessage: customMessage,
          templateType: templateType,
          obligation: {
            title: billTitle,
            provider: billProvider,
            consumerNumber: billRef,
            amountDue: billAmount,
            currency: "PKR",
            dueDate: billDueDate,
            notes: customMessage,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Broadcast dispatch failed");

      // Update delivery logs
      const newLogs: DeliveryLog[] = recipients.map((r) => ({
        recipient: r,
        status: "DELIVERED_VIA_ELASTIC_EMAIL",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        subject: subject,
      }));

      setDeliveryLogs((prev) => [...newLogs, ...prev]);
      setStatusMessage(`✅ Dispatched successfully to ${recipients.length} customer recipient${recipients.length > 1 ? "s" : ""} via Elastic Email!`);

      confetti({
        particleCount: 60,
        spread: 50,
        origin: { y: 0.6 },
        colors: ["#f9a916", "#a0f32f", "#27262b"],
      });
    } catch (err: any) {
      setStatusMessage(`⚠️ Error: ${err.message || "Failed to send broadcast"}`);
    } finally {
      setIsSending(false);
    }
  };

  const addPresetRecipient = (email: string) => {
    const list = getRecipientList();
    if (!list.includes(email)) {
      setRecipientInput((prev) => (prev.trim() ? `${prev}, ${email}` : email));
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-charcoal tracking-tight flex items-center gap-2.5">
          <Users className="w-7 h-7 text-amber-pulse" />
          <span>Multi-Customer Email Dispatcher & Broadcast</span>
        </h1>
        <p className="text-xs text-ash mt-1 font-mono font-bold">
          Powered by Elastic Email API Engine (Key: 495C83E89B...201D)
        </p>
      </div>

      {statusMessage && (
        <div className="p-4 rounded-[4px] bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Email Composer Form */}
        <div className="lg:col-span-7 space-y-6">
          
          <form onSubmit={handleSendBroadcast} className="stable-card p-6 bg-pure-paper border border-hairline space-y-5">
            
            <div className="flex items-center justify-between pb-3 border-b border-hairline">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-lime-signal border border-charcoal" />
                <h3 className="text-base font-bold text-charcoal">Compose Multi-Recipient Email</h3>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-warm-canvas text-charcoal border border-hairline">
                {recipientCount} Recipient{recipientCount !== 1 ? "s" : ""}
              </span>
            </div>

            {/* Template Selector Pills */}
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Select Dispatch Template
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setTemplateType("DEADLINE_ALERT");
                    setSubject("🚨 10-Day Pre-Deadline Notice: LESCO Electricity & Token Tax");
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                    templateType === "DEADLINE_ALERT"
                      ? "bg-ink-stone text-white border border-charcoal"
                      : "bg-warm-canvas text-charcoal border border-hairline"
                  }`}
                >
                  10-Day Deadline Alert
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTemplateType("BROADCAST");
                    setSubject("📢 Important LifeAdmin Announcement: Monthly Overview");
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                    templateType === "BROADCAST"
                      ? "bg-ink-stone text-white border border-charcoal"
                      : "bg-warm-canvas text-charcoal border border-hairline"
                  }`}
                >
                  General Broadcast
                </button>
              </div>
            </div>

            {/* Recipients Input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-charcoal">
                  Customer Email Recipients (comma or line separated)
                </label>
                <span className="text-[11px] text-ash font-mono">
                  {recipientCount} valid email{recipientCount !== 1 ? "s" : ""}
                </span>
              </div>
              <textarea
                rows={3}
                value={recipientInput}
                onChange={(e) => setRecipientInput(e.target.value)}
                placeholder="customer1@gmail.com, customer2@company.org..."
                className="stable-input w-full p-3 text-xs sm:text-sm font-mono text-charcoal font-bold"
                required
              />

              {/* Quick Preset Badges */}
              <div className="flex items-center gap-1.5 mt-2 flex-wrap text-[11px]">
                <span className="text-ash font-bold">Add Demo Recipient:</span>
                <button
                  type="button"
                  onClick={() => addPresetRecipient("client.finance@gmail.com")}
                  className="px-2 py-0.5 rounded-full bg-warm-canvas text-charcoal border border-hairline hover:border-charcoal font-mono"
                >
                  + client.finance@gmail.com
                </button>
                <button
                  type="button"
                  onClick={() => addPresetRecipient("operations@startup.io")}
                  className="px-2 py-0.5 rounded-full bg-warm-canvas text-charcoal border border-hairline hover:border-charcoal font-mono"
                >
                  + operations@startup.io
                </button>
              </div>
            </div>

            {/* Subject Line */}
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Email Subject Line
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-bold text-charcoal"
                required
              />
            </div>

            {/* Dynamic Template Fields */}
            {templateType === "DEADLINE_ALERT" && (
              <div className="p-4 rounded-[4px] bg-warm-canvas border border-hairline space-y-3">
                <div className="text-xs font-bold text-charcoal uppercase tracking-wider">
                  Linked Obligation Breakdown
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-ash mb-1">Obligation Title</label>
                    <input
                      type="text"
                      value={billTitle}
                      onChange={(e) => setBillTitle(e.target.value)}
                      className="stable-input w-full px-2.5 py-1.5 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-ash mb-1">Provider</label>
                    <input
                      type="text"
                      value={billProvider}
                      onChange={(e) => setBillProvider(e.target.value)}
                      className="stable-input w-full px-2.5 py-1.5 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-ash mb-1">Amount Due (PKR)</label>
                    <input
                      type="number"
                      value={billAmount}
                      onChange={(e) => setBillAmount(parseFloat(e.target.value) || 0)}
                      className="stable-input w-full px-2.5 py-1.5 text-xs font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-ash mb-1">Due Date</label>
                    <input
                      type="date"
                      value={billDueDate}
                      onChange={(e) => setBillDueDate(e.target.value)}
                      className="stable-input w-full px-2.5 py-1.5 text-xs font-bold"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Message Body */}
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Message Body / Custom Insight
              </label>
              <textarea
                rows={3}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                className="stable-input w-full p-3 text-xs text-charcoal font-normal"
                required
              />
            </div>

            {/* Action Bar */}
            <div className="pt-3 border-t border-hairline flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-1.5 text-xs text-ash">
                <ShieldCheck className="w-4 h-4 text-lime-600" />
                <span>Elastic Email Live API</span>
              </div>

              <button
                type="submit"
                disabled={isSending || recipientCount === 0}
                className="btn-stable-amber text-xs py-2.5 px-6"
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-charcoal" />
                    <span>Dispatching Broadcast...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 text-charcoal" />
                    <span>Dispatch to {recipientCount} Recipient{recipientCount !== 1 ? "s" : ""}</span>
                  </>
                )}
              </button>
            </div>

          </form>

        </div>

        {/* Right Column: Live Email Preview Box */}
        <div className="lg:col-span-5 space-y-4">
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-charcoal uppercase tracking-wider font-mono">
              <Eye className="w-4 h-4 text-amber-pulse" />
              <span>Live Customer Inbox Preview</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-lime-signal text-charcoal border border-charcoal">
              RESPONSIVE HTML
            </span>
          </div>

          {/* Email Canvas Preview in Stable Audio aesthetic */}
          <div className="stable-card bg-pure-paper border-2 border-charcoal overflow-hidden shadow-sm">
            
            {/* Subject preview bar */}
            <div className="p-3 bg-warm-canvas border-b border-hairline text-xs font-mono">
              <span className="text-ash font-bold">Subject: </span>
              <span className="text-charcoal font-bold">{subject}</span>
            </div>

            {/* Rendered Email */}
            <div className="p-5 space-y-4 bg-warm-canvas/40">
              <div className="rounded-[4px] bg-pure-paper border border-hairline overflow-hidden">
                
                <div className="panel-lavender p-4 text-center border-b border-charcoal">
                  <div className="inline-block px-2.5 py-0.5 rounded-full bg-pure-paper text-[9px] font-bold text-charcoal border border-charcoal mb-1">
                    {templateType === "DEADLINE_ALERT" ? "🚨 10-DAY ALERT" : "📢 ANNOUNCEMENT"}
                  </div>
                  <h3 className="text-base font-bold text-charcoal">{subject}</h3>
                </div>

                <div className="p-4 space-y-3 text-xs">
                  {templateType === "DEADLINE_ALERT" && (
                    <div className="p-3 rounded-[4px] bg-warm-canvas border border-hairline text-center">
                      <span className="text-[10px] text-ash font-bold">TOTAL AMOUNT DUE</span>
                      <div className="text-2xl font-bold text-charcoal font-mono">
                        {formatCurrency(billAmount, "PKR")}
                      </div>
                      <span className="text-[11px] font-bold text-charcoal font-mono">Deadline: {billDueDate}</span>
                    </div>
                  )}

                  <p className="text-ink-stone text-xs leading-relaxed">
                    {customMessage}
                  </p>

                  <div className="text-center pt-2">
                    <span className="btn-stable-amber text-[11px] py-1.5 px-4 cursor-default">
                      Authorize Settlement on Console →
                    </span>
                  </div>
                </div>

                <div className="p-2.5 text-center text-[9px] text-ash bg-warm-canvas border-t border-hairline font-mono">
                  LifeAdmin Autopilot • Dispatched autonomously via Elastic Email Engine
                </div>

              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Delivery Logs & Audit Trail */}
      <div className="stable-card p-6 bg-pure-paper border border-hairline space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-hairline">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-charcoal" />
            <h3 className="text-sm font-bold text-charcoal">Recent Broadcast Delivery Audit Trail</h3>
          </div>
          <span className="text-xs font-mono font-bold text-ash">
            {deliveryLogs.length} total logged
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-hairline text-ash">
                <th className="py-2">Recipient</th>
                <th className="py-2">Subject</th>
                <th className="py-2">Status</th>
                <th className="py-2 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-charcoal">
              {deliveryLogs.map((log, i) => (
                <tr key={i} className="hover:bg-warm-canvas/60">
                  <td className="py-2.5 font-bold">{log.recipient}</td>
                  <td className="py-2.5 text-ash truncate max-w-xs">{log.subject}</td>
                  <td className="py-2.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-lime-signal text-[9px] font-bold text-charcoal border border-charcoal">
                      <Check className="w-2.5 h-2.5" />
                      <span>Delivered</span>
                    </span>
                  </td>
                  <td className="py-2.5 text-right text-ash">{log.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
