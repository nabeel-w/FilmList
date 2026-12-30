"use client";

import { Analytics, type BeforeSend } from "@vercel/analytics/next";
import { redactUrl } from "@/lib/analytics";

const redact: BeforeSend = (event) => ({ ...event, url: redactUrl(event.url) });

/** Counts page views for the Analytics tab on Vercel. */
export default function VisitCounter() {
  return <Analytics beforeSend={redact} />;
}
