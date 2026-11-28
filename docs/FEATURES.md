# Khatha Vaani — Feature Roadmap (Frontend)

Implementation order: **Voice-First Vertical Slice**, built **one feature at a time**.

---

## Core Foundation (Implement First)

- [x] **1. User Preference & Onboarding Setup**
  - First-use onboarding screen asking the shopkeeper to choose a preferred response language (Telugu, Hindi, Tamil, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia, Assamese, Urdu, English).
  - Clear explanation that automatic speech recognition works for all supported languages and they can speak naturally.
  - Voice recording consent toggle during onboarding (and editable later in Preferences).
  - Persist preferences to backend and gate main workspace on `onboarding_completed`.

- [x] **2. Customer Profiles, Photos & Disambiguation UI**
  - Two modes:
    1. **Manual**: Search customers, tap a result to open their profile, and edit/update directly by `customer_id`.
    2. **AI Voice**: AI resolves by name/alias/phone or returns matching candidates for the shopkeeper to tap when ambiguous.
  - Optional customer photo upload/display to distinguish people with similar names.

- [x] **3. Manual Customer Transactions & Audio Note**
  - Record manual credit given and payment received entries from a customer's profile with `idempotency_key` duplicate prevention.
  - Optional recorded audio note uploaded to S3 and playable inline in the transaction history.

- [ ] **4. Gemini Multimodal Voice Pipeline & Confirm-Before-Save**
  - Large, accessible microphone button with listening indicator and safe failure/retry/manual-entry fallbacks.
  - Display recognized transcript, customer, amount, and transaction type; highlight uncertain words and require explicit confirmation before saving.
  - Browser Web Speech API (`speechSynthesis`) readback of confirmations and new balances in the shopkeeper's preferred language.

---

## Later Features (Implement After Core Vertical Slice)

- [ ] **5. Supplier Credit & Separate Balances View**
  - Dedicated Supplier tab/view keeping supplier balances clearly separated from customer dues.
  - Voice & manual entry for supplier credit ("I owe the rice supplier 2,000 rupees").

- [ ] **6. Recording Playback & Immutable Correction History**
  - Audio player on transaction detail to play back the original saved voice recording.
  - Correction flow that creates a linked adjustment/reversal entry while displaying the preserved original transaction history.

- [ ] **7. Demo Interface & Sample Data Toggle**
  - Usable demo mode toggle with sample customers, suppliers, and transactions kept strictly separate from real records.

- [ ] **8. Live Streaming Transcription UI (Wispr Flow Upgrade)**
  - Real-time word-by-word live transcription display in noisy environments once Wispr Flow streaming STT is added.
