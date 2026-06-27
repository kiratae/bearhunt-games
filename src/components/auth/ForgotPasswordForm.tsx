"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import LanguageSwitcher from "@/components/LanguageSwitcher";

type StrengthKey = "strong" | "good" | "fair" | "weak" | "";

function getChecks(password: string) {
  return [
    { key: "atLeast8" as const, pass: password.length >= 8 },
    { key: "uppercase" as const, pass: /[A-Z]/.test(password) },
    { key: "lowercase" as const, pass: /[a-z]/.test(password) },
    { key: "number" as const, pass: /[0-9]/.test(password) },
    { key: "special" as const, pass: /[^A-Za-z0-9]/.test(password) },
  ];
}

function strengthLevel(password: string): { key: StrengthKey; color: string; width: string } {
  if (!password) return { key: "", color: "bg-gray-700", width: "w-0" };
  const passed = getChecks(password).filter((c) => c.pass).length;
  if (passed <= 2) return { key: "weak", color: "bg-red-500", width: "w-1/4" };
  if (passed === 3) return { key: "fair", color: "bg-yellow-500", width: "w-2/4" };
  if (passed === 4) return { key: "good", color: "bg-blue-500", width: "w-3/4" };
  return { key: "strong", color: "bg-green-500", width: "w-full" };
}

function generatePassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghjkmnpqrstuvwxyz";
  const digits = "23456789";
  const special = "!@#$%^&*";
  const all = upper + lower + digits + special;
  const required = [
    upper[Math.floor(Math.random() * upper.length)],
    lower[Math.floor(Math.random() * lower.length)],
    digits[Math.floor(Math.random() * digits.length)],
    special[Math.floor(Math.random() * special.length)],
  ];
  for (let i = required.length; i < 14; i++) required.push(all[Math.floor(Math.random() * all.length)]);
  return required.sort(() => Math.random() - 0.5).join("");
}

