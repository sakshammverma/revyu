import { BUSINESS, businessTelHref } from "@/lib/business";

/** Date shown on every legal page. Change it whenever a policy's substance changes. */
export const LEGAL_LAST_UPDATED = "7 December 2026";

const mailto = (email: string) => <a href={`mailto:${email}`}>{email}</a>;

/**
 * Who runs Revyu. Address and phone render only once they are set in
 * src/lib/business.ts. Plain elements, so LegalPage's prose styles apply.
 */
export function OperatorDetails() {
  const tel = businessTelHref();
  return (
    <ul>
      <li>
        Operated by <strong>{BUSINESS.operatorName}</strong>, a {BUSINESS.entityType} based in {BUSINESS.country},
        trading as &ldquo;{BUSINESS.tradingName}&rdquo;.
      </li>
      <li>Email: {mailto(BUSINESS.email)}</li>
      {BUSINESS.address ? <li>Address: {BUSINESS.address}</li> : null}
      {BUSINESS.phone && tel ? (
        <li>
          Phone: <a href={tel}>{BUSINESS.phone}</a>
        </li>
      ) : null}
    </ul>
  );
}

/** Grievance Officer block (IT Rules 2021, DPDP Act 2023). */
export function GrievanceOfficerDetails() {
  const g = BUSINESS.grievanceOfficer;
  return (
    <>
      <p>
        If you have a complaint about Revyu, about how we handle personal data, or about content on the service,
        write to our Grievance Officer:
      </p>
      <ul>
        <li>
          Name: <strong>{g.name}</strong>
        </li>
        <li>Email: {mailto(g.email)}</li>
      </ul>
      <p>
        We acknowledge every complaint within {g.acknowledgeWithin} and aim to resolve it within {g.resolveWithin} of
        receiving it.
      </p>
    </>
  );
}
