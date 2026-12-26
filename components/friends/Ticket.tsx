import { cn } from "cn";
import Image from "next/image";
import type { ReactNode } from "react";
import { COVERS, FRIENDS } from "@/lib/profile/options";
import type { Person } from "@/lib/profile/queries";

interface TicketProps {
  /** Whose ticket it is: their friend and cover colour decorate it. */
  person: Pick<Person, "friend" | "cover">;
  heading: ReactNode;
  children: ReactNode;
  className?: string;
}

const NOTCH =
  "bg-background absolute top-full left-0 size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border";

/** A cinema ticket: the artwork above the tear line, the details below it. */
export default function Ticket({ person, heading, children, className }: TicketProps) {
  return (
    <section
      className={cn("bg-card @container relative overflow-hidden rounded-3xl border", className)}
    >
      <div
        className={cn(
          "relative flex h-48 items-center border-b-2 border-dashed border-black/25 bg-linear-to-br pl-6 @lg:h-56 @lg:pl-9",
          COVERS[person.cover].className,
        )}
      >
        <div className="relative z-10 max-w-[calc(100%-11rem)] @lg:max-w-[55%]">
          <p className="text-sm font-bold tracking-widest uppercase">Admit one</p>
          <div className="mt-2 text-2xl leading-tight font-extrabold tracking-tight break-words @lg:text-4xl">
            {heading}
          </div>
        </div>
        <div className="absolute inset-0 overflow-hidden">
          <Image
            src={FRIENDS[person.friend].art}
            alt=""
            className="absolute top-4 right-2 h-60 w-auto max-w-none @lg:right-6 @lg:h-84"
          />
        </div>
        <span className={NOTCH} />
        <span className={cn(NOTCH, "left-full")} />
      </div>
      <div className="p-6 @lg:p-9">{children}</div>
    </section>
  );
}
