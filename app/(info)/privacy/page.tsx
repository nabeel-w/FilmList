import type { Metadata } from "next";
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
      updated="26 December 2026"
      intro="The short version: you can explore FilmList without an account. If you create one, we store what is needed to sign you in and keep your watchlist. No ads, no tracking, and we never sell your data."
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
            With Google sign-in, also the picture from your Google account.
          </li>
          <li>
            <strong>Your profile:</strong> what you add yourself, such as a picture, a bio and
            colours. Uploaded pictures are redrawn, which removes hidden data such as the location,
            and the original is deleted.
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
      </ArticleSection>

      <ArticleSection id="public" heading="What other people can see">
        <p>
          If you have a username, your profile page is public: anyone can see your name, username,
          picture, bio, colours and chosen character. Without a username there is no page.
        </p>
        <p>
          Your watchlist is private unless you make it public in the settings. While it is private,
          other people see an empty one. Your email address is never shown to anyone. Profile pages
          ask search engines not to list them.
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
        </BulletList>
        <p>We do not use your data for advertising, profiling or training AI models.</p>
      </ArticleSection>
      <ArticleSection id="google" heading="Data from Google">
        <p>
          If you choose to sign in with Google, we ask only for your basic profile: your name, email
          address and profile picture, plus the ID and tokens Google issues for the sign-in. We
          cannot see your Google password, contacts, files, calendar or email.
        </p>
        <p>
          We use this data only to create your account, sign you in, and show your name and picture
          on your profile. That profile is only public if you choose a username, and you can change
          the name and remove the picture. We do not sell it, use it for ads, or share it with
          anyone except the services below that store it for us. FilmList&apos;s use of information
          received from Google APIs follows the{" "}
          <a
            className={link}
            href="https://developers.google.com/terms/api-services-user-data-policy"
          >
            Google API Services User Data Policy
          </a>
          , including its Limited Use requirements.
        </p>
        <p>
          You can remove FilmList&apos;s access at any time in your{" "}
          <a className={link} href="https://myaccount.google.com/connections">
            Google Account
          </a>
          . That does not delete your FilmList account. See below for how to do that.
        </p>
      </ArticleSection>
      <ArticleSection id="cookies" heading="Cookies">
        <p>
          We only use cookies that sign-in needs: one that keeps you signed in, and short-lived ones
          during a Google sign-in. There are no analytics or advertising cookies, so there is no
          cookie banner.
        </p>
      </ArticleSection>
      <ArticleSection id="services" heading="Services that help us">
        <BulletList>
          <li>
            <strong>Vercel</strong> hosts the site. It processes technical data such as IP addresses
            to deliver pages, and stores uploaded pictures, in Frankfurt, Germany.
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
        </BulletList>
        <p>
          Some of these companies may process data outside your country. Links to trailers, TMDB and
          JustWatch open their own sites, which have their own policies.
        </p>
      </ArticleSection>
      <ArticleSection id="keep" heading="How long we keep it">
        <p>
          We keep your account until you delete it, which you can do yourself in the settings. That
          also deletes your profile, picture, watchlist, sessions and Google sign-in data. Copies
          can remain in database backups for a short time before they expire.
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