export default function ForgotPasswordForm() {
  const router = useRouter();
  const otpRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");

  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [suggested, setSuggested] = useState("");

  const [resendCooldown, setResendCooldown] = useState(0);
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const checks = getChecks(newPassword);
  const strength = strengthLevel(newPassword);
  const pwValid = checks.every((c) => c.pass);

  const strengthColors: Record<StrengthKey, string> = {
    strong: "text-green-400",
    good: "text-blue-400",
    fair: "text-yellow-400",
    weak: "text-red-400",
    "": "",
  };

  const handleSuggest = useCallback(() => {
    const pw = generatePassword();
    setNewPassword(pw);
    setShowPassword(true);
    setSuggested(pw);
  }, []);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/forgot-password/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? t.forgotPassword.failedSendCode);
    } else {
      setStep("otp");
      setResendCooldown(60);
      setTimeout(() => otpRef.current?.focus(), 100);
    }
  }

  async function handleResend() {
    if (resendCooldown > 0) return;
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/forgot-password/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? t.forgotPassword.failedResend);
    } else {
      setResendCooldown(60);
      setOtpCode("");
      setError("");
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    if (otpCode.trim().length !== 6 || !pwValid) return;

    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/forgot-password/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otpCode, newPassword }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? t.forgotPassword.resetFailed);
    } else {
      router.push("/login?reset=1");
    }
  }

  // ── Step 2: OTP + new password ─────────────────────────────────────
  if (step === "otp") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950 py-12 px-4">
        <div className="w-full max-w-sm bg-gray-900 rounded-2xl p-8 shadow-xl">
          <div className="flex justify-end mb-4">
            <LanguageSwitcher />
          </div>
          <div className="text-center mb-6">
            <div className="text-4xl mb-3">🔑</div>
            <h1 className="text-2xl font-bold text-white">{t.forgotPassword.resetTitle}</h1>
            <p className="text-gray-400 text-sm mt-2">{t.forgotPassword.sentCodeTo}</p>
            <p className="text-indigo-400 font-medium text-sm mt-0.5 break-all">{email}</p>
          </div>

          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1 text-center">{t.forgotPassword.verificationCode}</label>
              <input
                ref={otpRef}
                type="text"
                inputMode="numeric"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                maxLength={6}
                className="w-full bg-gray-800 text-white rounded-xl px-4 py-4 outline-none focus:ring-2 focus:ring-indigo-500 text-center text-3xl font-mono tracking-[0.5em] placeholder:text-gray-700"
                required
              />
              <p className="text-xs text-gray-600 text-center mt-1">{t.forgotPassword.codeExpires}</p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm text-gray-400">{t.forgotPassword.newPassword}</label>
                <button
                  type="button"
                  onClick={handleSuggest}
                  className="text-xs text-indigo-400 hover:text-indigo-300 transition"
                >
                  {t.common.suggestPassword}
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => { setNewPassword(e.target.value); setSuggested(""); }}
                  className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 pr-16 outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-300"
                >
                  {showPassword ? t.common.hide : t.common.show}
                </button>
              </div>

              {suggested && (
                <p className="text-xs text-indigo-400 mt-1 font-mono break-all">
                  {t.common.suggested}: {suggested}
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(suggested)}
                    className="ml-2 text-gray-500 hover:text-gray-300"
                  >
                    {t.common.copy}
                  </button>
                </p>
              )}

              {newPassword && (
                <div className="mt-2">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="h-1.5 flex-1 bg-gray-700 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${strength.color} ${strength.width}`} />
                    </div>
                    <span className={`text-xs font-medium shrink-0 ${strengthColors[strength.key]}`}>
                      {strength.key ? t.strength[strength.key] : ""}
                    </span>
                  </div>
                  <ul className="space-y-0.5">
                    {checks.map((c) => (
                      <li key={c.key} className={`flex items-center gap-1.5 text-xs ${c.pass ? "text-green-400" : "text-gray-500"}`}>
                        <span>{c.pass ? "✓" : "○"}</span>
                        {t.strength[c.key]}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {error && <p className="text-red-400 text-sm text-center">{error}</p>}

            <button
              type="submit"
              disabled={loading || otpCode.length !== 6 || !pwValid}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg transition"
            >
              {loading ? t.forgotPassword.resetting : t.forgotPassword.resetPassword}
            </button>
          </form>

          <div className="text-center mt-4">
            {resendCooldown > 0 ? (
              <p className="text-gray-600 text-sm">{t.forgotPassword.resendIn} {resendCooldown}s</p>
            ) : (
              <button
                onClick={handleResend}
                disabled={loading}
                className="text-sm text-indigo-400 hover:text-indigo-300 transition disabled:opacity-40"
              >
                {loading ? t.forgotPassword.sending : t.forgotPassword.didntReceive}
              </button>
            )}
          </div>

          <button
            onClick={() => { setStep("email"); setOtpCode(""); setNewPassword(""); setError(""); }}
            className="mt-3 w-full text-center text-sm text-gray-600 hover:text-gray-400 transition"
          >
            {t.forgotPassword.changeEmail}
          </button>
        </div>
      </div>
    );
  }

  // ── Step 1: Email entry ────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 py-12 px-4">
      <div className="w-full max-w-sm bg-gray-900 rounded-2xl p-8 shadow-xl">
        <div className="flex justify-end mb-4">
          <LanguageSwitcher />
        </div>
        <div className="text-center mb-6">
          <div className="text-4xl mb-3">🔒</div>
          <h1 className="text-2xl font-bold text-white">{t.forgotPassword.title}</h1>
          <p className="text-gray-400 text-sm mt-2">{t.forgotPassword.subtitle}</p>
        </div>

        <form onSubmit={handleSendOtp} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">{t.common.email}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoFocus
              className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading || !email.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-2 rounded-lg transition"
          >
            {loading ? t.forgotPassword.sending : t.forgotPassword.sendResetCode}
          </button>
        </form>

        <p className="text-gray-500 text-sm text-center mt-4">
          {t.forgotPassword.rememberIt}{" "}
          <Link href="/login" className="text-indigo-400 hover:underline">{t.forgotPassword.signIn}</Link>
        </p>
      </div>
    </div>
  );
}
