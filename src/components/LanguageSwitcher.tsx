"use client";
import { useLanguage } from "@/lib/i18n";

export default function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();
  return (
    <div className="flex items-center gap-1 text-sm select-none">
      <button
        onClick={() => setLang("en")}
        className={`px-2 py-0.5 rounded font-medium transition ${
          lang === "en" ? "text-white bg-gray-700" : "text-gray-500 hover:text-gray-300"
        }`}
      >
        EN
      </button>
      <span className="text-gray-700">|</span>
      <button
        onClick={() => setLang("th")}
        className={`px-2 py-0.5 rounded font-medium transition ${
          lang === "th" ? "text-white bg-gray-700" : "text-gray-500 hover:text-gray-300"
        }`}
      >
        ไทย
      </button>
    </div>
  );
}
