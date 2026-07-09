import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/privacy",
  "/terms",
  "/api/stripe/webhook",
  "/api/stripe/prices",
  // Route-handler-generated assets (no file extension in the URL, so they
  // aren't caught by the matcher's dot-exclusion below like favicon.ico or
  // robots.txt are) -- these must be reachable with no session at all: the
  // favicon needs to load for signed-out visitors, and the OG image needs
  // to be fetchable by social/crawler bots that never have a Clerk cookie.
  "/icon",
  "/opengraph-image",
]);

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|.*\\..*).*)",
    "/(api|trpc)(.*)",
  ],
};
