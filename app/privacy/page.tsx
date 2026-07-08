import Link from "next/link";
import { BookIcon } from "@/components/icons";

export const metadata = {
  title: "Privacy Policy — DailyLog",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-3xl mx-auto px-6 h-16 flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-accent text-accent-foreground flex items-center justify-center">
              <BookIcon width={15} height={15} />
            </span>
            <span className="text-[15px] font-semibold text-foreground">
              DailyLog
            </span>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-14">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Privacy Policy
        </h1>
        <p className="text-sm text-muted mb-10">Last updated: 8 July 2026</p>

        <div className="space-y-8 text-[15px] leading-relaxed text-foreground">
          <p>
            DailyLog (&quot;DailyLog,&quot; &quot;we,&quot; &quot;us&quot;)
            provides a daily journal, to-do, and highlights application (the
            &quot;Service&quot;). This policy explains what information we
            collect, how we use it, and the choices you have. It applies to
            everyone who visits our website or uses the Service.
          </p>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              1. Information we collect
            </h2>
            <p className="mb-3">
              <strong>Account information.</strong> When you sign up, our
              authentication provider, Clerk, collects your email address and
              any profile information you choose to provide (such as a name
              or profile photo), along with sign-in metadata (device,
              approximate location, and timestamps) needed to keep your
              account secure.
            </p>
            <p className="mb-3">
              <strong>Content you create.</strong> Journal entries, to-dos,
              highlights, photos you attach, and any preferences you set
              (theme, timezone, language, default view). This content is
              yours; we store it so the Service can show it back to you.
            </p>
            <p>
              <strong>Billing information.</strong> If you subscribe to
              DailyLog Pro, our payment processor, Stripe, collects your
              payment card details directly. We never see or store your full
              card number. We do store your subscription status, plan, and
              renewal dates so we know what you&apos;re entitled to.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              2. How we use your information
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>To operate and maintain the Service (storing and syncing your journals, to-dos, and highlights).</li>
              <li>To process payments and manage your subscription.</li>
              <li>To communicate with you about your account, billing, or changes to the Service.</li>
              <li>To respond to feedback or support requests you send us.</li>
              <li>To keep the Service secure and prevent abuse.</li>
            </ul>
            <p className="mt-3">
              We do not sell your personal data, and we do not use the
              content of your journal entries to train any models or to
              serve you advertising.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              3. Who we share it with
            </h2>
            <p className="mb-3">
              We use a small number of third-party service providers to
              operate DailyLog. Each processes only the data needed to
              perform its function:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Clerk</strong> — authentication and account
                management.
              </li>
              <li>
                <strong>Stripe</strong> — payment processing and subscription
                billing.
              </li>
              <li>
                <strong>Supabase</strong> — database and file storage for
                your journal content and photos.
              </li>
            </ul>
            <p className="mt-3">
              These providers are contractually restricted from using your
              data for anything other than providing their service to us. We
              don&apos;t share your data with anyone else except where
              required by law, or to protect the rights, safety, and
              security of DailyLog or our users.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              4. International data transfers
            </h2>
            <p>
              DailyLog is operated from Singapore. Clerk, Stripe, and
              Supabase operate global infrastructure, which means your data
              may be processed or stored in other countries, including the
              United States. Each of these providers maintains its own
              safeguards for cross-border data transfers; you can review
              their respective privacy policies for details.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              5. Data retention and deletion
            </h2>
            <p className="mb-3">
              We retain your account and content for as long as your account
              is active. If you&apos;d like your account and all associated
              data deleted, email us at{" "}
              <a
                href="mailto:jimmylijy12@gmail.com"
                className="text-accent hover:underline"
              >
                jimmylijy12@gmail.com
              </a>{" "}
              and we&apos;ll process the request within a reasonable time.
            </p>
            <p>
              Canceling a subscription stops future billing but does not by
              itself delete your account or content — you&apos;ll keep
              access to whatever the free plan allows.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              6. Your rights
            </h2>
            <p>
              Depending on where you live, you may have rights to access,
              correct, export, or delete your personal data, or to object to
              certain processing. You can exercise most of these directly in
              Settings (updating your profile, preferences, or theme), or by
              emailing us at{" "}
              <a
                href="mailto:jimmylijy12@gmail.com"
                className="text-accent hover:underline"
              >
                jimmylijy12@gmail.com
              </a>{" "}
              for anything else, including data export or deletion requests.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              7. Children&apos;s privacy
            </h2>
            <p>
              DailyLog is not directed at children under 13, and we don&apos;t
              knowingly collect personal data from anyone under 13. If you
              believe a child has provided us with personal data, contact us
              and we&apos;ll delete it.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              8. Cookies and local storage
            </h2>
            <p>
              We use cookies and browser local storage to keep you signed in
              (via Clerk) and to remember your preferences, such as theme and
              accent color. We don&apos;t use third-party advertising or
              tracking cookies.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              9. Changes to this policy
            </h2>
            <p>
              We may update this policy from time to time. If we make
              material changes, we&apos;ll update the &quot;Last
              updated&quot; date above and, where appropriate, notify you
              directly.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              10. Contact
            </h2>
            <p>
              Questions about this policy or your data? Email{" "}
              <a
                href="mailto:jimmylijy12@gmail.com"
                className="text-accent hover:underline"
              >
                jimmylijy12@gmail.com
              </a>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
