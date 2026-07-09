import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  /* config options here */
};

export default withSentryConfig(nextConfig, {
  // No org/project/authToken set -- error reporting works via the DSN alone
  // (see instrumentation-client.ts / sentry.server.config.ts). Add those
  // plus a SENTRY_AUTH_TOKEN later to enable source map upload for
  // readable stack traces in the Sentry dashboard.
  silent: true,
});
