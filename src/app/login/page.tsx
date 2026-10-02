import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function LoginPage() {
  const users = await prisma.user.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto min-h-screen max-w-2xl px-6 py-16">
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
        Sign in
      </h1>
      <p className="mt-2 text-sm text-neutral-500">
        Demo mode — pick an existing profile to sign in as, or create your own.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {users.map((u) => (
          <form key={u.id} action="/api/login" method="post">
            <input type="hidden" name="userId" value={u.id} />
            <button
              type="submit"
              className="flex w-full flex-col items-center gap-2 rounded-xl border border-neutral-200 bg-white p-4 text-center transition-colors hover:border-blue-400 hover:bg-blue-50"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
                {u.name.slice(0, 1)}
              </span>
              <span className="text-sm font-medium text-neutral-800">
                {u.name}
              </span>
              <span className="text-xs text-neutral-400">@{u.nickname}</span>
              {u.role === "moderator" && (
                <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] font-medium text-white">
                  Moderator
                </span>
              )}
            </button>
          </form>
        ))}
      </div>

      <div className="mt-10 border-t border-neutral-200 pt-6 text-center">
        <p className="text-sm text-neutral-500">New to UpStart?</p>
        <Link
          href="/onboarding"
          className="mt-2 inline-block rounded-full bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          Build your startup journey →
        </Link>
      </div>
    </div>
  );
}
