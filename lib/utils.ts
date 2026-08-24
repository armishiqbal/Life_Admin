import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: string = "PKR"): string {
  if (amount <= 0) return "Free / No Payment";
  if (currency === "PKR") {
    return `Rs. ${amount.toLocaleString("en-PK")}`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
  }).format(amount);
}

export function formatRelativeDate(dateString: string): { label: string; urgency: 'critical' | 'warning' | 'normal' | 'past' } {
  try {
    if (!dateString) return { label: "No Date", urgency: 'normal' };

    const targetDate = new Date(dateString);
    const now = new Date();

    // Check if valid date
    if (isNaN(targetDate.getTime())) {
      return { label: dateString, urgency: 'normal' };
    }

    const diffMs = targetDate.getTime() - now.getTime();
    const diffHours = Math.round(diffMs / (1000 * 60 * 60));
    const diffMins = Math.round(diffMs / (1000 * 60));

    const isSameDay = 
      targetDate.getFullYear() === now.getFullYear() &&
      targetDate.getMonth() === now.getMonth() &&
      targetDate.getDate() === now.getDate();

    // Time formatting helper (e.g. 9:00 PM)
    const hasSpecificTime = dateString.includes("T") || dateString.includes(":");
    const timeStr = hasSpecificTime
      ? targetDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : "";

    // 1. Same Day (TODAY)
    if (isSameDay) {
      if (hasSpecificTime) {
        if (diffMins < -30) {
          return { label: `Started at ${timeStr} (Today)`, urgency: 'critical' };
        }
        if (diffMins >= -30 && diffMins <= 15) {
          return { label: `Happening Now (${timeStr})`, urgency: 'critical' };
        }
        if (diffHours > 0) {
          return { label: `Due in ${diffHours}h (Today at ${timeStr})`, urgency: 'critical' };
        }
        if (diffMins > 0) {
          return { label: `Due in ${diffMins} mins (Today at ${timeStr})`, urgency: 'critical' };
        }
      }
      return { label: `Due Today${timeStr ? ` at ${timeStr}` : ''}`, urgency: 'critical' };
    }

    // 2. Multi-day comparison
    const targetDay = new Date(targetDate);
    const currentDay = new Date(now);
    targetDay.setHours(0, 0, 0, 0);
    currentDay.setHours(0, 0, 0, 0);

    const diffDays = Math.round((targetDay.getTime() - currentDay.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { label: `Overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) > 1 ? 's' : ''}`, urgency: 'critical' };
    }
    if (diffDays === 1) {
      return { label: `Due Tomorrow${timeStr ? ` at ${timeStr}` : ''}`, urgency: 'critical' };
    }
    if (diffDays <= 3) {
      return { label: `Due in ${diffDays} days`, urgency: 'critical' };
    }
    if (diffDays <= 10) {
      return { label: `Due in ${diffDays} days`, urgency: 'warning' };
    }
    if (diffDays <= 30) {
      return { label: `Due in ${diffDays} days`, urgency: 'normal' };
    }
    const months = Math.floor(diffDays / 30);
    return { label: `Due in ~${months} month${months > 1 ? 's' : ''}`, urgency: 'normal' };
  } catch {
    return { label: dateString, urgency: 'normal' };
  }
}

export function getCategoryBadge(category: string) {
  switch (category) {
    case 'EVENT_TICKET':
      return { label: 'Event Ticket / Pass', color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20', icon: 'Ticket' };
    case 'UTILITY_BILL':
      return { label: 'Utility Bill', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20', icon: 'Zap' };
    case 'VEHICLE_TAX':
      return { label: 'Vehicle Tax', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20', icon: 'Car' };
    case 'INSURANCE_RENEWAL':
      return { label: 'Insurance', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', icon: 'ShieldCheck' };
    case 'ID_DOCUMENT':
      return { label: 'ID / Passport', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20', icon: 'FileText' };
    case 'SUBSCRIPTION':
      return { label: 'Subscription', color: 'bg-rose-500/10 text-rose-400 border-rose-500/20', icon: 'CreditCard' };
    default:
      return { label: 'Obligation', color: 'bg-slate-500/10 text-slate-400 border-slate-500/20', icon: 'Clock' };
  }
}
