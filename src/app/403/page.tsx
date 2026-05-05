import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-5xl font-bold text-zinc-700 mb-4">403</p>
        <h1 className="text-xl font-semibold text-zinc-300 mb-2">Access Denied</h1>
        <p className="text-zinc-500 text-sm mb-6">
          You don&apos;t have the <code className="text-amber-400">beerpong-admin</code> role.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-800 text-zinc-300 rounded-lg hover:bg-zinc-700 transition-colors text-sm"
        >
          ← Back to public view
        </Link>
      </div>
    </div>
  );
}
