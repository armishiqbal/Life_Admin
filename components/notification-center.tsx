"use client";

import { useState } from "react";
import { 
  Bell, 
  X, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  Calendar,
  Sparkles,
  Volume2
} from "lucide-react";
import { Obligation } from "@/lib/types";
import { formatCurrency, formatRelativeDate } from "@/lib/utils";
import { playNotificationChime } from "@/lib/audio";

interface NotificationCenterProps {
  obligations: Obligation[];
}

export default function NotificationCenter({ obligations }: NotificationCenterProps) {
  const [isOpen, setIsOpen] = useState(false);

  const urgentList = obligations.filter(
    (o) => o.status !== "PAID"
  );

  const count = urgentList.length;

  const handleOpenRadar = () => {
    setIsOpen(false);
    playNotificationChime();
    window.dispatchEvent(new Event("trigger-daily-reminder-popup"));
  };

  return (
    <div className="relative">
      
      {/* Bell Button */}
      <button
        onClick={() => {
          if (!isOpen && count > 0) {
            playNotificationChime();
          }
          setIsOpen(!isOpen);
        }}
        className="relative p-2.5 rounded-full bg-pure-paper border border-hairline hover:border-charcoal text-charcoal transition-all"
        title="Proactive Notifications & 10-Day Radar"
      >
        <Bell className="w-4 h-4" />
        {count > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-pulse border border-charcoal text-charcoal font-bold text-[10px] flex items-center justify-center">
            {count}
          </span>
        )}
      </button>

      {/* Drawer */}
      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40 bg-charcoal/20 backdrop-blur-2xs" 
            onClick={() => setIsOpen(false)} 
          />

          <div className="absolute right-0 top-12 z-50 w-80 sm:w-96 rounded-[4px] bg-pure-paper border-2 border-charcoal text-charcoal shadow-2xl overflow-hidden animate-fade-in">
            
            {/* Header */}
            <div className="p-4 bg-warm-canvas border-b border-hairline flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-lime-signal border border-charcoal animate-pulse" />
                <h3 className="font-bold text-sm text-charcoal">Proactive 10-Day Radar</h3>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-full text-ash hover:text-charcoal transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Notification List */}
            <div className="max-h-96 overflow-y-auto p-3 space-y-2.5">
              {urgentList.length === 0 ? (
                <div className="py-8 text-center text-ash space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-lime-600 mx-auto" />
                  <p className="text-xs font-bold text-charcoal">All settled! Zero pending deadlines.</p>
                </div>
              ) : (
                urgentList.map((item) => {
                  const relative = formatRelativeDate(item.dueDate);
                  const isTicket = item.category === "EVENT_TICKET" || item.amountDue <= 0;

                  return (
                    <div
                      key={item.id}
                      className="p-3 rounded-[4px] bg-warm-canvas border border-hairline hover:border-charcoal transition-all space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-xs text-charcoal truncate">
                          {item.title}
                        </span>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-pure-paper text-charcoal border border-hairline shrink-0">
                          {relative.label}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-ash font-bold">
                          {isTicket ? "Event Reminder" : formatCurrency(item.amountDue, item.currency)}
                        </span>
                        <span className="text-ash text-[11px]">
                          Due: {item.dueDate.replace("T", " ")}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="p-3 bg-warm-canvas border-t border-hairline flex items-center justify-between gap-2">
              <button
                onClick={handleOpenRadar}
                className="btn-stable-amber text-xs w-full py-2"
              >
                <Volume2 className="w-3.5 h-3.5 text-charcoal" />
                <span>Launch Daily 10-Day Alert Modal</span>
              </button>
            </div>

          </div>
        </>
      )}

    </div>
  );
}
