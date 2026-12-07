/**
 * How owners reach Revyu support. Many Android phones have no mail app set up,
 * so WhatsApp is offered too once a number is set.
 */

/** Support WhatsApp number in E.164 digits without "+" (e.g. "919999999999"). Empty hides every WhatsApp link. */
export const SUPPORT_WHATSAPP = "";

export const SUPPORT_EMAIL = "revyu.com@gmail.com";

export const supportMailto = `mailto:${SUPPORT_EMAIL}`;

/** wa.me link to support, or null while SUPPORT_WHATSAPP is unset. */
export function supportWhatsAppHref(text?: string): string | null {
  const digits = SUPPORT_WHATSAPP.replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
