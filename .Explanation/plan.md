

# VOCAL-BRIDGE — AI-Powered Multilingual Translation App

## Overview
A stunning, full-featured multilingual translation web app with voice, text, and document translation. Built with React + Supabase (Lovable Cloud) + Lovable AI for translation + ElevenLabs for speech-to-text and text-to-speech. Supports 20+ languages with user accounts and translation history.

---

## 1. Home Dashboard
- Glassmorphism/gradient hero section with animated background
- Three animated feature cards: Voice Translation, Text Translation, Document Translation
- Dark/Light mode toggle in the header
- Navigation bar with auth (Login/Sign Up) buttons
- Smooth hover effects and transitions throughout

## 2. Authentication & User Profiles
- Sign up / Login with email & password
- User profile with display name and preferences
- Protected routes — translation features require login
- Session management with persistent login

## 3. Voice Translation Module
- Record audio via microphone or upload audio files
- Speech-to-Text using ElevenLabs Scribe (realtime transcription)
- Auto-detect source language with a language badge
- Editable transcription text area
- Translate transcribed text to selected target language (20+ languages via Lovable AI)
- Play translated text as speech using ElevenLabs TTS
- Download translated audio as MP3

## 4. Text Translation Module
- Large text input area with character count
- Source language auto-detection + manual override dropdown
- Target language dropdown (20+ languages)
- Real-time translation preview using Lovable AI
- Copy translated text to clipboard
- Convert translated text to voice with ElevenLabs TTS
- Audio playback controls (play, pause)

## 5. Document Translation Module
- Upload PDF, DOCX, or TXT files
- Extract and display original document text
- Translate full document to target language
- Scrollable side-by-side view (original vs. translated)
- Generate voice output for translated document
- Download translated text as TXT
- Download translated voice as MP3

## 6. Text-to-Speech Player
- Shared TTS component used across all modules
- Language-appropriate voice selection
- Audio playback controls with play/pause and speed adjustment
- Audio waveform animation during playback
- Download MP3 option

## 7. Translation History
- Saved per-user in the database
- List of past translations with type (voice/text/document), languages, timestamp
- Click to view full translation details
- Delete individual history entries

## 8. UI/UX Polish
- Animated loading spinners during AI processing
- Toast notifications for success, errors, and rate limits
- Responsive design for desktop and mobile
- Card-based modular layout
- Smooth page transitions and scroll animations
- Accessibility-friendly fonts, colors, and contrast
- Premium, minimalistic aesthetic with glassmorphism accents

## Supported Languages (20+)
English, Spanish, French, German, Portuguese, Italian, Dutch, Russian, Chinese, Japanese, Korean, Arabic, Hindi, Turkish, Polish, Swedish, Danish, Norwegian, Finnish, Greek, Czech, Thai, Vietnamese, Indonesian

