import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/Section";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy",
  description: "What Pareto2080 stores when you use the site, the free assessments and the certificates, how analytics cookies work, and how to ask for your data to be removed.",
  path: "/privacy/",
});

const slug = (text: string) => `h-${text.replace(/\W+/g, "-").toLowerCase()}`;

const sections: { title: string; body: React.ReactNode }[] = [
  {
    title: "Who runs this site",
    body: (
      <p>
        Pareto2080 is run by Bhushan Poojary, the author and publisher. You can reach him at{" "}
        <a href={`mailto:${site.contact.email}`} className="font-semibold text-brand-700 underline underline-offset-2">
          {site.contact.email}
        </a>
        .
      </p>
    ),
  },
  {
    title: "The short version",
    body: (
      <p>
        Pareto2080 has no accounts and no advertising. We use Google Analytics to count visits, but only if you accept it. We store a name only if you ask for a certificate.
      </p>
    ),
  },
  {
    title: "Analytics and cookies",
    body: (
      <>
        <p>
          If you click Accept on the cookie banner, we load Google Analytics through Google Tag Manager. It sets cookies and sends Google information such as the pages you visit (their addresses and titles), what you search for on this site, some interactions such as scrolling and clicks on outside links, your device and browser, and your approximate location. We use this to see which pages are useful. Google handles it under{" "}
          <a href="https://policies.google.com/privacy" className="font-semibold text-brand-700 underline underline-offset-2">
            its privacy policy
          </a>
          .
        </p>
        <p className="mt-3">
          If you decline, or do not choose, none of this is loaded. You can change your choice at any time with <strong>Cookie settings</strong> at the bottom of every page; declining removes the Analytics cookies.
        </p>
      </>
    ),
  },
  {
    title: "What stays in your browser",
    body: (
      <p>
        Technologies you tick as understood, checklist progress, the selections of an assessment you are taking and your cookie choice are saved in your browser&rsquo;s local storage so they survive a refresh. They are not sent to us, except that an assessment&rsquo;s answers are sent when you submit it. Clearing your browser data removes them.
      </p>
    ),
  },
  {
    title: "Assessments",
    body: (
      <p>
        When you start an assessment, our server records a random attempt ID, which questions you were shown, the answers you give, your score and timestamps. This record has no name, email address or other identifier. It is used to score the attempt, show you your results and decide whether a certificate can be issued. Attempt records are not published, and we may delete them at any time.
      </p>
    ),
  },
  {
    title: "Certificates",
    body: (
      <>
        <p>
          If you pass and choose to create a certificate, we store the name you type, the book, your score, the completion date and a certificate ID. <strong>These details are shown on a public verification page</strong> that anyone with the link or the QR code on the certificate can open, and they appear on the PDF. Only enter a name you are comfortable making public. You confirm this before the certificate is created.
        </p>
        <p className="mt-3">Certificate records are kept so that verification keeps working. You can ask us to revoke or delete yours at any time (see below).</p>
      </>
    ),
  },
  {
    title: "Sharing on LinkedIn",
    body: (
      <p>
        The Share on LinkedIn and Add to LinkedIn profile buttons are ordinary links. Nothing is shared unless you click one and confirm on LinkedIn, whose own privacy policy then applies. We do not receive anything back from LinkedIn.
      </p>
    ),
  },
  {
    title: "Hosting and logs",
    body: (
      <p>
        The site runs on Microsoft Azure in India. Like any web host, the platform may keep standard server logs (for example IP addresses, requested addresses and timestamps) for operation and security. We use your IP address in memory only to limit abusive request rates, and we do not store it with assessment or certificate data. The only cookies are the Google Analytics ones described above.
      </p>
    ),
  },
  {
    title: "Email",
    body: <p>The email links open your own email application. If you write to us, we use your message and address only to reply to you.</p>,
  },
  {
    title: "Asking for removal or correction",
    body: (
      <p>
        You can ask us to revoke or delete a certificate, or to tell you what we hold about it. If your name was misspelt, ask us to revoke the certificate and you can create a new one. Email{" "}
        <a
          href={`mailto:${site.contact.email}?subject=${encodeURIComponent("Certificate removal request")}`}
          className="font-semibold text-brand-700 underline underline-offset-2"
        >
          {site.contact.email}
        </a>{" "}
        with the certificate ID. A revoked certificate shows as withdrawn on its verification page; a deleted one no longer shows at all.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHeader eyebrow="Privacy" title="What we store and why">
        Plain-language notice, last updated 29 December 2026.
      </PageHeader>
      <Container className="max-w-3xl py-12">
        <div className="space-y-10">
          {sections.map((section) => (
            <section key={section.title} aria-labelledby={slug(section.title)}>
              <h2 id={slug(section.title)} className="text-2xl font-bold">
                {section.title}
              </h2>
              <div className="mt-3 text-lg leading-relaxed text-ink-muted">{section.body}</div>
            </section>
          ))}
        </div>
      </Container>
    </>
  );
}
