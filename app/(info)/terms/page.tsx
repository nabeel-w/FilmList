import type { Metadata } from "next";
import Link from "next/link";
import Article, { ArticleSection, BulletList, ContactLink } from "@/components/content/Article";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Terms of use",
  description: "The simple rules for using FilmList.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <Article
      title="Terms of use"
      updated="26 December 2026"
      intro="FilmList is a free, open source project. By using it, you agree to these simple rules."
    >
      <ArticleSection id="account" heading="Your account">
        <BulletList>
          <li>Give an email address that is yours, and keep your password to yourself.</li>
          <li>You need to be at least 13, or old enough to use online services in your country.</li>
          <li>
            You can stop using FilmList and delete your account at any time in the settings. What
            happens to your data is in the{" "}
            <Link className="underline underline-offset-4" href="/privacy">
              privacy policy
            </Link>
            .
          </li>
        </BulletList>
      </ArticleSection>

      <ArticleSection id="behaviour" heading="Be a good guest">
        <BulletList>
          <li>Do not pretend to be someone else, or use a username meant to insult or harass.</li>
          <li>Do not try to get into other accounts, overload the site or collect data in bulk.</li>
          <li>Only upload pictures you may use, and nothing illegal, hateful or sexual.</li>
          <li>We can remove content and accounts that break these rules.</li>
        </BulletList>
      </ArticleSection>

      <ArticleSection id="data" heading="Film and TV information">
        <p>
          Titles, images and ratings come from TMDB, and streaming availability from JustWatch. They
          can be wrong or out of date, so check with the streaming service before you pay for
          anything. Posters and other artwork belong to their owners. FilmList does not stream or
          host any films or shows.
        </p>
      </ArticleSection>

      <ArticleSection id="service" heading="What to expect">
        <p>
          We do our best, but FilmList is provided as it is, without a guarantee that it will always
          be available or free of errors. As far as the law allows, we are not liable for losses
          that come from using it. Nothing here limits rights you have by law.
        </p>
      </ArticleSection>

      <ArticleSection id="contact" heading="Changes and contact">
        <p>
          If these terms change, we update the date at the top. Questions are welcome at{" "}
          <ContactLink />.
        </p>
      </ArticleSection>
    </Article>
  );
}
