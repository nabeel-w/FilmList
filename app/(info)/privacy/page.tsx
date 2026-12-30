import type { Metadata } from "next";
import Link from "next/link";
import Article, { ArticleSection, BulletList, ContactLink } from "@/components/content/Article";
import { pageMetadata } from "@/lib/seo/metadata";
import { REPOSITORY_URL } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Privacy policy",
  description:
    "What FilmList stores about you, why, who processes it, and how to get a copy or have it deleted.",
  path: "/privacy",
});

const link = "underline underline-offset-4";

/** Every statement here must match the code. Update it together with any change to what is stored. */
export default function PrivacyPage() {
  return (
    <Article
      title="Privacy policy"
      updated="30 December 2026"
      intro="The short version: you can explore FilmList without an account. If you create one, we store what is needed to sign you in and keep your watchlist. No ads, no tracking across other sites, and we never sell your data."
    >
      <ArticleSection id="who" heading="Who runs FilmList">
        <p>
          FilmList is run by Nabeel Wasif, who is responsible for the data described here. Write to{" "}
          <ContactLink /> with any question or request. The{" "}
          <a className={link} href={REPOSITORY_URL}>
            source code
          </a>{" "}
          is public, so you can check how it works.
        </p>
      </ArticleSection>
      <ArticleSection id="what" heading="What we store">
        <p>Without an account, we do not store a profile of you. With an account, we store:</p>
        <BulletList>
          <li>
            <strong>Your account:</strong> name, email address and, if you choose one, a username.
            With Google sign-in, also your Google account ID and the address of your Google picture.
          </li>
          <li>
            <strong>Your profile:</strong> what you add yourself, such as a picture, a bio, colours
            and your country. Uploaded pictures are redrawn, which removes hidden data such as the
            location, and the original is deleted.
          </li>
          <li>
            <strong>Your password,</strong> if you use one, only as a scrypt hash. We cannot read
            it.
          </li>
          <li>
            <strong>Your friends:</strong> friend requests, friendships and your invite link.
          </li>
          <li>
            <strong>Your lists:</strong> their name, description, cover, members and titles, and who
            added each title.
          </li>
          <li>
            <strong>Your watchlist:</strong> the titles you save, their status, your favourites, and
            when you added them.
          </li>
          <li>
            <strong>Sign-in sessions:</strong> when each one started and ends, with the IP address
            and browser it was used from.
          </li>
        </BulletList>
        <p>
          To stop abuse such as password guessing, we also count sign-in requests per IP address,
          whether or not you have an account.
        </p>
        <p>
          We also count visits, with or without an account, using Vercel Web Analytics. For each
          page view it records the time, the page, the website you came from, your approximate
          location (country, region and city), and your browser, operating system and kind of
          device. It does not record your name, account or IP address. To tell visitors apart, it
          uses a code calculated from the request, which is discarded after 24 hours. We remove
          invite codes, usernames, list addresses and search words before anything is sent.
        </p>
      </ArticleSection>

      <ArticleSection id="google" heading="Google user data">
        <p>
          Signing in with Google is optional. This section describes how FilmList accesses, uses,
          stores, shares, protects and deletes Google user data if you choose it.
        </p>
        <h3 className="text-lg font-semibold">What we access</h3>
        <p>
          We ask Google only for your basic profile: your name, your email address and whether
          Google has verified it, your profile picture, and the ID of your Google account. We cannot
          see your Google password, contacts, files, calendar or email, and we never ask for access
          to them.
        </p>
        <h3 className="text-lg font-semibold">How we use it</h3>
        <BulletList>
          <li>The account ID and email address, to create your account and to sign you in.</li>
          <li>
            Your name and picture, to show who you are in FilmList: to you, your friends and members
            of your lists, to people who open your invite links, and on your public profile if you
            choose a username.
          </li>
        </BulletList>
        <p>
          We use Google user data only for these features. We do not use it for advertising,
          profiling, credit decisions or training AI models.
        </p>
        <h3 className="text-lg font-semibold">What we store</h3>
        <p>
          We store your name, email address, Google account ID and the address of your Google
          picture in our database. The picture itself stays with Google. We do not store the access
          tokens Google issues: they are used once, to confirm who you are, and then discarded.
        </p>
        <h3 className="text-lg font-semibold">Who we share it with</h3>
        <p>
          We do not sell Google user data or pass it to advertisers or data brokers. Only the
          companies that run the site for us process it: Vercel, which hosts the site, and Neon,
          which hosts the database. Other people see only your name and picture, as described above,
          and never your email address. We would disclose data to authorities only if the law
          requires it.
        </p>
        <h3 className="text-lg font-semibold">How long we keep it, and how to delete it</h3>
        <p>
          We keep it for as long as you have an account. You can change your name and remove your
          picture at any time in the{" "}
          <Link className={link} href="/settings">
            settings
          </Link>
          . Choosing “Delete my account” there deletes all of it at once. You can also write to{" "}
          <ContactLink /> and ask us to do it. To stop FilmList from using your Google Account to
          sign you in, remove it in your{" "}
          <a className={link} href="https://myaccount.google.com/connections">
            Google Account
          </a>
          . That alone does not delete your FilmList account.
        </p>
        <p>
          FilmList&apos;s use and transfer of information received from Google APIs adheres to the{" "}
          <a
            className={link}
            href="https://developers.google.com/terms/api-services-user-data-policy"
          >
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements.
        </p>
      </ArticleSection>

      <ArticleSection id="protection" heading="How we protect your data">
        <BulletList>
          <li>
            Connections are encrypted: between your browser and FilmList, and between FilmList and
            its database.
          </li>
          <li>
            Uploaded pictures are encrypted where they are stored, and have no public address. We
            check who is asking before we send one.
          </li>
          <li>
            Passwords are stored only as a hash. The cookie that keeps you signed in cannot be read
            by scripts on the page.
          </li>
          <li>
            Private watchlists and lists are checked on our server each time, not just hidden on the
            page.
          </li>
          <li>Repeated sign-in attempts and wrong invite codes are limited.</li>
        </BulletList>
        <p>
          No service can promise perfect security. If a breach puts your data at risk, we will tell
          you and the authorities, as the law requires.
        </p>
      </ArticleSection>

      <ArticleSection id="public" heading="What other people can see">
        <p>
          If you have a username, your profile page is public: anyone can see your name, username,
          picture, bio, colours and chosen character. Without a username there is no page.
        </p>
        <p>
          Your watchlist is private unless you make it public in the settings. While it is public,
          your friends also see the titles you saved or watched lately on their home page. While it
          is private, other people see an empty one. Your email address is never shown to anyone.
          Profile pages ask search engines not to list them.
        </p>
        <p>
          Your friends see your name and picture even without a username. Anyone who opens your
          invite link sees your name, picture and chosen character. A link works for 7 days, and you
          can turn it off earlier. Nobody else can see who your friends are.
        </p>
        <p>
          Only its members can open a list. They see each other’s name and picture, and who added
          each title. Anyone who opens a list’s invite link sees its name, colour and character, and
          the name and picture of its owner. If you delete your account, lists you share go to
          another member, and titles you added stay without your name.
        </p>
      </ArticleSection>
      <ArticleSection id="why" heading="Why we use it">
        <BulletList>
          <li>To provide your account and watchlist, which is what you ask for by signing up.</li>
          <li>To keep accounts and the site secure, which is in everyone&apos;s interest.</li>
          <li>To see which pages are used, so that we can improve them.</li>
        </BulletList>
        <p>We do not use your data for advertising, profiling or training AI models.</p>
      </ArticleSection>
      <ArticleSection id="cookies" heading="Cookies">
        <p>
          We only use cookies the site needs: one that keeps you signed in, short-lived ones during
          a Google sign-in, and one that remembers your country if you choose it without an account.
          There are no analytics or advertising cookies, so there is no cookie banner.
        </p>
      </ArticleSection>
      <ArticleSection id="services" heading="Services that help us">
        <BulletList>
          <li>
            <strong>Vercel</strong> hosts the site. It processes technical data such as IP addresses
            to deliver pages, and stores uploaded pictures, in Frankfurt, Germany. It also counts
            visits for us, as described above.
          </li>
          <li>
            <strong>Neon</strong> hosts the database, in Frankfurt, Germany.
          </li>
          <li>
            <strong>Google</strong> confirms who you are if you use Google sign-in. Your Google
            picture is loaded from Google.
          </li>
          <li>
            <strong>TMDB</strong> provides film and TV data. Our server sends it the words you
            search for, without your name, account or IP address.
          </li>
          <li>
            <strong>OpenAI</strong> picks suggestions, only if you turn on “Suggestions picked by
            AI” in the settings. It then receives the names, kinds, years, genres and statuses of
            titles on your watchlist. It never receives your name, email address, friends or any
            Google user data. OpenAI handles what it receives under its own privacy policy. Turning
            this off deletes the suggestions here.
          </li>
        </BulletList>
        <p>
          Some of these companies may process data outside your country. Links to trailers, TMDB and
          JustWatch open their own sites, which have their own policies.
        </p>
      </ArticleSection>
      <ArticleSection id="keep" heading="How long we keep it">
        <p>
          We keep your account until you delete it, which you can do yourself in the settings. That
          also deletes your profile, picture, watchlist, lists that only you are on, friendships and
          Google user data. Copies can remain in database backups for a short time before they
          expire. Signing in lasts for 7 days after your last visit, and uploads that were never
          finished are deleted after a day.
        </p>
      </ArticleSection>
      <ArticleSection id="rights" heading="Your choices">
        <p>
          You can change your profile and delete your account in the settings. You can also ask for
          a copy of your data or a correction. Write to <ContactLink /> from the email address of
          your account, so that we know it is yours. We reply within 30 days. Depending on where you
          live, you can also complain to your data protection authority.
        </p>
      </ArticleSection>
      <ArticleSection id="children" heading="Children">
        <p>
          FilmList is not meant for children under 13, or under the age at which they can agree to
          online services in their country. If a child has created an account, tell us and we will
          delete it.
        </p>
      </ArticleSection>
      <ArticleSection id="changes" heading="Changes">
        <p>
          When this policy changes, we update the date at the top. Its full history is in the public
          source code.
        </p>
      </ArticleSection>
    </Article>
  );
}
