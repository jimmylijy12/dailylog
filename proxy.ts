import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/privacy",
  "/terms",
  "/api/stripe/webhook",
  "/api/stripe/prices",
  // Route-handler-generated (no file extension in the URL, so it isn't
  // caught by the matcher's dot-exclusion below like favicon.ico, icon.png,
  // or robots.txt are) -- must be fetchable with no session at all, since
  // social/crawler bots that request it never have a Clerk cookie.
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
