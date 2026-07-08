import Link from "next/link";
import { BookIcon } from "@/components/icons";

export const metadata = {
  title: "Terms of Service — DailyLog",
};

export default function TermsPage() {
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
          Terms of Service
        </h1>
        <p className="text-sm text-muted mb-10">Last updated: 8 July 2026</p>

        <div className="space-y-8 text-[15px] leading-relaxed text-foreground">
          <p>
            These Terms of Service (&quot;Terms&quot;) govern your access to
            and use of DailyLog (the &quot;Service&quot;). By creating an
            account or using the Service, you agree to these Terms. If you
            don&apos;t agree, please don&apos;t use the Service.
          </p>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              1. Who can use DailyLog
            </h2>
            <p>
              You must be at least 13 years old to use DailyLog. By using the
              Service, you confirm that you meet this requirement and that
              any information you provide during sign-up is accurate.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              2. Your account
            </h2>
            <p>
              You&apos;re responsible for maintaining the security of your
              account and for all activity that happens under it. Let us
              know right away if you suspect unauthorized access. Sign-in is
              handled by our authentication provider, Clerk, on our behalf.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              3. Free trial and subscriptions
            </h2>
            <p className="mb-3">
              New accounts get 24 hours of full access to the Service at no
              charge. After the trial ends, continued use requires a
              DailyLog Pro subscription, billed monthly or yearly at the
              price shown at checkout. Prices are subject to change with
              notice for future billing periods.
            </p>
            <p className="mb-3">
              Subscriptions renew automatically until canceled. You can
              cancel anytime from Settings → Billing, which opens Stripe&apos;s
              secure billing portal; cancellation takes effect at the end of
              your current billing period, and you won&apos;t be charged
              again after that. Except where required by law, payments are
              non-refundable, including for partial billing periods.
            </p>
            <p>
              All payments are processed by Stripe. We don&apos;t store your
              full payment card details.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              4. Your content
            </h2>
            <p className="mb-3">
              Everything you create in DailyLog — journal entries, to-dos,
              highlights, and photos — is yours. We claim no ownership over
              it. We store and process it solely to provide the Service to
              you, as described in our{" "}
              <Link href="/privacy" className="text-accent hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
            <p>
              You&apos;re responsible for the content you create and for
              making sure you have the right to store anything you upload
              (such as photos).
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              5. Acceptable use
            </h2>
            <p className="mb-2">You agree not to:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Use the Service for anything unlawful, or to store or share content that infringes someone else&apos;s rights.</li>
              <li>Attempt to bypass the Service&apos;s access controls, including the trial or subscription requirement.</li>
              <li>Interfere with or disrupt the Service, or attempt to access other users&apos; accounts or data.</li>
              <li>Use automated means to access the Service outside of normal use, including scraping or abusive request volumes.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              6. Termination
            </h2>
            <p>
              You can stop using the Service and cancel your subscription at
              any time. We may suspend or terminate accounts that violate
              these Terms, or that we reasonably believe pose a security risk
              to the Service or other users. Where practical, we&apos;ll give
              you notice first.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              7. Service &quot;as is&quot;
            </h2>
            <p>
              DailyLog is provided &quot;as is,&quot; without warranties of
              any kind, express or implied. We don&apos;t guarantee the
              Service will be uninterrupted, error-free, or available at all
              times. To the fullest extent permitted by law, we aren&apos;t
              liable for indirect, incidental, or consequential damages
              arising from your use of the Service. Nothing in these Terms
              limits liability that can&apos;t be limited under applicable
              law.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              8. Changes to these Terms
            </h2>
            <p>
              We may update these Terms from time to time. If we make
              material changes, we&apos;ll update the &quot;Last
              updated&quot; date above and, where appropriate, notify you
              directly. Continuing to use the Service after changes take
              effect means you accept the updated Terms.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              9. Governing law
            </h2>
            <p>
              These Terms are governed by the laws of Singapore, without
              regard to its conflict-of-law principles.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground mb-3">
              10. Contact
            </h2>
            <p>
              Questions about these Terms? Email{" "}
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
