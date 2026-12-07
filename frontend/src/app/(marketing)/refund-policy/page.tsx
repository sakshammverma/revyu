import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

import { LegalPage } from "@/components/marketing/LegalPage";
import { LEGAL_LAST_UPDATED } from "@/components/marketing/LegalDetails";
import { BUSINESS, businessMailto } from "@/lib/business";

export const metadata: Metadata = pageMetadata({
  path: "/refund-policy",
  title: "Refund Policy — Revyu",
  description:
    "When you pay, when you do not, and how refunds work for the Revyu subscription, the print kit and Growth services.",
});

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Refund Policy"
      subtitle="When you pay, when you don’t, and how refunds work"
      updated={LEGAL_LAST_UPDATED}
    >
      <p>
        This policy covers the three things you can pay Revyu for: the subscription, the delivered print kit and
        Growth services. Prices are shown before you pay, on our <Link href="/pricing">pricing page</Link> or in your
        dashboard.
      </p>

      <h2>Free trial</h2>
      <p>
        You set up autopay at signup, but nothing is charged until your 15-day trial ends, and the trial only starts
        once we verify your business. Cancel before the trial ends and you pay nothing, so there is nothing to refund.
      </p>

      <h2>Signup rejected or unverifiable</h2>
      <p>
        If we cannot confirm your business against Google&rsquo;s records — for example, we can&rsquo;t locate it on
        Google Places, or the details don&rsquo;t line up — your outlet is rejected, any autopay mandate is cancelled
        and you pay nothing. If any payment was taken, you receive a full refund to your original payment method within
        5–7 business days.
      </p>

      <h2>Cancelling an active subscription</h2>
      <p>
        You can cancel at any time from the Billing page in your dashboard. Cancellation takes effect at the end of
        your current billing period: your access continues until then and you are not charged again. We don&rsquo;t
        refund the remainder of a monthly or annual period already paid for.
      </p>

      <h2>Charged in error</h2>
      <p>
        If you were charged twice, charged after you cancelled, or charged the wrong amount, tell us and we will refund
        the incorrect charge in full.
      </p>

      <h2>Failed payments</h2>
      <p>
        If a recurring payment fails, you get a 7-day grace period with your QR fully live while we retry. This
        isn&rsquo;t a refund scenario — no charge succeeded, so there&rsquo;s nothing to refund.
      </p>

      <h2>Print kit</h2>
      <ul>
        <li>
          <strong>Before dispatch:</strong> you can cancel a print kit order for a full refund any time before it is
          dispatched.
        </li>
        <li>
          <strong>After dispatch:</strong> the kit is printed for your business, so it can&rsquo;t be returned for a
          refund once dispatched.
        </li>
        <li>
          <strong>Damaged or lost:</strong> we replace it free of charge, as set out in our{" "}
          <Link href="/shipping-policy">Shipping Policy</Link>. If we cannot replace it, we refund it in full.
        </li>
      </ul>
      <p>Printing the QR yourself from the dashboard is free, so there is nothing to refund.</p>

      <h2>Growth services</h2>
      <ul>
        <li>
          <strong>Before work starts:</strong> if you cancel after accepting and paying a quote but before we start the
          work, you get a full refund.
        </li>
        <li>
          <strong>After work starts:</strong> we may refund, at our discretion, a pro-rata share for milestones in the
          quote that have not been delivered. Work already delivered is not refunded.
        </li>
        <li>
          <strong>If we can&rsquo;t deliver:</strong> if we cannot complete what the quote describes, we refund the
          part not delivered.
        </li>
      </ul>

      <h2>How to request a refund</h2>
      <p>
        Email <a href={businessMailto}>{BUSINESS.email}</a> or use our <Link href="/contact">contact page</Link>, with
        your business name, what you paid for and the payment date. We reply within 1 business day. Approved refunds go
        back to your original payment method and usually arrive within 5–7 business days, depending on your bank.
      </p>
    </LegalPage>
  );
}
