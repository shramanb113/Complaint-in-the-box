/**
 * Windows hands a mailto: link to the mail app through a call that silently drops links longer than about
 * 2,083 characters (and classic Outlook cuts them there), so a long letter would open nothing at all.
 * Stay under it; a longer letter goes on the clipboard and the link carries a short note instead.
 */
export const MAILTO_LIMIT = 1800;
/** Gmail and Outlook on the web take far longer links, but not unlimited ones: a Hindi letter can pass 13,000. */
export const WEB_COMPOSE_LIMIT = 8000;

export interface MailtoInput {
  /** The company's address. Leave out when it is not known: the person fills it in. */
  to?: string | undefined;
  subject: string;
  body: string;
  /** Used instead of the body when the full letter would not fit. */
  fallbackBody: string;
}

export interface MailLink {
  href: string;
  /** False when the letter was too long and `fallbackBody` is in the link instead. */
  bodyIncluded: boolean;
}

export interface EmailLinks {
  /** The device's own mail app. Does nothing on a computer with no mail app set up. */
  app: MailLink;
  gmail: MailLink;
  outlook: MailLink;
}

// Line breaks as CRLF: some Windows mail clients flatten a bare LF into one line.
const enc = (text: string) => encodeURIComponent(text.replace(/\r?\n/g, "\r\n"));

function fit(make: (body: string) => string, body: string, fallback: string, limit: number): MailLink {
  const full = make(body);
  return full.length <= limit ? { href: full, bodyIncluded: true } : { href: make(fallback), bodyIncluded: false };
}

export function buildEmailLinks({ to, subject, body, fallbackBody }: MailtoInput): EmailLinks {
  const toPart = to ? encodeURIComponent(to).replace(/%40/g, "@") : "";
  const s = enc(subject);
  return {
    app: fit((b) => `mailto:${toPart}?subject=${s}&body=${enc(b)}`, body, fallbackBody, MAILTO_LIMIT),
    gmail: fit((b) => `https://mail.google.com/mail/?view=cm&fs=1&to=${toPart}&su=${s}&body=${enc(b)}`, body, fallbackBody, WEB_COMPOSE_LIMIT),
    outlook: fit(
      (b) => `https://outlook.live.com/mail/0/deeplink/compose?to=${toPart}&subject=${s}&body=${enc(b)}`,
      body,
      fallbackBody,
      WEB_COMPOSE_LIMIT
    ),
  };
}

/** The mail-app link alone. */
export function buildMailto(input: MailtoInput): MailLink {
  return buildEmailLinks(input).app;
}
