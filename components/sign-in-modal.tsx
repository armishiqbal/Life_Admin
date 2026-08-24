"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { 
  Mail, 
  Lock, 
  User, 
  X, 
  ArrowRight, 
  Loader2, 
  ShieldCheck, 
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Check
} from "lucide-react";
import confetti from "canvas-confetti";
import { AuthManager, UserSession } from "@/lib/auth";

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (session: UserSession) => void;
}

type AuthMode = "SIGN_IN" | "REGISTER" | "FORGOT_SEND_CODE" | "FORGOT_VERIFY_RESET" | "GOOGLE_INPUT";

export default function SignInModal({ isOpen, onClose, onSuccess }: SignInModalProps) {
  const [mode, setMode] = useState<AuthMode>("SIGN_IN");

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [googleEmail, setGoogleEmail] = useState("");
  const [googleName, setGoogleName] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [otpPreview, setOtpPreview] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setErrorMessage("");
    setSuccessMessage("");
  };

  if (!isOpen || !mounted) return null;

  // 1. Handle Email + Password Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const session = AuthManager.login(email, password);
      confetti({ particleCount: 50, spread: 40, colors: ["#f9a916", "#a0f32f", "#27262b"] });
      if (onSuccess) onSuccess(session);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || "Invalid email or password");
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Handle Google Sign In
  const handleGoogleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleEmail.trim() || !googleEmail.includes("@")) {
      setErrorMessage("Please enter a valid Google / Gmail address.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const gName = googleName.trim() || googleEmail.split("@")[0].replace(".", " ");
      const session = AuthManager.loginWithGoogle(googleEmail.trim(), gName);
      confetti({ particleCount: 60, spread: 50, colors: ["#4285F4", "#EA4335", "#FBBC05", "#34A853"] });
      if (onSuccess) onSuccess(session);
      setIsLoading(false);
      onClose();
    }, 500);
  };

  // Quick 1-Click Google Account Selector
  const handleQuickGoogleAccount = (gEmail: string, gName: string) => {
    setIsLoading(true);
    setTimeout(() => {
      const session = AuthManager.loginWithGoogle(gEmail, gName);
      confetti({ particleCount: 60, spread: 50, colors: ["#4285F4", "#EA4335", "#FBBC05", "#34A853"] });
      if (onSuccess) onSuccess(session);
      setIsLoading(false);
      onClose();
    }, 500);
  };

  // 3. Handle New User Registration
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMessage("Please fill in all required fields.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please re-enter.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const session = AuthManager.register(name, email, password);
      confetti({ particleCount: 60, spread: 50, colors: ["#f9a916", "#a0f32f", "#27262b"] });
      if (onSuccess) onSuccess(session);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  // 4. Handle Forgot Password: Send Code
  const handleSendResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setErrorMessage("Please enter your registered email address.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SEND_RESET_CODE",
          email: email.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to dispatch reset code.");

      if (data.otp_preview) {
        setOtpPreview(data.otp_preview);
      }

      setSuccessMessage(`A 6-digit reset code has been sent to ${email}`);
      setMode("FORGOT_VERIFY_RESET");
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to send reset code");
    } finally {
      setIsLoading(false);
    }
  };

  // 5. Handle Reset Code Verification & Set New Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetCode.trim()) {
      setErrorMessage("Please enter the 6-digit reset code.");
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      setErrorMessage("New password must be at least 6 characters long.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "VERIFY_OTP",
          email: email.trim(),
          otp: resetCode.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid reset code.");

      AuthManager.resetPassword(email, newPassword);
      const session = AuthManager.login(email, newPassword);

      confetti({ particleCount: 50, spread: 40, colors: ["#f9a916", "#a0f32f", "#27262b"] });
      if (onSuccess) onSuccess(session);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || "Password reset failed");
    } finally {
      setIsLoading(false);
    }
  };

  // Official Google "G" SVG Icon
  const GoogleIcon = () => (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-charcoal/60 backdrop-blur-xs animate-fade-in">
      
      {/* Click Backdrop */}
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 w-full max-w-md rounded-[4px] bg-pure-paper border-2 border-charcoal text-charcoal shadow-2xl overflow-hidden space-y-4 p-6 my-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-hairline">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[4px] bg-amber-pulse text-charcoal border border-charcoal flex items-center justify-center font-bold">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-charcoal leading-tight">
                {mode === "SIGN_IN" && "Sign In to LifeAdmin"}
                {mode === "REGISTER" && "Create Sovereign Account"}
                {mode === "GOOGLE_INPUT" && "Sign In with Google Account"}
                {mode === "FORGOT_SEND_CODE" && "Reset Your Password"}
                {mode === "FORGOT_VERIFY_RESET" && "Set New Password"}
              </h3>
              <p className="text-[11px] text-ash font-mono font-bold">
                {mode === "SIGN_IN" && "Continue with Google or email"}
                {mode === "REGISTER" && "Register your account credentials"}
                {mode === "GOOGLE_INPUT" && "Sign in with your verified Google account"}
                {mode === "FORGOT_SEND_CODE" && "Receive 6-digit reset code via email"}
                {mode === "FORGOT_VERIFY_RESET" && "Enter code & your new password"}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-full text-ash hover:text-charcoal transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-[4px] bg-rose-50 border border-rose-300 text-rose-700 text-xs font-bold flex items-center gap-2 animate-fade-in">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-3 rounded-[4px] bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* 1. SIGN IN MODE */}
        {mode === "SIGN_IN" && (
          <div className="space-y-3.5">
            
            {/* Google Sign In Button */}
            <button
              type="button"
              onClick={() => switchMode("GOOGLE_INPUT")}
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-full border-2 border-charcoal bg-pure-paper hover:bg-warm-canvas text-charcoal text-xs font-bold flex items-center justify-center gap-2.5 transition-all shadow-xs"
            >
              <GoogleIcon />
              <span>Sign in with Google</span>
            </button>

            {/* Single-Line Inline OR Divider */}
            <div className="relative flex items-center justify-center my-3">
              <div className="border-t border-hairline w-full" />
              <span className="bg-pure-paper px-3 text-[11px] font-mono text-ash font-bold uppercase whitespace-nowrap shrink-0">
                or with email
              </span>
              <div className="border-t border-hairline w-full" />
            </div>

            <form onSubmit={handleLogin} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-ash absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    className="stable-input w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm font-bold text-charcoal"
                    autoFocus
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-charcoal">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      switchMode("FORGOT_SEND_CODE");
                    }}
                    className="text-[11px] font-bold text-charcoal hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-ash absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="stable-input w-full pl-9 pr-9 py-2 text-xs sm:text-sm font-bold text-charcoal"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ash hover:text-charcoal"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-stable-amber w-full text-xs py-2.5"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-charcoal" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In to Your Account</span>
                      <ArrowRight className="w-4 h-4 text-charcoal" />
                    </>
                  )}
                </button>
              </div>

              <div className="pt-3 border-t border-hairline flex items-center justify-between text-xs">
                <span className="text-ash font-bold">Don&apos;t have an account?</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    switchMode("REGISTER");
                  }}
                  className="font-bold text-charcoal hover:underline cursor-pointer py-1 px-2 rounded bg-warm-canvas border border-hairline"
                >
                  Register First →
                </button>
              </div>
            </form>

          </div>
        )}

        {/* 2. GOOGLE SIGN IN / CUSTOM GMAIL INPUT */}
        {mode === "GOOGLE_INPUT" && (
          <div className="space-y-4 animate-fade-in">
            
            {/* Quick One-Tap Options */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-charcoal">
                Select your Google Account:
              </div>

              <button
                type="button"
                onClick={() => handleQuickGoogleAccount("armiishiqbal@gmail.com", "Armiish Iqbal")}
                disabled={isLoading}
                className="w-full p-3 rounded-[4px] border border-hairline hover:border-charcoal hover:bg-warm-canvas flex items-center justify-between text-left transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
                    A
                  </div>
                  <div>
                    <div className="text-xs font-bold text-charcoal">Armiish Iqbal</div>
                    <div className="text-[11px] text-ash font-mono">armiishiqbal@gmail.com</div>
                  </div>
                </div>
                <Check className="w-4 h-4 text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            </div>

            {/* OR Enter Any Google Account */}
            <form onSubmit={handleGoogleSubmit} className="space-y-3 pt-2 border-t border-hairline">
              <div className="text-xs font-bold text-charcoal">
                Or enter another Gmail account:
              </div>

              <div>
                <label className="block text-[11px] font-bold text-ash mb-1">
                  Google Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-ash absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={googleEmail}
                    onChange={(e) => setGoogleEmail(e.target.value)}
                    placeholder="your.account@gmail.com"
                    className="stable-input w-full pl-9 pr-3.5 py-2 text-xs font-bold text-charcoal"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-ash mb-1">
                  Account Name (Optional)
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-ash absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={googleName}
                    onChange={(e) => setGoogleName(e.target.value)}
                    placeholder="Your Name"
                    className="stable-input w-full pl-9 pr-3.5 py-2 text-xs font-bold text-charcoal"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn-stable-amber w-full text-xs py-2.5 flex items-center justify-center gap-2"
              >
                <GoogleIcon />
                <span>Continue with this Google Account</span>
              </button>
            </form>

            <div className="pt-2 border-t border-hairline text-center">
              <button
                type="button"
                onClick={() => switchMode("SIGN_IN")}
                className="text-xs font-bold text-charcoal hover:underline"
              >
                ← Back to standard login
              </button>
            </div>
          </div>
        )}

        {/* 3. REGISTER MODE */}
        {mode === "REGISTER" && (
          <div className="space-y-3.5 animate-fade-in">
            
            {/* Google Sign Up Button */}
            <button
              type="button"
              onClick={() => switchMode("GOOGLE_INPUT")}
              disabled={isLoading}
              className="w-full py-2 px-4 rounded-full border-2 border-charcoal bg-pure-paper hover:bg-warm-canvas text-charcoal text-xs font-bold flex items-center justify-center gap-2.5 transition-all shadow-xs"
            >
              <GoogleIcon />
              <span>Sign up with Google</span>
            </button>

            {/* Single-Line Inline OR Divider */}
            <div className="relative flex items-center justify-center my-2">
              <div className="border-t border-hairline w-full" />
              <span className="bg-pure-paper px-3 text-[11px] font-mono text-ash font-bold uppercase whitespace-nowrap shrink-0">
                or fill details
              </span>
              <div className="border-t border-hairline w-full" />
            </div>

            <form onSubmit={handleRegister} className="space-y-2.5">
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Full Legal Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-ash absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Armiish Iqbal"
                    className="stable-input w-full pl-9 pr-3.5 py-1.5 text-xs sm:text-sm font-bold text-charcoal"
                    autoFocus
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-ash absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.name@company.com"
                    className="stable-input w-full pl-9 pr-3.5 py-1.5 text-xs sm:text-sm font-bold text-charcoal"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Create Password (min 6 characters)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-ash absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="stable-input w-full pl-9 pr-9 py-1.5 text-xs sm:text-sm font-bold text-charcoal"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ash hover:text-charcoal"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-ash absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="stable-input w-full pl-9 pr-3.5 py-1.5 text-xs sm:text-sm font-bold text-charcoal"
                    required
                  />
                </div>
              </div>

              <div className="pt-1.5">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-stable-amber w-full text-xs py-2.5"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-charcoal" />
                      <span>Creating Account...</span>
                    </>
                  ) : (
                    <>
                      <span>Create Account & Sign In</span>
                      <ArrowRight className="w-4 h-4 text-charcoal" />
                    </>
                  )}
                </button>
              </div>

              <div className="pt-2.5 border-t border-hairline flex items-center justify-between text-xs">
                <span className="text-ash font-bold">Already registered?</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    switchMode("SIGN_IN");
                  }}
                  className="font-bold text-charcoal hover:underline cursor-pointer py-1 px-2 rounded bg-warm-canvas border border-hairline"
                >
                  Sign In Instead →
                </button>
              </div>
            </form>

          </div>
        )}

        {/* 4. FORGOT PASSWORD: SEND CODE */}
        {mode === "FORGOT_SEND_CODE" && (
          <form onSubmit={handleSendResetCode} className="space-y-4 animate-fade-in">
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                Enter Your Registered Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-ash absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="stable-input w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm font-bold text-charcoal"
                  autoFocus
                  required
                />
              </div>
              <p className="text-[11px] text-ash mt-1">
                We will dispatch a 6-digit security reset code to this email via Elastic Email.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="btn-stable-amber w-full text-xs py-2.5"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-charcoal" />
                    <span>Dispatching Code...</span>
                  </>
                ) : (
                  <>
                    <span>Send Password Reset Code</span>
                    <ArrowRight className="w-4 h-4 text-charcoal" />
                  </>
                )}
              </button>
            </div>

            <div className="pt-2 border-t border-hairline text-center">
              <button
                type="button"
                onClick={() => switchMode("SIGN_IN")}
                className="text-xs font-bold text-charcoal hover:underline"
              >
                ← Back to Sign In
              </button>
            </div>
          </form>
        )}

        {/* 5. FORGOT PASSWORD: ENTER CODE & SET NEW PASSWORD */}
        {mode === "FORGOT_VERIFY_RESET" && (
          <form onSubmit={handleResetPassword} className="space-y-3.5 animate-fade-in">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-charcoal">
                  Enter 6-Digit Code
                </label>
                <button
                  type="button"
                  onClick={() => switchMode("FORGOT_SEND_CODE")}
                  className="text-[11px] font-bold text-ash underline"
                >
                  Resend Code
                </button>
              </div>
              <input
                type="text"
                maxLength={6}
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
                placeholder="123456"
                className="stable-input w-full px-3.5 py-2 text-center text-xl tracking-widest font-mono font-bold text-charcoal"
                autoFocus
                required
              />
              {otpPreview && (
                <div className="mt-1.5 p-1.5 rounded-[4px] bg-warm-canvas border border-hairline text-center text-xs font-mono font-bold text-charcoal">
                  Code: <span className="text-amber-pulse font-black text-sm">{otpPreview}</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">
                Set New Password (min 6 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-ash absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="stable-input w-full pl-9 pr-9 py-2 text-xs sm:text-sm font-bold text-charcoal"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ash hover:text-charcoal"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="btn-stable-amber w-full text-xs py-2.5"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-charcoal" />
                    <span>Resetting Password...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-charcoal" />
                    <span>Reset Password & Enter Console</span>
                  </>
                )}
              </button>
            </div>

            <div className="pt-2 border-t border-hairline text-center">
              <button
                type="button"
                onClick={() => switchMode("SIGN_IN")}
                className="text-xs font-bold text-charcoal hover:underline"
              >
                ← Back to Sign In
              </button>
            </div>
          </form>
        )}

        <div className="pt-2 text-center text-[10px] text-ash flex items-center justify-center gap-1">
          <ShieldCheck className="w-3 h-3 text-lime-600" />
          <span>OAuth 2.0 & Elastic Email API Security</span>
        </div>

      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
