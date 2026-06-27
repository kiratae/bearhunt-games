"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { useLanguage } from "@/lib/i18n";
import LanguageSwitcher from "@/components/LanguageSwitcher";

const HCAPTCHA_SITE_KEY =
  process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY ?? "10000000-ffff-ffff-ffff-000000000001";

const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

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

export default function RegisterForm() {
  const router = useRouter();
  const captchaRef = useRef<HCaptcha>(null);
  const otpRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [suggested, setSuggested] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  const [otpCode, setOtpCode] = useState("");
  const [step, setStep] = useState<"form" | "otp">("form");

  const [resendCooldown, setResendCooldown] = useState(0);
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const emailValid = EMAIL_RE.test(email);
  const checks = getChecks(password);
  const strength = strengthLevel(password);
  const allChecksPassed = checks.every((c) => c.pass);

  const strengthColors: Record<StrengthKey, string> = {
    strong: "text-green-400",
    good: "text-blue-400",
    fair: "text-yellow-400",
    weak: "text-red-400",
    "": "",
  };

  const handleSuggest = useCallback(() => {
    const pw = generatePassword();
    setPassword(pw);
    setShowPassword(true);
    setSuggested(pw);
  }, []);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!allChecksPassed || !emailValid || !captchaToken) return;

    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/register/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, displayName, captchaToken }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? t.register.failedSendCode);
      captchaRef.current?.resetCaptcha();
      setCaptchaToken(null);
    } else {
      setStep("otp");
      setResendCooldown(60);
      setTimeout(() => otpRef.current?.focus(), 100);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (otpCode.trim().length !== 6) return;

    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, displayName, otpCode }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? t.register.verificationFailed);
    } else {
      router.push("/login?registered=1");
    }
  }

  async function handleResend() {
    if (resendCooldown > 0) return;
    setLoading(true);
    setError("");
    captchaRef.current?.resetCaptcha();
    setCaptchaToken(null);
    setStep("form");
    setLoading(false);
  }

  // ── Step 2: OTP entry ──────────────────────────────────────────────
  if (step === "otp") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950 py-12 px-4">
        <div className="w-full max-w-sm bg-gray-900 rounded-2xl p-8 shadow-xl">
          <div className="flex justify-end mb-4">
            <LanguageSwitcher />
          </div>
          <div className="text-center mb-6">
            <div className="text-4xl mb-3">📧</div>
            <h1 className="text-2xl font-bold text-white">{t.register.checkEmail}</h1>
            <p className="text-gray-400 text-sm mt-2">{t.register.sentCodeTo}</p>
            <p className="text-indigo-400 font-medium text-sm mt-0.5 break-all">{email}</p>
          </div>

          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1 text-center">{t.register.verificationCode}</label>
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
              <p className="text-xs text-gray-600 text-center mt-1">{t.register.codeExpires}</p>
            </div>

            {error && <p className="text-red-400 text-sm text-center">{error}</p>}

            <button
              type="submit"
              disabled={loading || otpCode.length !== 6}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg transition"
            >
              {loading ? t.register.verifying : t.register.createAccount}
            </button>
          </form>

          <div className="text-center mt-4">
            {resendCooldown > 0 ? (
              <p className="text-gray-600 text-sm">{t.register.resendIn} {resendCooldown}s</p>
            ) : (
              <button onClick={handleResend} className="text-sm text-indigo-400 hover:text-indigo-300 transition">
                {t.register.didntReceive}
              </button>
            )}
          </div>

          <button
            onClick={() => { setStep("form"); setOtpCode(""); setError(""); }}
            className="mt-3 w-full text-center text-sm text-gray-600 hover:text-gray-400 transition"
          >
            {t.register.changeEmailOrPassword}
          </button>
        </div>
      </div>
    );
  }

  // ── Step 1: Registration form ──────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 py-12 px-4">
      <div className="w-full max-w-sm bg-gray-900 rounded-2xl p-8 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">{t.register.title}</h1>
          <LanguageSwitcher />
        </div>

        <form onSubmit={handleSendOtp} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">{t.common.displayName}</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={30}
              className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">{t.common.email}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setEmailTouched(true)}
              className={`w-full bg-gray-800 text-white rounded-lg px-4 py-2 outline-none focus:ring-2 ${
                emailTouched && !emailValid ? "ring-2 ring-red-500" : "focus:ring-indigo-500"
              }`}
              required
            />
            {emailTouched && !emailValid && (
              <p className="text-red-400 text-xs mt-1">Enter a valid email address</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm text-gray-400">{t.common.password}</label>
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
                value={password}
                onChange={(e) => { setPassword(e.target.value); setSuggested(""); }}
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

            {password && (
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

          <div className="flex justify-center">
            <HCaptcha
              ref={captchaRef}
              sitekey={HCAPTCHA_SITE_KEY}
              onVerify={(token) => setCaptchaToken(token)}
              onExpire={() => setCaptchaToken(null)}
              theme="dark"
            />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading || !allChecksPassed || !emailValid || !captchaToken || !displayName.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-2 rounded-lg transition"
          >
            {loading ? t.register.sendingCode : t.register.sendCode}
          </button>
        </form>

        <p className="text-gray-500 text-sm text-center mt-4">
          {t.register.haveAccount}{" "}
          <Link href="/login" className="text-indigo-400 hover:underline">{t.register.signIn}</Link>
        </p>
      </div>
    </div>
  );
}
