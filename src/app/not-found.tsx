import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-6 text-center">
      <span className="mb-4 inline-block rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-500">
        404
      </span>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
        We couldn&apos;t find that page.
      </h1>
      <p className="mt-2 max-w-sm text-sm text-neutral-500">
        The startup or profile you&apos;re looking for may have moved, or the
        link is incorrect.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 rounded-full bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
