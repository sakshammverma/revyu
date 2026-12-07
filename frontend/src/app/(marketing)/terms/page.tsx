import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

import { LegalPage } from "@/components/marketing/LegalPage";
import { GrievanceOfficerDetails, LEGAL_LAST_UPDATED, OperatorDetails } from "@/components/marketing/LegalDetails";
import { BUSINESS, businessMailto } from "@/lib/business";

export const metadata: Metadata = pageMetadata({
  path: "/terms",
  title: "Terms of Service — Revyu",
  description:
    "The terms for using Revyu: who runs it, the trial and subscription, cancellation, acceptable use under Google's review policies, liability and governing law.",
});

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated={LEGAL_LAST_UPDATED}>
      <p>
        These terms govern your use of Revyu as a business owner (&ldquo;you&rdquo;). By signing up or using the
        service you agree to them, to our <Link href="/privacy">Privacy Policy</Link>, our{" "}
        <Link href="/refund-policy">Refund Policy</Link> and our <Link href="/shipping-policy">Shipping Policy</Link>.
      </p>

      <h2>Who we are</h2>
      <OperatorDetails />
      <p>
        &ldquo;Revyu&rdquo;, &ldquo;we&rdquo; and &ldquo;us&rdquo; mean {BUSINESS.operatorName} trading as{" "}
        {BUSINESS.tradingName}.
      </p>

      <h2>Eligibility</h2>
      <p>
        You must be at least 18, able to enter a binding contract under Indian law, and the owner of the business you
        sign up, or authorised by its owner. Revyu is for businesses, not for personal or household use. The details
        you give at signup must be true, and you are responsible for activity under your account and for keeping your
        sign-in codes and staff PINs private.
      </p>

      <h2>The service</h2>
      <p>
        Revyu provides a QR code and a mobile web flow that helps your customers write and post their own Google
        reviews, plus an owner dashboard and optional features such as private feedback, a business page and a loyalty
        programme. You are responsible for placing the QR code where your customers can find it, and for the accuracy
        of the business details you provide. We may also sell a delivered print kit and quoted Growth services
        (website, video, content, Instagram, WhatsApp automation), each described and priced before you pay.
      </p>

      <h2>What we don&rsquo;t guarantee</h2>
      <ul>
        <li>A specific number of reviews.</li>
        <li>An improvement in your star rating.</li>
        <li>An improvement in your search ranking.</li>
        <li>That any given review is actually published — Google&rsquo;s review form is outside our control.</li>
      </ul>
      <p>
        We work to keep Revyu available and correct, but the service is provided &ldquo;as is&rdquo; and may sometimes
        be unavailable, for example during maintenance or when Google, our payment provider or our hosts have an
        outage.
      </p>

      <h2>Free trial</h2>
      <p>
        New accounts get a 15-day free trial, which starts once we verify your business against its Google listing. You
        set up autopay (UPI AutoPay or a card) at signup, but nothing is charged during the trial. If no payment is in
        place when the trial ends, your dashboard locks until you pay; your QR keeps collecting for a limited number of
        further completed reviews (currently 10) and then pauses until you pay. If you cancel before the trial ends,
        you pay nothing.
      </p>

      <h2>Subscription, prices and auto-renewal</h2>
      <p>
        Paid plans are billed monthly or annually, as you choose, at the price shown for your country on our{" "}
        <Link href="/pricing">pricing page</Link> when you subscribe, plus any applicable taxes. Your subscription
        renews automatically at the end of each billing period and is charged to the payment method you authorised,
        through our payment provider Razorpay, until you cancel. If we change a price, we will tell you by email before
        it applies to your next renewal, and you can cancel before then.
      </p>
      <p>
        If a recurring payment fails, you get a 7-day grace period with the flow fully live while the payment is
        retried. If it is still unpaid after that, your QR pauses collection until you pay.
      </p>

      <h2>Cancellation</h2>
      <p>
        You can cancel any time from the Billing page in your dashboard. Your access continues to the end of the period
        you have already paid for, and then the subscription ends and is not renewed. We do not refund partial periods
        except as our <Link href="/refund-policy">Refund Policy</Link> says. After it ends, your QR still opens for
        anyone who scans it, but it stops collecting reviews.
      </p>

      <h2>Acceptable use and Google&rsquo;s review policies</h2>
      <p>
        You must use Revyu in line with Google&rsquo;s policies for reviews and Business Profiles, and with the law. In
        particular you must not:
      </p>
      <ul>
        <li>
          offer or give a reward, discount, freebie, loyalty points or any other incentive in exchange for a review, at
          any rating;
        </li>
        <li>
          show the Google review option only to satisfied customers, or steer unhappy customers away from it (review
          gating);
        </li>
        <li>write reviews for customers, post reviews yourself, or ask staff, friends or family to post fake reviews;</li>
        <li>pressure customers into reviewing, or tell them what to write;</li>
        <li>
          use customer contact details, loyalty member data or private feedback for anything other than serving that
          customer, or in breach of data protection law;
        </li>
        <li>
          misuse the service: attempt to break or overload it, access other accounts, resell it, or upload unlawful,
          infringing or misleading content.
        </li>
      </ul>
      <p>
        Revyu is built not to do these things for you. If you do them anyway, you are responsible for the
        consequences to your Google Business Profile.
      </p>

      <h2>Your content</h2>
      <p>
        You keep ownership of the business details, photos, menus and other content you upload. You give us permission
        to host, display and process it only to run the service for you. You confirm you have the right to use it.
      </p>

      <h2>Suspension and termination by us</h2>
      <p>
        We may suspend or close your account if you breach these terms (including the review rules above), do not pay,
        give false business details, or if we are required to by law. Where reasonable we will warn you first and give
        you a chance to fix the problem. Fees already paid for a period in which you breached these terms are not
        refunded.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        To the extent the law allows, we are not liable for indirect or consequential losses, such as lost profits,
        lost business or loss of reputation, or for actions Google takes on your Business Profile. Our total liability
        to you for any claim arising from the service is limited to the fees you paid us in the 3 months before the
        event that caused the claim. Nothing in these terms limits liability that cannot be limited under Indian law.
      </p>

      <h2>Changes to these terms</h2>
      <p>
        We may update these terms as the product or the law changes. The date at the top shows the latest version. We
        will email you before a material change takes effect; if you keep using Revyu after that, the new terms apply.
        If you do not agree, you can cancel.
      </p>

      <h2>Governing law and disputes</h2>
      <p>
        These terms are governed by the laws of {BUSINESS.jurisdiction}. Please contact us first so we can try to
        resolve any dispute informally. Otherwise, disputes are subject to the jurisdiction of the competent courts in{" "}
        {BUSINESS.jurisdiction}.
      </p>

      <h2>Contact and grievances</h2>
      <p>
        Questions about these terms: <a href={businessMailto}>{BUSINESS.email}</a> or our{" "}
        <Link href="/contact">contact page</Link>.
      </p>
      <GrievanceOfficerDetails />
    </LegalPage>
  );
}
