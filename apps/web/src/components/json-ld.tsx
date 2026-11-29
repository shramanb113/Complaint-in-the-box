/** Structured data for search engines and AI assistants. A data block, not a script that runs, so the CSP does not need a nonce for it. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // "<" is escaped so no text in the data can close the tag early.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
