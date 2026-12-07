import { LegalPageLayout } from "@/components/legal-page-layout";

const TERMS_SECTIONS = [
  {
    title: "1. Using Katha Vaani",
    items: [
      "Katha Vaani provides a voice-first digital ledger to help shops track customer credit, supplier payables, and payment reminders.",
      "You are responsible for keeping your account credentials secure and for all activity recorded under your workspace.",
    ],
  },
  {
    title: "2. Review before saving",
    items: [
      "Voice transcription and automated parsing are assistive tools. Always verify the customer or supplier name, amount, and transaction type before tapping save.",
      "You remain solely responsible for the accuracy of your financial records, tax compliance, and customer balances.",
    ],
  },
  {
    title: "3. UPI reminders and payments",
    items: [
      "Katha Vaani generates UPI payment links and QR codes from the UPI ID you enter in Settings.",
      "Katha Vaani does not hold funds, process payments directly, or settle disputes between you and your customers or suppliers.",
    ],
  },
  {
    title: "4. Acceptable use",
    items: [
      "Do not use the service for unlawful activity, spam reminders, or attempts to access another user's workspace or data.",
      "Do not interfere with, overload, or reverse-engineer the platform or its voice processing endpoints.",
    ],
  },
  {
    title: "5. Service availability and updates",
    items: [
      "We may update features, supported languages, or these terms as Katha Vaani evolves.",
      "The service is provided as-is without warranties of uninterrupted availability or error-free transcription.",
    ],
  },
] as const;

export function TermsOfUsePage() {
  return (
    <LegalPageLayout
      title="Terms of Use"
      lastUpdated="December 3, 2026"
      summary="The terms governing your use of Katha Vaani's voice-first digital katha and payment reminder tools."
    >
      {TERMS_SECTIONS.map((section) => (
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
