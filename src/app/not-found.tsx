import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="text-3xl font-semibold text-violet-50">Page not found</h1>
      <p className="mt-3 text-violet-200">
        This page is unavailable or you do not have access.
      </p>
      <Link
        href="/"
        className="mt-6 rounded bg-violet-700 px-4 py-2 font-medium text-white hover:bg-violet-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
      >
        Go to Cleotri
      </Link>
    </main>
  );
}
