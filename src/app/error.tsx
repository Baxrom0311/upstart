"use client";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-6 text-center">
      <span className="mb-4 inline-block rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-600">
        Something went wrong
      </span>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
        This page hit a snag.
      </h1>
      <p className="mt-2 max-w-sm text-sm text-neutral-500">
        {error.message || "An unexpected error occurred. Please try again."}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 rounded-full bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
      >
        Try again
      </button>
    </div>
  );
}
