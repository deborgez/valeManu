"use client";

import { signOut } from "next-auth/react";

export default function BotaoSair({ children }: { children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => signOut({ redirectTo: "/login" })}
      title="Sair"
      aria-label="Sair"
      className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-red-600 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-red-400"
    >
      {children}
    </button>
  );
}
