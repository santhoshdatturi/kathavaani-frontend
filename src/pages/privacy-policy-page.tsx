import { LegalPageLayout } from "@/components/legal-page-layout";

const PRIVACY_SECTIONS = [
  {
    title: "1. Information you provide",
    items: [
      "Account details used to sign in and secure your shop workspace.",
      "Shop preferences including shop name, preferred language, and optional UPI ID for payment reminders.",
      "Customer and supplier records you create, including names, aliases, phone numbers, credit entries, and payment notes.",
    ],
  },
  {
    title: "2. Voice recordings and transcription",
    items: [
      "Audio is recorded only when you actively trigger a voice entry or batch voice capture.",
      "Your voice audio is processed to extract customer or supplier names, amounts, and transaction direction for your review before saving.",
      "When voice recording storage is enabled in Settings, the audio clip is kept with its transaction so you can replay it as an audit trail.",
    ],
  },
  {
    title: "3. How we use your data",
    items: [
      "Operate your digital katha, calculate balances, and generate daily cashflow summaries.",
      "Produce UPI QR codes and payment reminder drafts using the UPI ID and language you configure.",
      "Maintain workspace security, prevent abuse, and improve voice parsing reliability.",
    ],
  },
  {
    title: "4. Data isolation and service providers",
    items: [
      "Your ledger entries, customer and supplier records, and voice notes are scoped to your authenticated shop account.",
      "We do not sell your shop data, customer or supplier contacts, or transaction history.",
      "Authentication and infrastructure providers process only the data needed to deliver the service securely.",
    ],
  },
  {
    title: "5. Your controls",
    items: [
      "You can review, edit, or delete customer or supplier entries and update your shop or UPI preferences at any time.",
      "You can toggle voice recording consent and preferred language directly from Settings.",
    ],
  },
] as const;

export function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      lastUpdated="December 3, 2026"
      summary="How Katha Vaani handles your account details, shop ledger records, and voice recordings."
    >
      {PRIVACY_SECTIONS.map((section) => (
        <section key={section.title} className="space-y-3">
          <h2 className="font-sans text-xl font-bold tracking-tight text-foreground">
            {section.title}
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {section.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </LegalPageLayout>
  );
}
