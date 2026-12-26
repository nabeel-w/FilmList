import ShareButton from "@/components/ShareButton";
import { absoluteUrl } from "@/lib/site";
import QrCode from "./QrCode";

interface TicketLinkProps {
  code: string;
  expiresAt: Date;
  /** What accepting does, such as "become your friend". */
  effect: string;
  /** The message in the phone's share sheet. */
  message: string;
}

const expiry = new Intl.DateTimeFormat("en", { day: "numeric", month: "long", timeZone: "UTC" });

/** An invite link with every way to pass it on. */
export default function TicketLink({ code, expiresAt, effect, message }: TicketLinkProps) {
  const path = `/join/${code}`;
  const url = absoluteUrl(path);
  return (
    <>
      <p className="font-display text-xl font-bold break-words sm:text-2xl">{code}</p>
      <p className="text-muted-foreground mt-1">
        Anyone with this link can {effect} until {expiry.format(expiresAt)}.
      </p>
      <div className="mt-5">
        <ShareButton path={path} title={message} label="Send the ticket" variant="default" />
      </div>
      <details className="mt-3">
        <summary className="focus-visible:ring-ring/60 inline-flex min-h-11 cursor-pointer items-center rounded-md text-sm font-semibold outline-none focus-visible:ring-3">
          In the same room? Show a QR code
        </summary>
        <QrCode value={url} label={`QR code for ${url}`} />
      </details>
    </>
  );
}
