"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  User, 
  Mail, 
  FileText, 
  Car, 
  Zap, 
  Lock, 
  Save, 
  CheckCircle2, 
  Send, 
  Loader2, 
  ShieldCheck, 
  RotateCcw,
  Users
} from "lucide-react";
import confetti from "canvas-confetti";
import { UserProfile } from "@/lib/types";
import { StoreManager, INITIAL_USER_PROFILE } from "@/lib/db";

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);
  const [isSaved, setIsSaved] = useState(false);
  const [isSendingTestEmail, setIsSendingTestEmail] = useState(false);
  const [emailStatusMessage, setEmailStatusMessage] = useState("");

  useEffect(() => {
    setProfile(StoreManager.getUserProfile());

    const handleUpdate = () => {
      setProfile(StoreManager.getUserProfile());
    };

    window.addEventListener("life-admin-profile-updated", handleUpdate);
    return () => window.removeEventListener("life-admin-profile-updated", handleUpdate);
  }, []);

  const handleChange = (field: keyof UserProfile, value: any) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    StoreManager.saveUserProfile(profile);
    setIsSaved(true);

    confetti({
      particleCount: 50,
      spread: 40,
      origin: { y: 0.6 },
      colors: ["#f9a916", "#a0f32f", "#27262b"],
    });

    setTimeout(() => setIsSaved(false), 3500);
  };

  const handleSendTestEmail = async () => {
    if (!profile.email) {
      alert("Please enter a valid email address first.");
      return;
    }

    setIsSendingTestEmail(true);
    setEmailStatusMessage("");

    try {
      const response = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toEmail: profile.email,
          obligation: {
            title: "LESCO Electricity Bill (Sample 10-Day Alert)",
            provider: "LESCO (Lahore Electric Supply Company)",
            consumerNumber: profile.electricityConsumerNumber || "08 11234 5678901 U",
            amountDue: 8450.0,
            currency: "PKR",
            dueDate: "2026-08-28",
            notes: "Automated test email verifying your proactive 10-day deadline notification channel.",
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Email dispatch failed");

      setEmailStatusMessage(`✅ 10-Day Alert Email successfully dispatched to ${profile.email}!`);
      confetti({
        particleCount: 40,
        spread: 35,
        origin: { y: 0.7 },
        colors: ["#f9a916", "#a0f32f", "#27262b"],
      });
    } catch (err: any) {
      setEmailStatusMessage(`⚠️ Error: ${err.message || "Failed to send email"}`);
    } finally {
      setIsSendingTestEmail(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-charcoal tracking-tight flex items-center gap-2.5">
            <User className="w-7 h-7 text-amber-pulse" />
            <span>Executive User Profile & Life Vault</span>
          </h1>
          <p className="text-xs text-ash mt-1 font-mono font-bold">
            Manage your personal identity, linked utility reference IDs, and automated 10-day email notifications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              StoreManager.resetToDefault();
              setProfile(INITIAL_USER_PROFILE);
            }}
            className="btn-stable-ghost text-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo</span>
          </button>
        </div>
      </div>

      {isSaved && (
        <div className="p-4 rounded-[4px] bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs flex items-center gap-2 font-bold animate-fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>Profile and email notification settings successfully updated and encrypted.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Section 1: Proactive 10-Day Email Dispatcher */}
        <div className="stable-card p-8 bg-pure-paper border border-hairline space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-4 border-b border-hairline">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[4px] bg-amber-pulse text-charcoal border border-charcoal flex items-center justify-center font-bold">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-charcoal">Proactive 10-Day Email Alert Center</h3>
                <p className="text-xs text-ash">Receive automated emails with complete payment details 10 days before any deadline</p>
              </div>
            </div>

            <span className="text-[10px] font-mono font-bold px-3 py-0.5 rounded-full bg-warm-canvas text-charcoal border border-hairline">
              Auto Dispatcher Active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Primary Notification Email
              </label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => handleChange("email", e.target.value)}
                className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold text-charcoal"
                placeholder="your.email@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Pre-Deadline Alert Window
              </label>
              <select
                value={profile.alertWindowDays}
                onChange={(e) => handleChange("alertWindowDays", parseInt(e.target.value))}
                className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-bold text-charcoal"
              >
                <option value={10}>10 Days Before Due Date (Recommended)</option>
                <option value={7}>7 Days Before Due Date</option>
                <option value={5}>5 Days Before Due Date</option>
                <option value={3}>3 Days Before Due Date</option>
              </select>
            </div>
          </div>

          <div className="p-4 rounded-[4px] bg-warm-canvas border border-hairline flex items-center justify-between flex-wrap gap-3">
            <div className="text-xs">
              <span className="font-bold text-charcoal block">Test Email Dispatch</span>
              <span className="text-ash">Send a live sample 10-day alert email with bill breakdowns to your address</span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/broadcast"
                className="btn-stable-ghost text-xs py-2 px-4 inline-flex items-center gap-1.5"
              >
                <Users className="w-3.5 h-3.5 text-charcoal" />
                <span>Multi-Customer Dispatcher →</span>
              </Link>

              <button
                type="button"
                onClick={handleSendTestEmail}
                disabled={isSendingTestEmail}
                className="btn-stable-amber text-xs py-2 px-5"
              >
                {isSendingTestEmail ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-charcoal" />
                    <span>Dispatching...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5 text-charcoal" />
                    <span>Send Test 10-Day Alert Email</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {emailStatusMessage && (
            <p className="text-xs font-mono font-bold text-charcoal mt-1">{emailStatusMessage}</p>
          )}
        </div>

        {/* Section 2: Personal Identification & Identity Vault */}
        <div className="stable-card p-8 bg-pure-paper border border-hairline space-y-4">
          <div className="flex items-center gap-3 pb-4 border-b border-hairline">
            <div className="w-10 h-10 rounded-[4px] bg-mustard-field text-charcoal border border-charcoal flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-charcoal">Identity & Travel Documents</h3>
              <p className="text-xs text-ash">Permanent record for CNIC, Passport, and driving license tracking</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Full Legal Name
              </label>
              <input
                type="text"
                value={profile.fullName}
                onChange={(e) => handleChange("fullName", e.target.value)}
                className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-bold text-charcoal"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Phone / WhatsApp Number
              </label>
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold text-charcoal"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                CNIC / National ID Number
              </label>
              <input
                type="text"
                value={profile.cnic}
                onChange={(e) => handleChange("cnic", e.target.value)}
                className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold text-charcoal"
                placeholder="35202-1234567-1"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                CNIC Expiry Date
              </label>
              <input
                type="date"
                value={profile.cnicExpiry}
                onChange={(e) => handleChange("cnicExpiry", e.target.value)}
                className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-bold text-charcoal"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Passport Number
              </label>
              <input
                type="text"
                value={profile.passportNumber}
                onChange={(e) => handleChange("passportNumber", e.target.value)}
                className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold text-charcoal"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Passport Expiry Date
              </label>
              <input
                type="date"
                value={profile.passportExpiry}
                onChange={(e) => handleChange("passportExpiry", e.target.value)}
                className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-bold text-charcoal"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Registered Vehicles & Assets */}
        <div className="stable-card p-8 bg-pure-paper border border-hairline space-y-4">
          <div className="flex items-center gap-3 pb-4 border-b border-hairline">
            <div className="w-10 h-10 rounded-[4px] bg-lime-signal text-charcoal border border-charcoal flex items-center justify-center font-bold">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-charcoal">Registered Vehicles & Excise Tax</h3>
              <p className="text-xs text-ash">Monitored for annual token tax and fitness compliance</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Vehicle Registration # (e.g. LEB-19-4821)
              </label>
              <input
                type="text"
                value={profile.vehicleRegistration}
                onChange={(e) => handleChange("vehicleRegistration", e.target.value)}
                className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold text-charcoal"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Engine Capacity (cc)
              </label>
              <input
                type="text"
                value={profile.vehicleEngineCc}
                onChange={(e) => handleChange("vehicleEngineCc", e.target.value)}
                className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold text-charcoal"
                placeholder="1798cc"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Linked Utility Consumer Numbers */}
        <div className="stable-card p-8 bg-pure-paper border border-hairline space-y-4">
          <div className="flex items-center gap-3 pb-4 border-b border-hairline">
            <div className="w-10 h-10 rounded-[4px] bg-amber-pulse text-charcoal border border-charcoal flex items-center justify-center font-bold">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-charcoal">Linked Utility Reference Numbers</h3>
              <p className="text-xs text-ash">Auto-matched when bills are scanned via AI vision</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Electricity Consumer # (LESCO/KE)
              </label>
              <input
                type="text"
                value={profile.electricityConsumerNumber}
                onChange={(e) => handleChange("electricityConsumerNumber", e.target.value)}
                className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold text-charcoal"
                placeholder="08 11234 5678901 U"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Sui Gas Consumer # (SNGPL/SSGC)
              </label>
              <input
                type="text"
                value={profile.gasConsumerNumber}
                onChange={(e) => handleChange("gasConsumerNumber", e.target.value)}
                className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold text-charcoal"
                placeholder="4920194812"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Fiber Internet ID (Nayatel/PTCL)
              </label>
              <input
                type="text"
                value={profile.internetConsumerNumber}
                onChange={(e) => handleChange("internetConsumerNumber", e.target.value)}
                className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold text-charcoal"
                placeholder="NT-492019"
              />
            </div>
          </div>
        </div>

        {/* Section 5: Security PIN & Address */}
        <div className="stable-card p-8 bg-pure-paper border border-hairline space-y-4">
          <div className="flex items-center gap-3 pb-4 border-b border-hairline">
            <div className="w-10 h-10 rounded-[4px] bg-lavender-wash text-charcoal border border-charcoal flex items-center justify-center font-bold">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-charcoal">Security PIN & Residential Address</h3>
              <p className="text-xs text-ash">4-Digit PIN required for 1-tap Human-in-the-Loop authorization</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Authorization Security PIN
              </label>
              <input
                type="password"
                maxLength={4}
                value={profile.securityPin}
                onChange={(e) => handleChange("securityPin", e.target.value)}
                className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-mono text-center tracking-widest font-bold text-charcoal"
                placeholder="1234"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Residential Address & City
              </label>
              <input
                type="text"
                value={`${profile.address}, ${profile.city}`}
                onChange={(e) => handleChange("address", e.target.value)}
                className="stable-input w-full px-3.5 py-2.5 text-xs sm:text-sm font-bold text-charcoal"
                placeholder="House #, Street, City"
              />
            </div>
          </div>
        </div>

        {/* Bottom Save Bar */}
        <div className="pt-2 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2 text-xs text-ash">
            <ShieldCheck className="w-4 h-4 text-charcoal" />
            <span>Zero-Trust Local Encryption Active</span>
          </div>

          <button
            type="submit"
            className="btn-stable-amber text-xs sm:text-sm py-3 px-8"
          >
            <Save className="w-4 h-4 text-charcoal" />
            <span>Save Profile & Rules</span>
          </button>
        </div>

      </form>

    </div>
  );
}
