import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/Section";
import { VerifyForm } from "@/components/assessment/VerifyForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Verify a certificate",
  description: "Check that a Pareto2080 Certificate of Achievement is genuine by entering its certificate ID.",
  path: "/verify/",
  noindex: true,
});

export default function VerifyIndexPage() {
  return (
    <>
      <PageHeader eyebrow="Certificates" title="Verify a certificate">
        Enter the certificate ID printed on a Pareto2080 Certificate of Achievement, or scan the QR code on the certificate.
      </PageHeader>
      <Container className="py-12">
        <VerifyForm />
      </Container>
    </>
  );
}
