import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

import { LegalPage } from "@/components/marketing/LegalPage";
import { LEGAL_LAST_UPDATED, OperatorDetails } from "@/components/marketing/LegalDetails";
import { BUSINESS, businessMailto } from "@/lib/business";

export const metadata: Metadata = pageMetadata({
  path: "/shipping-policy",
  title: "Shipping Policy — Revyu",
  description:
    "How the Revyu print kit is shipped within India: dispatch and delivery times, tracking, and free replacement of damaged or lost kits.",
});

export default function ShippingPolicyPage() {
  return (
    <LegalPage title="Shipping Policy" subtitle="How the print kit reaches you" updated={LEGAL_LAST_UPDATED}>
      <h2>What we ship</h2>
      <p>
        The only physical product Revyu sells is the <strong>print kit</strong>: your QR code printed and delivered to
        your business. It is a one-time purchase, priced in your dashboard before you pay. The Revyu subscription is a
        digital service, so there is nothing to ship; it is available in your dashboard as soon as your business is
        verified. You can also print your QR yourself from the dashboard at no cost.
      </p>

      <h2>Who ships it</h2>
      <p>
        Print kits are sold and arranged by {BUSINESS.tradingName}, and handed to a courier or postal service for
        delivery.
      </p>
      <OperatorDetails />

      <h2>Where we ship</h2>
      <p>
        We currently deliver print kits <strong>within India only</strong>, to the business address and phone number you
        enter when you order. Please check them carefully: a kit sent to an incorrect address you gave us may need to be
        re-ordered.
      </p>

      <h2>Dispatch and delivery times</h2>
      <ul>
        <li>Your kit is usually dispatched within 3 business days of a successful payment.</li>
        <li>It is usually delivered within 7–10 business days of dispatch, depending on your location.</li>
        <li>
          Remote areas, public holidays or courier delays can occasionally take longer. We will tell you if we expect a
          delay.
        </li>
      </ul>

      <h2>Tracking</h2>
      <p>
        Once your kit is dispatched, we email you the courier name and tracking details at the email address on your
        account.
      </p>

      <h2>Shipping charges</h2>
      <p>
        Any delivery fee is shown with the kit price before you pay. There are no extra charges at your door.
      </p>

      <h2>Damaged or lost kits</h2>
      <p>
        If your kit arrives damaged or misprinted, or has not arrived after the expected delivery time, tell us within{" "}
        <strong>7 days of delivery</strong> (or of the expected delivery date, if it never arrived) and we will send a
        replacement free of charge. A photo of the damage helps us sort it out faster. If we can&rsquo;t replace it, we
        refund it in full, as set out in our <Link href="/refund-policy">Refund Policy</Link>.
      </p>

      <h2>Contact</h2>
      <p>
        For anything about a print kit order, email <a href={businessMailto}>{BUSINESS.email}</a> with your business
        name, or use our <Link href="/contact">contact page</Link>. We reply within 1 business day.
      </p>
    </LegalPage>
  );
}
