import { Bug, Mail } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ContactLink } from "@/components/content/Article";
import { DEFAULT_REGION_NAME } from "@/lib/region";
import { pageMetadata } from "@/lib/seo/metadata";
import { REPOSITORY_URL } from "@/lib/site";
import waving from "@/public/characters/waving.webp";

export const metadata: Metadata = pageMetadata({
  title: "Support",
  description: "Answers to common questions about FilmList, and how to get help.",
  path: "/support",
});

const link = "font-medium underline underline-offset-4";

const QUESTIONS: { question: string; answer: ReactNode }[] = [
  {
    question: "I forgot my password. What now?",
    answer: (
      <>
        FilmList cannot send reset emails yet. Write to us from the email address of your account
        and we will help you.
      </>
    ),
  },
  {
    question: "Why can I not find a film or show?",
    answer: (
      <>
        Titles without a poster, description, date or genre are hidden. If it is missing details on{" "}
        <a className={link} href="https://www.themoviedb.org">
          TMDB
        </a>
        , anyone can add them there, and it will show up here later.
      </>
    ),
  },
  {
    question: "Why is “Where to watch” wrong?",
    answer: (
      <>
        Availability comes from JustWatch and changes often. It is currently shown for{" "}
        {DEFAULT_REGION_NAME} only.
      </>
    ),
  },
  {
    question: "Who can see my watchlist?",
    answer: (
      <>
        Only you, unless you make it public in your{" "}
        <Link className={link} href="/settings">
          settings
        </Link>
        .
      </>
    ),
  },
  {
    question: "How do I delete my account?",
    answer: (
      <>
        Open your{" "}
        <Link className={link} href="/settings">
          settings
        </Link>{" "}
        and choose “Delete my account”. The{" "}
        <Link className={link} href="/privacy#keep">
          privacy policy
        </Link>{" "}
        has the details.
      </>
    ),
  },
];

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">How can we help?</h1>
          <p className="text-muted-foreground mt-4 text-lg">
            Grab a snack. The answer may already be below.
          </p>
        </div>
        <Image
          src={waving}
          alt=""
          preload
          sizes="180px"
          className="h-36 w-auto shrink-0 drop-shadow-md sm:h-52"
        />
      </div>

      <section className="mt-10" aria-labelledby="questions">
        <h2 id="questions" className="mb-4 text-2xl font-bold tracking-tight">
          Common questions
        </h2>
        <div className="bg-card divide-y rounded-2xl border">
          {QUESTIONS.map(({ question, answer }) => (
            <details key={question} className="group px-5">
              <summary className="focus-visible:ring-ring/60 flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-md py-3 font-semibold outline-none focus-visible:ring-3 [&::-webkit-details-marker]:hidden">
                {question}
                <span
                  aria-hidden="true"
                  className="text-brand-strong text-2xl leading-none transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="text-muted-foreground pb-5 leading-relaxed">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-10" aria-labelledby="contact">
        <h2 id="contact" className="mb-4 text-2xl font-bold tracking-tight">
          Still stuck?
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="bg-card rounded-2xl border p-5">
            <Mail className="text-brand-strong size-6" aria-hidden="true" />
            <h3 className="mt-3 text-lg font-bold">Write to us</h3>
            <p className="text-muted-foreground mt-1 mb-3">
              For anything about your account or your data.
            </p>
            <ContactLink />
          </div>
          <div className="bg-card rounded-2xl border p-5">
            <Bug className="text-brand-strong size-6" aria-hidden="true" />
            <h3 className="mt-3 text-lg font-bold">Report a problem</h3>
            <p className="text-muted-foreground mt-1 mb-3">
              Issues on GitHub are public, so leave out personal details.
            </p>
            <a className={link} href={`${REPOSITORY_URL}/issues/new/choose`}>
              Open an issue
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
