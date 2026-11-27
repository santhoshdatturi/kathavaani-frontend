# Khatha Vaani — Feature Roadmap (Frontend)

Implementation order: **Voice-First Vertical Slice**, built **one feature at a time**.

---

## Core Foundation (Implement First)

- [x] **1. User Preference & Onboarding Setup**
  - First-use onboarding screen asking the shopkeeper to choose a preferred response language (Telugu, Hindi, Tamil, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia, Assamese, Urdu, English).
  - Clear explanation that automatic speech recognition works for all supported languages and they can speak naturally.
  - Voice recording consent toggle during onboarding (and editable later in Preferences).
  - Persist preferences to backend and gate main workspace on `onboarding_completed`.

- [ ] **2. Customer Profiles, Photos & Disambiguation UI**
  - Simple, high-contrast shopkeeper interface with customer search, customer list, and customer profile view showing a clear current balance.
  - Optional customer photo upload/display to distinguish people with similar names.
  - Disambiguation picker when multiple customers match a name (showing distinguishing details & balances, and allowing tap or voice selection).

- [ ] **3. Large Microphone Controls, Live Listening & Web Speech Readback**
  - Large, accessible microphone button for voice commands + clear listening/processing indicator.
  - Safe failure states: unclear speech -> ask to repeat or enter amount manually; network/AI failure -> explain and offer retry or manual entry.
  - Browser Web Speech API (`speechSynthesis`) readback of concise confirmations and new balances in the shopkeeper's preferred language.

- [ ] **4. Command Preview & Confirm-Before-Save Flow**
  - Display recognized transcript, customer, amount, and transaction type; highlight uncertain/ambiguous words.
  - Explicit "Save this transaction?" confirmation card (never show as saved until backend confirms).
  - Per-proposal `idempotency_key` + disabled/loading states to prevent duplicate submissions from repeated taps or retries.
  - Voice-driven customer creation ("Create customer Ramesh Kumar" -> prompt for identifying detail -> create & show profile) and in-profile commands ("How much does Ramesh owe?", "Ramesh paid 100").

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
