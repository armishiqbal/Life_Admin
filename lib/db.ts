import { Obligation, ReceiptProof, IngestedDocument, UserProfile } from './types';
import { INITIAL_OBLIGATIONS, INITIAL_RECEIPTS } from './sample-data';

const OBLIGATIONS_STORAGE_KEY = 'life_admin_obligations';
const RECEIPTS_STORAGE_KEY = 'life_admin_receipts';
const PROFILE_STORAGE_KEY = 'life_admin_user_profile';

export const INITIAL_USER_PROFILE: UserProfile = {
  fullName: "Muhammad Usman",
  email: "usman.executive@lifeadmin.app",
  phone: "+92 300 1234567",
  cnic: "35202-1234567-1",
  cnicExpiry: "2027-02-15",
  passportNumber: "PA-9821450",
  passportExpiry: "2029-11-20",
  drivingLicenseNumber: "DL-LHR-89104",
  vehicleRegistration: "LEB-19-4821",
  vehicleEngineCc: "1798cc",
  electricityConsumerNumber: "08 11234 5678901 U",
  gasConsumerNumber: "4920194812",
  internetConsumerNumber: "NT-492019",
  emailAlertsEnabled: true,
  alertWindowDays: 10,
  securityPin: "1234",
  address: "House 42, Block C, Phase 5, DHA",
  city: "Lahore, Pakistan",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-08-24T12:00:00.000Z",
};

// Helper to sanitize obligations
function sanitizeObligations(items: Obligation[]): Obligation[] {
  const todayStr = new Date().toISOString().split("T")[0];

  return items.map(item => {
    const titleLower = item.title.toLowerCase();
    const isTicketOrReminder = 
      item.category === 'EVENT_TICKET' || 
      titleLower.includes('ticket') || 
      titleLower.includes('flight') || 
      titleLower.includes('pass') || 
      titleLower.includes('booking') || 
      titleLower.includes('appointment') ||
      titleLower.includes('cinema');

    const isUrgent = titleLower.includes('urgent') || titleLower.includes('today') || titleLower.includes('9pm') || titleLower.includes('9.0');

    if (isTicketOrReminder) {
      return {
        ...item,
        category: 'EVENT_TICKET',
        amountDue: 0,
        dueDate: isUrgent ? `${todayStr}T21:00` : item.dueDate,
        status: item.status === 'PAID' ? 'PAID' : 'PENDING',
        approvalToken: undefined,
      };
    }
    return item;
  });
}

// Safe localStorage accessor for Client & Server
export class StoreManager {
  static getObligations(): Obligation[] {
    if (typeof window === 'undefined') return INITIAL_OBLIGATIONS;
    try {
      const stored = localStorage.getItem(OBLIGATIONS_STORAGE_KEY);
      if (!stored) {
        localStorage.setItem(OBLIGATIONS_STORAGE_KEY, JSON.stringify(INITIAL_OBLIGATIONS));
        return INITIAL_OBLIGATIONS;
      }
      const parsed = JSON.parse(stored);
      const sanitized = sanitizeObligations(parsed);
      return sanitized;
    } catch {
      return INITIAL_OBLIGATIONS;
    }
  }

  static saveObligations(obligations: Obligation[]) {
    if (typeof window !== 'undefined') {
      const sanitized = sanitizeObligations(obligations);
      localStorage.setItem(OBLIGATIONS_STORAGE_KEY, JSON.stringify(sanitized));
      window.dispatchEvent(new Event('life-admin-data-updated'));
    }
  }

  static addObligation(newObligation: Obligation) {
    const list = this.getObligations();
    const todayStr = new Date().toISOString().split("T")[0];
    const isTicket = 
      newObligation.category === 'EVENT_TICKET' || 
      newObligation.title.toLowerCase().includes('ticket') || 
      newObligation.title.toLowerCase().includes('flight') ||
      newObligation.title.toLowerCase().includes('booking') ||
      newObligation.title.toLowerCase().includes('appointment');

    const isUrgent = newObligation.title.toLowerCase().includes('urgent') || newObligation.title.toLowerCase().includes('today');

    const sanitizedItem: Obligation = isTicket ? {
      ...newObligation,
      category: 'EVENT_TICKET',
      amountDue: 0,
      dueDate: isUrgent ? `${todayStr}T21:00` : (newObligation.dueDate || `${todayStr}T21:00`),
      status: 'PENDING',
      approvalToken: undefined,
      notes: newObligation.notes || 'Event / Ticket reminder scheduled on your life admin calendar.',
    } : newObligation;

    const updated = [sanitizedItem, ...list];
    this.saveObligations(updated);
    return sanitizedItem;
  }

  static updateObligation(id: string, updates: Partial<Obligation>) {
    const list = this.getObligations();
    const updated = list.map(item => item.id === id ? { ...item, ...updates, updatedAt: new Date().toISOString() } : item);
    this.saveObligations(updated);
  }

  static deleteObligation(id: string) {
    const list = this.getObligations();
    const updated = list.filter(item => item.id !== id);
    this.saveObligations(updated);
  }

  static getReceipts(): ReceiptProof[] {
    if (typeof window === 'undefined') return INITIAL_RECEIPTS;
    try {
      const stored = localStorage.getItem(RECEIPTS_STORAGE_KEY);
      if (!stored) {
        localStorage.setItem(RECEIPTS_STORAGE_KEY, JSON.stringify(INITIAL_RECEIPTS));
        return INITIAL_RECEIPTS;
      }
      return JSON.parse(stored);
    } catch {
      return INITIAL_RECEIPTS;
    }
  }

  static addReceipt(receipt: ReceiptProof) {
    if (typeof window !== 'undefined') {
      const list = this.getReceipts();
      const updated = [receipt, ...list];
      localStorage.setItem(RECEIPTS_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event('life-admin-data-updated'));
    }
  }

  static getUserProfile(): UserProfile {
    if (typeof window === 'undefined') return INITIAL_USER_PROFILE;
    try {
      const stored = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (!stored) {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(INITIAL_USER_PROFILE));
        return INITIAL_USER_PROFILE;
      }
      return JSON.parse(stored);
    } catch {
      return INITIAL_USER_PROFILE;
    }
  }

  static saveUserProfile(profile: UserProfile) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({ ...profile, updatedAt: new Date().toISOString() }));
      window.dispatchEvent(new Event('life-admin-profile-updated'));
    }
  }

  static resetToDefault() {
    if (typeof window !== 'undefined') {
      localStorage.setItem(OBLIGATIONS_STORAGE_KEY, JSON.stringify(INITIAL_OBLIGATIONS));
      localStorage.setItem(RECEIPTS_STORAGE_KEY, JSON.stringify(INITIAL_RECEIPTS));
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(INITIAL_USER_PROFILE));
      window.dispatchEvent(new Event('life-admin-data-updated'));
      window.dispatchEvent(new Event('life-admin-profile-updated'));
    }
  }
}
