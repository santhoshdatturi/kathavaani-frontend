import { useState } from "react";
import { CheckIcon, LanguagesIcon, Loader2Icon, MicIcon, ShieldCheckIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useUpdatePreferences } from "@/hooks/use-preferences";
import {
  getOnboardingCopy,
  SUPPORTED_LANGUAGES,
  type SupportedLanguageCode,
} from "@/lib/languages";
import { cn } from "@/lib/utils";
import type { UserPreferences } from "@/lib/validations/preferences";

interface OnboardingFlowProps {
  initialPreferences?: UserPreferences;
  mode?: "onboarding" | "settings";
  onCompleted?: () => void;
}

export function OnboardingFlow({
  initialPreferences,
  mode = "onboarding",
  onCompleted,
}: OnboardingFlowProps) {
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguageCode>(
    initialPreferences?.preferred_language ?? "en",
  );
  const [recordingConsent, setRecordingConsent] = useState<boolean>(
    initialPreferences?.voice_recording_consent ?? false,
  );

  const updatePreferences = useUpdatePreferences();
  const copy = getOnboardingCopy(selectedLanguage);

  function handleSave() {
    updatePreferences.mutate(
      {
        preferred_language: selectedLanguage,
        onboarding_completed: true,
        voice_recording_consent: recordingConsent,
      },
      {
        onSuccess: () => {
          if (mode === "settings") {
            toast.success("Preferences updated.");
          }
          onCompleted?.();
        },
      },
    );
  }

  return (
    <section className="mx-auto w-full max-w-2xl space-y-5">
      <div className="rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xs sm:p-7">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <LanguagesIcon className="size-3.5" aria-hidden="true" />
            <span>{copy.chooseLanguageLabel}</span>
          </div>
          <h1 className="font-sans text-xl font-bold tracking-tight sm:text-2xl">
            {copy.welcomeTitle}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">{copy.welcomeSubtitle}</p>
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-xl border border-border bg-muted/50 p-3.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          <MicIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <p>{copy.naturalSpeechNote}</p>
        </div>

        <div
          className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3"
          role="radiogroup"
          aria-label={copy.chooseLanguageLabel}
        >
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = selectedLanguage === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedLanguage(lang.code)}
                className={cn(
                  "flex min-h-14 items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors",
                  isSelected
                    ? "border-primary bg-primary/10 text-foreground ring-1 ring-primary"
                    : "border-border bg-background text-foreground hover:bg-accent",
                )}
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{lang.nativeName}</div>
                  <div className="truncate text-xs text-muted-foreground">{lang.englishName}</div>
                </div>
                {isSelected && (
                  <CheckIcon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-5 rounded-xl border border-border bg-background p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheckIcon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <div className="space-y-1">
                <label
                  htmlFor="voice-consent-toggle"
                  className="block cursor-pointer text-sm font-medium text-foreground"
                >
                  {copy.consentTitle}
                </label>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {copy.consentDescription}
                </p>
              </div>
            </div>
            <button
              id="voice-consent-toggle"
              type="button"
              role="switch"
              aria-checked={recordingConsent}
              onClick={() => setRecordingConsent((prev) => !prev)}
              className={cn(
                "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                recordingConsent ? "bg-primary" : "bg-muted",
              )}
            >
              <span
                className={cn(
                  "pointer-events-none block size-5 rounded-full bg-background shadow-xs transition-transform",
                  recordingConsent ? "translate-x-6" : "translate-x-1",
                )}
              />
            </button>
          </div>
        </div>

        <div className="mt-6">
          <Button
            type="button"
            size="lg"
            className="min-h-12 w-full rounded-xl text-base font-semibold"
            disabled={updatePreferences.isPending}
            onClick={handleSave}
          >
            {updatePreferences.isPending ? (
              <>
                <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
                <span>Saving</span>
              </>
            ) : (
              copy.continueButton
            )}
          </Button>
        </div>
      </div>
    </section>
  );
}
