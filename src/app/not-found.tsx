import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-6 py-16">
      <h1 className="text-2xl font-semibold">Not on this desk</h1>
      <p className="mt-2 text-sm leading-6 text-muted">That ticket or article is not in the local database.</p>
      <Link href="/inbox" className="mt-4 inline-block text-sm text-teal hover:underline">
        Back to the queue
      </Link>
    </div>
  );
}
