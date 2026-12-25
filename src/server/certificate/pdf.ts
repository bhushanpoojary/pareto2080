import "server-only";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import QRCode from "qrcode";
import type { PublicCertificate } from "@/domain/assessment/api";
import { formatCertificateDate } from "@/domain/assessment/format";
import { LOGO_PNG_BASE64 } from "./logo-data";

const NAVY = rgb(0x10 / 255, 0x2a / 255, 0x50 / 255);
const BLUE = rgb(0x18 / 255, 0x77 / 255, 0xf2 / 255);
const MUTED = rgb(0.27, 0.33, 0.43);
const LIGHT = rgb(0.78, 0.84, 0.92);

// A4 landscape, in PDF points
const WIDTH = 841.89;
const HEIGHT = 595.28;

function centred(page: PDFPage, text: string, y: number, font: PDFFont, size: number, color = NAVY, maxWidth = WIDTH - 140) {
  let fontSize = size;
  while (fontSize > 10 && font.widthOfTextAtSize(text, fontSize) > maxWidth) fontSize -= 1;
  page.drawText(text, { x: (WIDTH - font.widthOfTextAtSize(text, fontSize)) / 2, y, size: fontSize, font, color });
}

function drawQr(page: PDFPage, text: string, x: number, y: number, size: number) {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const count = qr.modules.size;
  const quiet = 2;
  const cell = size / (count + quiet * 2);
  page.drawRectangle({ x, y, width: size, height: size, color: rgb(1, 1, 1) });
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.modules.get(row, col)) {
        page.drawRectangle({
          x: x + (col + quiet) * cell,
          y: y + size - (row + quiet + 1) * cell,
          width: cell + 0.2,
          height: cell + 0.2,
          color: NAVY,
        });
      }
    }
  }
}

/**
 * Renders the Certificate of Achievement. Everything printed comes from the stored certificate record,
 * so the PDF can be regenerated at any time and always matches the public verification page.
 */
export async function renderCertificatePdf(certificate: PublicCertificate, verifyUrl: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Pareto2080 Certificate of Achievement – ${certificate.learnerName}`);
  pdf.setAuthor("Pareto2080");
  pdf.setSubject(`${certificate.subjectTitle} assessment`);
  pdf.setCreator("Pareto2080");
  pdf.setProducer("Pareto2080");
  pdf.setCreationDate(new Date(certificate.issuedAt));
  pdf.setModificationDate(new Date(certificate.issuedAt));

  const page = pdf.addPage([WIDTH, HEIGHT]);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);

  // Frame
  page.drawRectangle({ x: 22, y: 22, width: WIDTH - 44, height: HEIGHT - 44, borderColor: NAVY, borderWidth: 2.5 });
  page.drawRectangle({ x: 32, y: 32, width: WIDTH - 64, height: HEIGHT - 64, borderColor: LIGHT, borderWidth: 0.75 });
  page.drawRectangle({ x: 22, y: HEIGHT - 30, width: 150, height: 8, color: BLUE });
  page.drawRectangle({ x: WIDTH - 172, y: 22, width: 150, height: 8, color: BLUE });

  // Logo
  const logo = await pdf.embedPng(Buffer.from(LOGO_PNG_BASE64, "base64"));
  const logoWidth = 230;
  const logoHeight = (logoWidth * logo.height) / logo.width;
  page.drawImage(logo, { x: (WIDTH - logoWidth) / 2, y: HEIGHT - 52 - logoHeight, width: logoWidth, height: logoHeight });

  // Heading
  centred(page, "CERTIFICATE OF ACHIEVEMENT", 432, bold, 28);
  page.drawRectangle({ x: WIDTH / 2 - 40, y: 418, width: 80, height: 2.5, color: BLUE });

  // Body
  centred(page, "This certifies that", 388, regular, 14, MUTED);
  centred(page, certificate.learnerName, 340, bold, 38, NAVY, 640);
  page.drawRectangle({ x: WIDTH / 2 - 210, y: 322, width: 420, height: 0.75, color: LIGHT });
  centred(page, "has successfully completed the Pareto2080 assessment for", 304, regular, 14, MUTED);
  centred(page, certificate.subjectTitle, 270, bold, 24, BLUE, 640);
  centred(
    page,
    `Score: ${certificate.percent}%  (${certificate.score} of ${certificate.total} correct)  |  Pass mark: ${certificate.passMarkPercent}%`,
    238,
    regular,
    13,
    NAVY,
  );
  centred(page, `Completed on ${formatCertificateDate(certificate.completedAt)}`, 218, regular, 13, NAVY);

  // Founder signature block (left)
  page.drawRectangle({ x: 80, y: 112, width: 190, height: 0.75, color: NAVY });
  page.drawText(certificate.issuerName, { x: 80, y: 94, size: 14, font: bold, color: NAVY });
  page.drawText("Founder, Pareto2080", { x: 80, y: 79, size: 10, font: regular, color: MUTED });

  // Certificate id (centre)
  const idLabel = "Certificate ID";
  page.drawText(idLabel, { x: (WIDTH - bold.widthOfTextAtSize(idLabel, 9)) / 2, y: 124, size: 9, font: bold, color: MUTED });
  centred(page, certificate.id, 104, bold, 14, NAVY, 300);
  centred(page, "Verify at", 88, regular, 9, MUTED);
  centred(page, verifyUrl, 76, regular, 9, BLUE, 330);

  // QR (right)
  const qrSize = 84;
  drawQr(page, verifyUrl, WIDTH - 80 - qrSize, 82, qrSize);
  const scan = "Scan to verify";
  page.drawText(scan, { x: WIDTH - 80 - qrSize / 2 - regular.widthOfTextAtSize(scan, 9) / 2, y: 70, size: 9, font: regular, color: MUTED });

  // Honest scope note
  centred(
    page,
    "A free certificate of achievement issued by Pareto2080 for a self-study assessment. It is not an industry-accredited certification.",
    46,
    regular,
    8,
    MUTED,
    WIDTH - 120,
  );

  return pdf.save();
}
