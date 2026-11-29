import type { Bank } from "@/lib/fraud/banks";

/** The bank's own nodal-officer address, shown only where we have one read off the bank's published page. */
export function BankNodal({ bank, title, body }: { bank: Bank; title: string; body: string }) {
  if (!bank.nodalEmail) return null;
  return (
    <section className="rounded-card border-[3px] border-ink p-5 shadow-hard">
      <h2 className="mb-2 font-display text-2xl font-extrabold tracking-tight">{title}</h2>
      <p className="text-base font-medium">{body}</p>
      <p className="mt-2 break-all text-base font-extrabold">{bank.nodalEmail}</p>
    </section>
  );
}
