import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { rateLimit } from "@/lib/rateLimit";

const BUCKET = "journal-images";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { userId } = await auth();
  if (!userId) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  // Generous limit -- a normal day of scrolling through journals with
  // photos can legitimately fire many of these, this is just a backstop
  // against a scripted client or retry loop.
  if (!rateLimit(`images:${userId}`, 300, 5 * 60 * 1000)) {
    return new NextResponse("Too many requests", { status: 429 });
  }

  const { path: pathSegments } = await params;
  if (pathSegments[0] !== userId) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  if (pathSegments.some((segment) => segment === ".." || segment === ".")) {
    return new NextResponse("Bad request", { status: 400 });
  }

  const storagePath = pathSegments.join("/");
  const { data, error } = await supabaseAdmin.storage
    .from(BUCKET)
    .download(storagePath);

  if (error || !data) {
    return new NextResponse("Not found", { status: 404 });
  }

  const buffer = Buffer.from(await data.arrayBuffer());
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": data.type || "image/jpeg",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
