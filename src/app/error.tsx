"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-6 py-16">
      <h1 className="text-2xl font-semibold">The desk could not load</h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        If this is a fresh checkout, create the database and seed it, then try again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 inline-flex h-9 cursor-pointer items-center rounded-md bg-teal px-3 text-sm font-medium text-white"
      >
        Try again
      </button>
    </div>
  );
}
