import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

import { LegalPage } from "@/components/marketing/LegalPage";
import { GrievanceOfficerDetails, LEGAL_LAST_UPDATED, OperatorDetails } from "@/components/marketing/LegalDetails";
import { BUSINESS, businessMailto } from "@/lib/business";

export const metadata: Metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy Policy — Revyu",
  description:
    "What personal data Revyu collects from business owners, their customers and loyalty members, why, who processes it, and your rights under India's DPDP Act 2023.",
});

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" subtitle="How we handle your data" updated={LEGAL_LAST_UPDATED}>
      <p>
        This policy explains what personal data Revyu collects, why, who else processes it, how long we keep it and
        the rights you have under India&rsquo;s Digital Personal Data Protection Act, 2023 (&ldquo;DPDP Act&rdquo;) and
        the Information Technology Act, 2000 and its rules. We collect the minimum needed to run the product.
      </p>

      <h2>Who we are</h2>
      <OperatorDetails />
      <p>
        In this policy &ldquo;Revyu&rdquo;, &ldquo;we&rdquo; and &ldquo;us&rdquo; mean {BUSINESS.operatorName} trading
        as {BUSINESS.tradingName}. A business that uses Revyu (&ldquo;the shop&rdquo; or &ldquo;the owner&rdquo;) is
        our customer.
      </p>

      <h2>Our role</h2>
      <ul>
        <li>
          For <strong>business owners</strong> and for people who request a free gap report on our website, we decide
          why and how the data is used, so we are the Data Fiduciary.
        </li>
        <li>
          For a <strong>shop&rsquo;s own customers</strong> (people who scan its QR code, leave private feedback or
          join its loyalty programme), we process the data on the shop&rsquo;s behalf, to show it to that shop. The
          shop decides how it uses what it receives, and we act as its Data Processor.
        </li>
      </ul>

      <h2>Business owners</h2>
      <ul>
        <li>Your name, email address and phone number, used for your account, sign-in codes and service emails.</li>
        <li>
          Your business details: name, category, location, opening details, menu, links and anything else you add to
          your page.
        </li>
        <li>
          Public data about your Google listing (name, address, rating, review count, photos and similar), fetched
          through Google&rsquo;s Places API to verify your business and show your numbers.
        </li>
        <li>
          Billing records: your plan, payment status, amounts, invoices and the reference IDs our payment provider
          gives us. We never see or store your full card number, UPI PIN or bank login.
        </li>
        <li>If you order a delivered print kit: the delivery address and phone number you give for shipping.</li>
        <li>If you request a Growth service: your request, the quote, messages and files you share for the work.</li>
        <li>Staff PINs you create (stored only in hashed form) with the label you give each one.</li>
      </ul>

      <h2>Customers who scan a shop&rsquo;s QR code</h2>
      <p>
        Customers never create an account and are never asked to log in. By default we record nothing that identifies
        you: an anonymous session ID, a coarse device fingerprint (a short hash of browser type, screen size and time
        zone, used only to avoid counting the same visit twice), your star rating, the tags you tap, and anonymous
        events showing which steps of the flow were used.
      </p>
      <p>
        If you choose to send <strong>private feedback</strong>, we store your message and any contact details you
        choose to include, so the shop can read it and reply. Leaving contact details is optional.
      </p>
      <p>
        If you choose to post on Google, you write and post that review on Google yourself, under Google&rsquo;s own
        terms and privacy policy. We do not receive your Google account details and we do not check whether a review
        was published.
      </p>

      <h2>Loyalty and rewards members</h2>
      <p>
        If a shop runs a loyalty programme and you join it, you give your <strong>name and phone number</strong>. We
        store them, together with your points, badges and rewards, for that shop, and the shop can see them. A token
        saved in your browser keeps you signed in to your rewards card on that device. Joining is optional and is not
        connected to leaving a review.
      </p>

      <h2>Website visitors and gap-report requests</h2>
      <p>
        If you type your email address to receive a free gap report, we save it as a lead together with the business
        you looked up, and send you the report. We do not add it to a marketing mailing list, and you can ask us to
        delete it at any time.
      </p>
      <p>
        Like any website, our servers see your IP address. We use it for security, to apply rate limits against abuse,
        and to guess your country so prices show in the right currency. Rate-limit records are short-lived.
      </p>

      <h2>Why we use data and on what basis</h2>
      <ul>
        <li>To provide the service you signed up for, and to verify that a business is real.</li>
        <li>To take payments, issue invoices and keep the records tax and accounting law requires.</li>
        <li>To send sign-in codes, alerts (for example new private feedback) and service and billing emails.</li>
        <li>To prevent abuse, fraud and review-policy violations, and to keep the service secure.</li>
        <li>To improve the product using aggregate, anonymous usage.</li>
      </ul>
      <p>
        We process personal data with your consent, which you give when you sign up, send feedback with contact
        details, join a loyalty programme or request a report, or for legitimate uses the DPDP Act allows, such as data
        you voluntarily provide for a specific purpose and compliance with law. Where we rely on consent, you can
        withdraw it at any time by writing to us; this does not affect processing already done, and some features may
        stop working for you.
      </p>

      <h2>What we never do</h2>
      <ul>
        <li>We never sell personal data or share it with third parties for their marketing.</li>
        <li>We never store pre-written review text.</li>
        <li>We never track a customer across different businesses.</li>
        <li>We do not use advertising or cross-site tracking cookies.</li>
      </ul>

      <h2>Who processes data for us</h2>
      <p>We use these service providers, each only for the purpose listed:</p>
      <ul>
        <li>
          <strong>Razorpay</strong>: payments, UPI AutoPay and card mandates, and refunds.
        </li>
        <li>
          <strong>Google</strong>: the Places API for business listing data, and the Google review page customers post
          to.
        </li>
        <li>
          <strong>Supabase</strong>: our Postgres database, hosted in <strong>Singapore</strong>.
        </li>
        <li>
          <strong>Vercel</strong>: website and API hosting, with server functions running in India.
        </li>
        <li>
          <strong>An email delivery provider</strong> (Resend or an SMTP mail service): sign-in codes, alerts and
          service emails.
        </li>
      </ul>
      <p>
        Because our database is in Singapore and some providers operate globally, your data may be stored or processed
        outside India. We transfer data only to countries not restricted by the Government of India under the DPDP Act,
        and only to providers bound to protect it.
      </p>
      <p>
        We may also disclose data when Indian law, a court or a government authority requires it, or to protect our
        rights or someone&rsquo;s safety.
      </p>

      <h2>How long we keep it</h2>
      <ul>
        <li>Anonymous flow events: 24 months, then deleted automatically.</li>
        <li>
          Owner account and business data: while your account is open. After you close it, we delete or anonymise it
          within a reasonable time, except billing records, which we keep for as long as tax and accounting law
          requires.
        </li>
        <li>Private feedback: until the shop deletes it, the shop&rsquo;s account is closed, or you ask us to delete it.</li>
        <li>Loyalty member details: while the shop runs its programme, or until you or the shop ask us to delete them.</li>
        <li>Gap-report leads: until you ask us to delete them.</li>
      </ul>

      <h2>Security</h2>
      <p>
        Data is encrypted in transit (HTTPS) and stored with access controls. Sign-in uses one-time codes and secure,
        http-only session cookies. No system is perfectly secure; if a breach affects your personal data, we will tell
        you and the Data Protection Board of India as the law requires.
      </p>

      <h2>Your rights</h2>
      <p>Under the DPDP Act you can:</p>
      <ul>
        <li>ask for a summary of the personal data we hold about you and how we use it;</li>
        <li>ask us to correct, complete or update it;</li>
        <li>ask us to erase it, unless we must keep it by law;</li>
        <li>withdraw consent you gave earlier;</li>
        <li>nominate someone to exercise these rights for you in case of death or incapacity;</li>
        <li>raise a grievance with us, and then with the Data Protection Board of India if you are not satisfied.</li>
      </ul>
      <p>
        Write to <a href={businessMailto}>{BUSINESS.email}</a>. If your request is about private feedback or a loyalty
        membership, tell us the business name and roughly when, so we can find it. Where we hold data on a
        shop&rsquo;s behalf, we may also pass your request to that shop.
      </p>

      <h2>Cookies and browser storage</h2>
      <p>We use only what the service needs to work, and no advertising or third-party analytics trackers:</p>
      <ul>
        <li>a session cookie that keeps a business owner signed in to the dashboard;</li>
        <li>a cookie that remembers the language you chose;</li>
        <li>
          browser storage (session and local storage) that resumes the review flow if you leave and come back, keeps a
          loyalty member signed in to their rewards card, keeps admin and staff sign-ins for the open tab, and remembers
          small choices such as a dismissed banner.
        </li>
      </ul>
      <p>You can clear these in your browser at any time; you may then need to sign in again.</p>

      <h2>Children</h2>
      <p>
        Revyu is a service for businesses and is not meant for children. Business owners must be 18 or older. We do not
        knowingly collect a child&rsquo;s personal data; anyone under 18 should not leave contact details or join a
        loyalty programme without a parent&rsquo;s consent. If you believe a child has given us data, write to us and
        we will delete it.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy as the product or the law changes. The date at the top shows the latest version. If
        a change materially affects how we use your data, we will tell business owners by email before it takes effect.
      </p>

      <h2>Grievance Officer</h2>
      <GrievanceOfficerDetails />
      <p>
        You can also reach us through our <Link href="/contact">contact page</Link>.
      </p>
    </LegalPage>
  );
}
