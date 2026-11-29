"use client";

import { Button } from "@nyaypatra/ui";
import type { EmailLinks } from "@/lib/mailto";

export type EmailTarget = "app" | "gmail" | "outlook";

/**
 * Three ways to start the email. A computer with no mail app set up does nothing on a mailto: link,
 * so Gmail and Outlook on the web sit next to it. `onOpen` runs first (it copies the letter as a backup).
 */
export function EmailButtons({
  links,
  labels,
  onOpen,
}: {
  links: EmailLinks;
  labels: Record<EmailTarget, string>;
  onOpen: (target: EmailTarget) => void;
}) {
  const web = { target: "_blank", rel: "noopener noreferrer" } as const;
  return (
    <>
      <Button asChild variant="secondary">
        <a href={links.app.href} onClick={() => onOpen("app")}>
          {labels.app}
        </a>
      </Button>
      <Button asChild variant="secondary">
        <a href={links.gmail.href} {...web} onClick={() => onOpen("gmail")}>
          {labels.gmail}
        </a>
      </Button>
      <Button asChild variant="secondary">
        <a href={links.outlook.href} {...web} onClick={() => onOpen("outlook")}>
          {labels.outlook}
        </a>
      </Button>
    </>
  );
}
