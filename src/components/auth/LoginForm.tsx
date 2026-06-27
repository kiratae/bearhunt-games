"use client";
import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import LanguageSwitcher from "@/components/LanguageSwitcher";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/lobby";
  const registered = searchParams.get("registered") === "1";
  const reset = searchParams.get("reset") === "1";

  const { t } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);

  async function handleGuest() {
    setGuestLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/guest", { method: "POST" });
      if (!res.ok) throw new Error("Failed to create guest");
      const { guestToken } = await res.json();
      const result = await signIn("credentials", { type: "guest", guestToken, redirect: false });
      if (result?.error) throw new Error("Guest sign-in failed");
      router.push(callbackUrl);
    } catch {
      setError(t.login.guestFailed);
      setGuestLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);
    if (result?.error) {
      setError(t.login.invalidCredentials);
    } else {
      router.push(callbackUrl);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="w-full max-w-sm bg-gray-900 rounded-2xl p-8 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">{t.login.title}</h1>
          <LanguageSwitcher />
        </div>

        {registered && (
          <div className="mb-4 bg-green-900/40 border border-green-700 text-green-400 text-sm rounded-lg px-4 py-2.5 text-center">
            {t.login.accountCreated}
          </div>
        )}
        {reset && (
          <div className="mb-4 bg-green-900/40 border border-green-700 text-green-400 text-sm rounded-lg px-4 py-2.5 text-center">
            {t.login.passwordReset}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">{t.common.email}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm text-gray-400">{t.common.password}</label>
              <Link href="/forgot-password" className="text-xs text-indigo-400 hover:text-indigo-300 transition">
                {t.login.forgotPassword}
              </Link>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-2 rounded-lg transition"
          >
            {loading ? t.login.signingIn : t.login.signIn}
          </button>
        </form>

        <div className="mt-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-px flex-1 bg-gray-800" />
            <span className="text-xs text-gray-600">{t.common.or}</span>
            <div className="h-px flex-1 bg-gray-800" />
          </div>
          <button
            type="button"
            onClick={handleGuest}
            disabled={guestLoading || loading}
            className="w-full border border-gray-700 hover:border-gray-500 disabled:opacity-40 disabled:cursor-not-allowed text-gray-400 hover:text-white font-medium py-2 rounded-lg transition text-sm"
          >
            {guestLoading ? t.login.startingGuest : t.login.playAsGuest}
          </button>
        </div>

        <p className="text-gray-500 text-sm text-center mt-3">
          {t.login.noAccount}{" "}
          <Link href="/register" className="text-indigo-400 hover:underline">{t.login.register}</Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginForm() {
  return (
    <Suspense>
      <LoginFormInner />
    </Suspense>
  );
}
