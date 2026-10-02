import Link from "next/link";
import { getCurrentUser } from "@/lib/session";

export default async function LandingPage() {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white px-6 text-center">
      <span className="mb-6 inline-block rounded-full bg-blue-600 px-3 py-1 text-xs font-medium text-white">
        School 21 Startup Ecosystem
      </span>
      <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl">
        UpStart
      </h1>
      <p className="mt-4 max-w-xl text-lg text-neutral-500">
        Discover the people building the future at School 21 — who they are,
        what they&apos;re building, and where their startup is going.
      </p>

      <div className="mt-10 flex gap-3">
        {user ? (
          <Link
            href="/dashboard"
            className="rounded-full bg-blue-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            Go to Dashboard →
          </Link>
        ) : (
          <>
            <Link
              href="/onboarding"
              className="rounded-full bg-blue-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
              Build your startup journey →
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-neutral-300 px-6 py-3 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50"
            >
              I already have a profile
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
