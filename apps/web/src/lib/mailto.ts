/**
 * A typical English letter is ~1,400 characters, ~1,900 once encoded; a Hindi one is ~9,500 encoded.
 * Phone mail apps and Gmail take links far longer than this, but classic Windows Outlook cuts them at
 * about 2,083, so the click also copies the letter (see packet-view) as a backup. Past this limit (Hindi)
 * the link carries a short note instead of a letter that would be cut mid-sentence.
 */
export const MAILTO_LIMIT = 8000;

export interface MailtoInput {
  /** The company's address. Leave out when it is not known: the email app then asks the person to fill it in. */
  to?: string | undefined;
  subject: string;
  body: string;
  /** Used instead of the body when the full letter would not fit. */
  fallbackBody: string;
}

export interface Mailto {
  href: string;
  /** False when the letter was too long and `fallbackBody` is in the link instead. */
  bodyIncluded: boolean;
}

function link(to: string | undefined, subject: string, body: string): string {
  // Line breaks as CRLF: some Windows mail clients flatten a bare LF into one line.
  const text = encodeURIComponent(body.replace(/\r?\n/g, "\r\n"));
  return `mailto:${to ? encodeURIComponent(to).replace(/%40/g, "@") : ""}?subject=${encodeURIComponent(subject)}&body=${text}`;
}

export function buildMailto({ to, subject, body, fallbackBody }: MailtoInput): Mailto {
  const full = link(to, subject, body);
  if (full.length <= MAILTO_LIMIT) return { href: full, bodyIncluded: true };
  return { href: link(to, subject, fallbackBody), bodyIncluded: false };
}
