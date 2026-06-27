"use client";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import GameCard from "@/components/lobby/GameCard";

interface Game {
  id: string;
  name: string;
  description: string | null;
  minPlayers: number;
  maxPlayers: number;
  isActive: boolean;
}

interface UserInfo {
  avatar: string | null;
  displayName: string;
  isGuest: boolean;
}

interface Props {
  games: Game[];
  user: UserInfo | null;
  userName: string;
}

export default function LobbyClient({ games, user, userName }: Props) {
  const { t } = useLanguage();
  const initials = (user?.displayName ?? userName ?? "?").slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-gray-950 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">{t.lobby.title}</h1>
            <p className="text-gray-400 mt-1">{t.lobby.welcome} {userName}</p>
          </div>

          <div className="flex items-center gap-4">
            <LanguageSwitcher />

            {user?.isGuest ? (
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-full bg-gray-700 flex items-center justify-center text-sm font-bold text-gray-300 ring-2 ring-gray-600">
                  {initials}
                </div>
                <span className="text-xs text-gray-500 bg-gray-800 border border-gray-700 px-2 py-0.5 rounded-full hidden sm:inline">
                  {t.lobby.guest}
                </span>
              </div>
            ) : (
              <Link href="/profile" className="flex items-center gap-2 group">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt="Profile"
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-gray-700 group-hover:ring-indigo-500 transition"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-indigo-700 flex items-center justify-center text-sm font-bold text-white ring-2 ring-gray-700 group-hover:ring-indigo-500 transition">
                    {initials}
                  </div>
                )}
                <span className="text-sm text-gray-500 group-hover:text-white transition hidden sm:inline">
                  {t.lobby.profile}
                </span>
              </Link>
            )}

            <form action="/api/auth/signout" method="POST">
              <button className="text-sm text-gray-500 hover:text-white transition">
                {t.lobby.signOut}
              </button>
            </form>
          </div>
        </div>

        {games.length === 0 ? (
          <p className="text-gray-500 text-center mt-16">{t.lobby.noGames}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {games.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
