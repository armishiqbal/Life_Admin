"use client";

import { useState } from "react";
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Download, 
  Ticket
} from "lucide-react";
import { Obligation, ReceiptProof } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { downloadIcsFile } from "@/lib/calendar-export";
import ApprovalCard from "./approval-card";

interface CalendarViewProps {
  obligations: Obligation[];
  onRefresh: () => void;
  onOpenReceipt: (receipt: ReceiptProof) => void;
}

export default function CalendarView({ obligations, onRefresh, onOpenReceipt }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 7, 1)); // August 2026
  const [selectedObligation, setSelectedObligation] = useState<Obligation | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const setToday = () => setCurrentDate(new Date());

  const getObligationsForDay = (day: number) => {
    const formattedDay = day < 10 ? `0${day}` : `${day}`;
    const formattedMonth = month + 1 < 10 ? `0${month + 1}` : `${month + 1}`;
    const targetDateStr = `${year}-${formattedMonth}-${formattedDay}`;
    return obligations.filter(o => o.dueDate.startsWith(targetDateStr));
  };

  const calendarCells = [];
  for (let i = 0; i < firstDayOfMonth; i++) calendarCells.push(null);
  for (let day = 1; day <= daysInMonth; day++) calendarCells.push(day);

  return (
    <div className="space-y-2.5 max-w-4xl mx-auto">
      
      {/* Sleek Compact Header */}
      <div className="stable-card p-2.5 bg-pure-paper border border-hairline flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-[4px] bg-amber-pulse text-charcoal border border-charcoal flex items-center justify-center">
            <CalendarIcon className="w-3.5 h-3.5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-charcoal tracking-tight leading-none">
              {monthNames[month]} {year}
            </h2>
            <p className="text-[9px] text-ash font-mono font-bold">
              Obligation Matrix
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={setToday}
            className="btn-stable-ghost text-[10px] py-0.5 px-2.5"
          >
            Today
          </button>

          <div className="flex items-center gap-0.5 bg-warm-canvas p-0.5 rounded-full border border-hairline">
            <button
              onClick={prevMonth}
              className="p-1 rounded-full text-charcoal hover:bg-pure-paper transition-colors"
              title="Previous Month"
            >
              <ChevronLeft className="w-3 h-3" />
            </button>
            <button
              onClick={nextMonth}
              className="p-1 rounded-full text-charcoal hover:bg-pure-paper transition-colors"
              title="Next Month"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <button
            onClick={() => downloadIcsFile(obligations)}
            className="btn-stable-amber text-[10px] py-0.5 px-3"
            title="Export all deadlines to Calendar (.ics)"
          >
            <Download className="w-2.5 h-2.5 text-charcoal" />
            <span>Export .ics</span>
          </button>
        </div>
      </div>

      {/* Finely Proportioned Compact Monthly Grid */}
      <div className="stable-card bg-pure-paper border border-hairline overflow-hidden">
        
        {/* Weekday Labels */}
        <div className="grid grid-cols-7 border-b border-hairline bg-warm-canvas text-center text-[10px] font-bold text-charcoal py-1 font-mono">
          <div>Sun</div>
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 auto-rows-fr gap-px bg-hairline">
          {calendarCells.map((day, idx) => {
            if (day === null) {
              return (
                <div key={`empty-${idx}`} className="bg-warm-canvas/60 min-h-[42px] sm:min-h-[48px] p-1" />
              );
            }

            const dayObligations = getObligationsForDay(day);
            const isToday = day === 24 && month === 7 && year === 2026;

            return (
              <div
                key={`day-${day}`}
                className={`bg-pure-paper min-h-[42px] sm:min-h-[48px] p-1 transition-colors hover:bg-warm-canvas flex flex-col justify-between ${
                  isToday ? "bg-amber-pulse/10 ring-1 ring-amber-pulse" : ""
                }`}
              >
                {/* Day Number */}
                <div className="flex items-center justify-between leading-none mb-0.5">
                  <span
                    className={`text-[10px] font-mono font-bold ${
                      isToday
                        ? "w-4 h-4 rounded-full bg-amber-pulse text-charcoal flex items-center justify-center text-[9px]"
                        : "text-charcoal"
                    }`}
                  >
                    {day}
                  </span>

                  {dayObligations.length > 0 && (
                    <span className="text-[8px] font-mono font-bold px-1 rounded-full bg-warm-canvas text-charcoal border border-hairline">
                      {dayObligations.length}
                    </span>
                  )}
                </div>

                {/* Event Chips (Compact single-line) */}
                <div className="space-y-0.5 overflow-hidden">
                  {dayObligations.slice(0, 1).map((item) => {
                    const isPaid = item.status === 'PAID';
                    const isUrgent = item.status === 'ACTION_PREPARED' && item.amountDue > 0;
                    const isTicket = item.category === 'EVENT_TICKET' || item.amountDue <= 0;

                    return (
                      <button
                        key={item.id}
                        onClick={() => setSelectedObligation(item)}
                        className={`w-full text-left px-1 py-0.5 rounded-[2px] text-[8.5px] truncate block font-bold transition-all ${
                          isPaid
                            ? "bg-lime-signal/20 text-charcoal border border-lime-600"
                            : isUrgent
                            ? "bg-amber-pulse text-charcoal border border-charcoal"
                            : isTicket
                            ? "bg-mustard-field/30 text-charcoal border border-hairline"
                            : "bg-warm-canvas text-charcoal border border-hairline"
                        }`}
                        title={`${item.title} - ${isTicket ? 'Event Reminder' : formatCurrency(item.amountDue, item.currency)}`}
                      >
                        <span className="truncate">{item.title}</span>
                      </button>
                    );
                  })}
                  {dayObligations.length > 1 && (
                    <div className="text-[8px] font-bold text-ash pl-0.5">
                      +{dayObligations.length - 1} more
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Modal */}
      {selectedObligation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-[4px] bg-pure-paper border-2 border-charcoal p-5 text-charcoal space-y-3.5 shadow-2xl">
            
            <div className="flex items-center justify-between pb-2.5 border-b border-hairline">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-[4px] bg-amber-pulse text-charcoal border border-charcoal flex items-center justify-center font-bold">
                  {selectedObligation.category === 'EVENT_TICKET' ? <Ticket className="w-4 h-4" /> : <CalendarIcon className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-charcoal">{selectedObligation.title}</h3>
                  <p className="text-[11px] text-ash font-mono font-bold">
                    {selectedObligation.category === 'EVENT_TICKET' ? 'Event / Ticket Reminder' : 'Scheduled Event'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedObligation(null)}
                className="btn-stable-ghost text-xs py-0.5 px-2.5"
              >
                Close
              </button>
            </div>

            <ApprovalCard
              obligation={selectedObligation}
              onProcessed={() => {
                onRefresh();
                setSelectedObligation(null);
              }}
              onOpenReceipt={onOpenReceipt}
            />

          </div>
        </div>
      )}

    </div>
  );
}
