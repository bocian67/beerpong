"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="text-amber-500/70 hover:text-amber-400 transition-colors"
    >
      Sign out
    </button>
  );
}
