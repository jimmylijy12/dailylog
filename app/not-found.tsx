import Link from "next/link";
import { BookIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
      <span className="w-10 h-10 rounded-lg bg-accent text-accent-foreground flex items-center justify-center mb-6">
        <BookIcon width={20} height={20} />
      </span>
      <h1 className="text-xl font-bold text-foreground mb-2">Page not found</h1>
      <p className="text-sm text-muted max-w-sm mb-8">
        That page doesn&apos;t exist, or it moved.
      </p>
      <Link
        href="/"
        className="px-5 py-2.5 rounded-lg text-sm font-medium bg-accent text-accent-foreground hover:opacity-90 transition-opacity"
      >
        Go home
      </Link>
    </div>
  );
}
