import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SupportedLanguageCode } from "@/lib/languages";

interface AppStoreState {
  cachedPreferredLanguage: SupportedLanguageCode;
  setCachedPreferredLanguage: (language: SupportedLanguageCode) => void;
}

export const useAppStore = create<AppStoreState>()(
  persist(
    (set) => ({
      cachedPreferredLanguage: "en",
      setCachedPreferredLanguage: (language) => set({ cachedPreferredLanguage: language }),
    }),
    {
      name: "kathavaani-app-state",
    },
  ),
);
