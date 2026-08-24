"use client";

import { useState, useEffect } from "react";
import { 
  Archive, 
  Search, 
  FileCheck2, 
  Send, 
  Loader2, 
  Bot, 
  User, 
  Download
} from "lucide-react";
import { ReceiptProof, Obligation } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { StoreManager } from "@/lib/db";
import { INITIAL_RECEIPTS, INITIAL_OBLIGATIONS } from "@/lib/sample-data";
import ReceiptModal from "@/components/receipt-modal";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export default function VaultPage() {
  const [receipts, setReceipts] = useState<ReceiptProof[]>(INITIAL_RECEIPTS);
  const [obligations, setObligations] = useState<Obligation[]>(INITIAL_OBLIGATIONS);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeReceipt, setActiveReceipt] = useState<ReceiptProof | null>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "Hello! I am your **Life Admin Vault Assistant**. You can ask me anything about your past receipts, upcoming obligations, or insurance policy details. For example: *'How much did I pay for electricity last month?'* or *'When does my car insurance expire?'*",
    },
  ]);
  const [userQuery, setUserQuery] = useState("");
  const [isAsking, setIsAsking] = useState(false);

  useEffect(() => {
    setReceipts(StoreManager.getReceipts());
    setObligations(StoreManager.getObligations());
  }, []);

  const filteredReceipts = receipts.filter((r) => {
    const q = searchTerm.toLowerCase();
    return (
      r.obligationTitle.toLowerCase().includes(q) ||
      r.provider.toLowerCase().includes(q) ||
      r.consumerNumber.toLowerCase().includes(q) ||
      r.transactionReference.toLowerCase().includes(q)
    );
  });

  const handleAskAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuery.trim() || isAsking) return;

    const queryText = userQuery.trim();
    setUserQuery("");
    
    const newMessages: ChatMessage[] = [...chatMessages, { role: "user", content: queryText }];
    setChatMessages(newMessages);
    setIsAsking(true);

    try {
      const response = await fetch("/api/chat-vault", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: queryText,
          contextData: {
            receipts: StoreManager.getReceipts(),
            obligations: StoreManager.getObligations(),
          },
        }),
      });

      const data = await response.json();
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer || "I checked your vault records." },
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I couldn't reach the vault service right now." },
      ]);
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-charcoal tracking-tight flex items-center gap-2.5">
          <Archive className="w-7 h-7 text-amber-pulse" />
          <span>Proof-of-Done Receipt Vault</span>
        </h1>
        <p className="text-xs text-ash mt-1 font-mono font-bold">
          Cryptographically Verified SHA-256 Settlement Archive
        </p>
      </div>

      {/* RAG Chat Assistant Box */}
      <div className="stable-card bg-pure-paper border border-hairline overflow-hidden">
        <div className="p-4 bg-warm-canvas border-b border-hairline flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[4px] bg-amber-pulse border border-charcoal text-charcoal flex items-center justify-center font-bold">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-charcoal">Chat-With-Your-Vault (RAG Assistant)</h3>
              <p className="text-[10px] text-ash font-mono">Natural language querying over life records</p>
            </div>
          </div>
          <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-pure-paper text-charcoal border border-hairline">
            AI Indexed
          </span>
        </div>

        {/* Message Thread */}
        <div className="p-5 space-y-3.5 max-h-72 overflow-y-auto bg-pure-paper">
          {chatMessages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 text-xs leading-relaxed ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="w-7 h-7 rounded-[4px] bg-warm-canvas text-charcoal flex items-center justify-center shrink-0 mt-0.5 border border-hairline">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`p-3.5 rounded-[4px] max-w-xl ${
                  msg.role === "user"
                    ? "bg-ink-stone text-white font-bold"
                    : "bg-warm-canvas border border-hairline text-charcoal font-normal"
                }`}
              >
                <div dangerouslySetInnerHTML={{ __html: msg.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
              </div>

              {msg.role === "user" && (
                <div className="w-7 h-7 rounded-[4px] bg-pure-paper text-charcoal flex items-center justify-center shrink-0 mt-0.5 border border-hairline">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isAsking && (
            <div className="flex items-center gap-2 text-xs text-ash font-mono">
              <Loader2 className="w-4 h-4 animate-spin text-charcoal" />
              <span>Querying encrypted vault records...</span>
            </div>
          )}
        </div>

        {/* Chat Input */}
        <form onSubmit={handleAskAssistant} className="p-3.5 bg-warm-canvas border-t border-hairline flex items-center gap-2">
          <input
            type="text"
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
            placeholder="Ask anything: 'What was my Sui Gas bill in July?' or 'Check car insurance'..."
            className="stable-input flex-1 px-3.5 py-2 text-xs font-normal"
          />
          <button
            type="submit"
            disabled={isAsking || !userQuery.trim()}
            className="btn-stable-amber text-xs py-2 px-5 disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5 text-charcoal" />
            <span>Ask</span>
          </button>
        </form>
      </div>

      {/* Search & Vault Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-charcoal uppercase tracking-wider font-mono">
            <FileCheck2 className="w-4 h-4 text-lime-600" />
            <span>Archived Settlement Records ({filteredReceipts.length})</span>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-ash absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search provider, txn ref..."
              className="stable-input w-full pl-9 pr-3.5 py-2 text-xs font-mono"
            />
          </div>
        </div>

        {filteredReceipts.length === 0 ? (
          <div className="p-8 rounded-[4px] bg-pure-paper border border-hairline text-center text-ash">
            <p className="text-xs font-bold text-charcoal">No records found matching search query.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredReceipts.map((rcpt) => (
              <div
                key={rcpt.id}
                className="stable-card-interactive p-5 bg-pure-paper border border-hairline space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-base text-charcoal">{rcpt.obligationTitle}</h4>
                    <p className="text-xs text-ash mt-0.5">
                      {rcpt.provider} • Ref: <span className="font-mono text-charcoal font-bold">{rcpt.consumerNumber}</span>
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="text-base font-bold text-charcoal font-mono">
                      {formatCurrency(rcpt.paidAmount, rcpt.currency)}
                    </div>
                    <span className="text-[10px] text-ash block font-mono">
                      {new Date(rcpt.paidAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-[4px] bg-warm-canvas border border-hairline text-[11px] space-y-1 font-mono">
                  <div className="flex justify-between text-ash">
                    <span>Txn Ref:</span>
                    <span className="text-charcoal font-bold">{rcpt.transactionReference}</span>
                  </div>
                  <div className="flex justify-between text-ash truncate">
                    <span>SHA-256:</span>
                    <span className="text-ash truncate max-w-[200px]">{rcpt.digitalStampHash}</span>
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-lime-signal text-charcoal border border-charcoal">
                    1Link Verified
                  </span>

                  <button
                    onClick={() => setActiveReceipt(rcpt)}
                    className="btn-stable-ghost text-xs py-1 px-3"
                  >
                    <Download className="w-3 h-3" />
                    <span>View Slip</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Receipt Slip Modal */}
      {activeReceipt && (
        <ReceiptModal
          receipt={activeReceipt}
          onClose={() => setActiveReceipt(null)}
        />
      )}

    </div>
  );
}
