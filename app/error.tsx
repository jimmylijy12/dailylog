"use client";

import { useEffect } from "react";
import Link from "next/link";
import * as Sentry from "@sentry/nextjs";
import { BookIcon } from "@/components/icons";

export default function ErrorPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
    Sentry.captureException(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
      <span className="w-10 h-10 rounded-lg bg-accent text-accent-foreground flex items-center justify-center mb-6">
        <BookIcon width={20} height={20} />
      </span>
      <h1 className="text-xl font-bold text-foreground mb-2">
        Something went wrong
      </h1>
      <p className="text-sm text-muted max-w-sm mb-8">
        This is on us, not you. Your data is safe -- try again, and if it
        keeps happening let us know.
      </p>
      <div className="flex items-center gap-3">
        <button
          onClick={() => unstable_retry()}
          className="px-5 py-2.5 rounded-lg text-sm font-medium bg-accent text-accent-foreground hover:opacity-90 transition-opacity"
        >
          Try again
        </button>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-lg text-sm font-medium text-foreground hover:bg-foreground/5 transition-colors"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
