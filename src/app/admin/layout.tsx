import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { SignOutButton } from "@/components/admin/SignOutButton";
import type { ReactNode } from "react";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);

  return (
    <div>
      {/* Admin banner */}
      <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-1.5 flex items-center justify-between text-xs text-amber-400">
        <span className="font-medium">
          Admin mode
          {session?.user?.name && (
            <span className="text-amber-500/60 font-normal ml-1">· {session.user.name}</span>
          )}
        </span>
        <SignOutButton />
      </div>
      {children}
    </div>
  );
}
