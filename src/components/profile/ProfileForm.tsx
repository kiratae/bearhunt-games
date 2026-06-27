"use client";
import { useState, useRef, useCallback } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import LanguageSwitcher from "@/components/LanguageSwitcher";

interface Props {
  initialDisplayName: string;
  initialAvatar: string | null;
  email: string;
}

type StrengthKey = "strong" | "good" | "fair" | "weak" | "";

function getPwChecks(password: string) {
  return [
    { key: "atLeast8" as const, pass: password.length >= 8 },
    { key: "uppercase" as const, pass: /[A-Z]/.test(password) },
    { key: "lowercase" as const, pass: /[a-z]/.test(password) },
    { key: "number" as const, pass: /[0-9]/.test(password) },
    { key: "special" as const, pass: /[^A-Za-z0-9]/.test(password) },
  ];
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

function resizeImageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 120;
        canvas.height = 120;
        const ctx = canvas.getContext("2d")!;
        const size = Math.min(img.width, img.height);
        const sx = (img.width - size) / 2;
        const sy = (img.height - size) / 2;
        ctx.drawImage(img, sx, sy, size, size, 0, 0, 120, 120);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = reject;
      img.src = e.target!.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ProfileForm({ initialDisplayName, initialAvatar, email }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [avatar, setAvatar] = useState<string | null>(initialAvatar);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [suggested, setSuggested] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const pwChecks = getPwChecks(newPassword);
  const pwValid = pwChecks.every((c) => c.pass);

  const handleAvatarFile = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await resizeImageToBase64(file);
      setAvatar(base64);
    } catch {
      setProfileMsg({ ok: false, text: t.profile.failedToProcessImage });
    }
  }, [t]);

  async function saveProfile() {
    setProfileSaving(true);
    setProfileMsg(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName: displayName.trim(), avatar }),
    });
    setProfileSaving(false);
    const data = await res.json();
    if (res.ok) {
      setProfileMsg({ ok: true, text: t.profile.profileUpdated });
    } else {
      setProfileMsg({ ok: false, text: data.error ?? t.profile.failedToSave });
    }
  }

  async function changePassword() {
    if (!pwValid) return;
    setPwSaving(true);
    setPwMsg(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    setPwSaving(false);
    const data = await res.json();
    if (res.ok) {
      setPwMsg({ ok: true, text: t.profile.passwordChanged });
      setCurrentPassword("");
      setNewPassword("");
      setSuggested("");
    } else {
      setPwMsg({ ok: false, text: data.error ?? t.profile.failedToChangePassword });
    }
  }

  const initials = displayName.trim().slice(0, 2).toUpperCase() || "?";

  return (
    <div className="min-h-screen bg-gray-950 py-12 px-4">
      <div className="max-w-md mx-auto space-y-6">

        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <Link href="/lobby" className="text-gray-500 hover:text-white text-sm transition">{t.profile.backToLobby}</Link>
            <h1 className="text-2xl font-bold text-white">{t.profile.title}</h1>
          </div>
          <LanguageSwitcher />
        </div>

        {/* Profile card */}
        <div className="bg-gray-900 rounded-2xl p-6 space-y-5">
          <p className="text-xs text-gray-500 uppercase tracking-wider">{t.profile.accountDetails}</p>

          <div className="flex items-center gap-5">
            <div
              className="relative cursor-pointer group"
              onClick={() => fileRef.current?.click()}
            >
              {avatar ? (
                <img
                  src={avatar}
                  alt="Avatar"
                  className="w-20 h-20 rounded-full object-cover ring-2 ring-gray-700 group-hover:ring-indigo-500 transition"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-indigo-700 flex items-center justify-center text-2xl font-bold text-white ring-2 ring-gray-700 group-hover:ring-indigo-500 transition">
                  {initials}
                </div>
              )}
              <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                <span className="text-white text-xs font-medium">{t.profile.change}</span>
              </div>
            </div>
            <div>
              <p className="text-white font-medium">{displayName}</p>
              <p className="text-gray-500 text-sm">{email}</p>
              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="text-xs text-indigo-400 hover:text-indigo-300 transition"
                >
                  {t.profile.uploadPhoto}
                </button>
                {avatar && (
                  <button
                    type="button"
                    onClick={() => setAvatar(null)}
                    className="text-xs text-gray-500 hover:text-red-400 transition"
                  >
                    {t.profile.remove}
                  </button>
                )}
              </div>
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarFile} />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">{t.common.displayName}</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={30}
              className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {profileMsg && (
            <p className={`text-sm ${profileMsg.ok ? "text-green-400" : "text-red-400"}`}>
              {profileMsg.text}
            </p>
          )}

          <button
            onClick={saveProfile}
            disabled={profileSaving || !displayName.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-semibold py-2 rounded-lg transition"
          >
            {profileSaving ? t.profile.saving : t.profile.saveProfile}
          </button>
        </div>

        {/* Change password card */}
        <div className="bg-gray-900 rounded-2xl p-6 space-y-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider">{t.profile.changePasswordSection}</p>

          <div>
            <label className="block text-sm text-gray-400 mb-1">{t.profile.currentPassword}</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm text-gray-400">{t.profile.newPassword}</label>
              <button
                type="button"
                onClick={() => {
                  const pw = generatePassword();
                  setNewPassword(pw);
                  setShowNewPassword(true);
                  setSuggested(pw);
                }}
                className="text-xs text-indigo-400 hover:text-indigo-300 transition"
              >
                {t.profile.suggest}
              </button>
            </div>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => { setNewPassword(e.target.value); setSuggested(""); }}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 pr-16 outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-300"
              >
                {showNewPassword ? t.profile.hide : t.profile.show}
              </button>
            </div>

            {suggested && (
              <p className="text-xs text-indigo-400 mt-1 font-mono break-all">
                {t.profile.suggested}: {suggested}
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(suggested)}
                  className="ml-2 text-gray-500 hover:text-gray-300"
                >
                  {t.profile.copy}
                </button>
              </p>
            )}

            {newPassword && (
              <ul className="mt-2 space-y-0.5">
                {pwChecks.map((c) => (
                  <li key={c.key} className={`flex items-center gap-1.5 text-xs ${c.pass ? "text-green-400" : "text-gray-500"}`}>
                    <span>{c.pass ? "✓" : "○"}</span>
                    {t.strength[c.key]}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {pwMsg && (
            <p className={`text-sm ${pwMsg.ok ? "text-green-400" : "text-red-400"}`}>
              {pwMsg.text}
            </p>
          )}

          <button
            onClick={changePassword}
            disabled={pwSaving || !currentPassword || !pwValid}
            className="w-full bg-gray-700 hover:bg-gray-600 disabled:opacity-40 text-white font-semibold py-2 rounded-lg transition"
          >
            {pwSaving ? t.profile.changing : t.profile.changePassword}
          </button>
        </div>

      </div>
    </div>
  );
}
