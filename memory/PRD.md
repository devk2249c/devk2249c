# StoryWave - Fiction-to-Audio Platform

## Original Problem Statement
Build a production-ready web application for fiction writers that converts written story chapters into immersive narrated audio with synchronized sound effects.

## User Personas
- **Indie Fiction Writers**: Authors looking to create audiobook-style content
- **Web-Novel Authors**: Publishing on platforms like Wattpad, Royal Road
- **Romance/Fantasy/Thriller Storytellers**: Genre-specific creators

## Core Requirements (Static)
1. Email/password authentication with JWT
2. Story input via text editor or file upload (.txt, .docx)
3. Genre selector (Fantasy, Romance, Thriller)
4. Mood selector (Calm, Emotional, Tense, Dark)
5. Voice selector (Male/Female)
6. AI narration using OpenAI TTS
7. Contextual sound effect detection
8. Audio player with play/pause/progress
9. MP3 download
10. Private shareable links
11. Usage limits: 2 chapters/day (Free), Unlimited (Pro)

## What's Been Implemented (January 2026)
- [x] Complete authentication system (signup/login/logout)
- [x] Dashboard with story management
- [x] Story creation with all settings (genre, mood, voice)
- [x] Word count display
- [x] File upload support (.txt, .docx)
- [x] Audio generation via OpenAI TTS (Emergent LLM key)
- [x] Sound effect keyword detection
- [x] Floating audio player with controls
- [x] MP3 download functionality
- [x] Shareable preview links
- [x] Usage limit enforcement (2/day for free)
- [x] Pricing page with manual upgrade instructions
- [x] Dark mode UI with purple/indigo accents
- [x] Mobile-responsive design

## Architecture
- **Backend**: FastAPI + MongoDB + OpenAI TTS via emergentintegrations
- **Frontend**: React + Tailwind CSS + Shadcn/UI
- **Auth**: JWT tokens with bcrypt password hashing
- **Storage**: Local audio files with MongoDB metadata

## Prioritized Backlog
### P0 (Essential)
- All MVP features ✅ COMPLETED

### P1 (High Value)
- [ ] HD audio quality option (tts-1-hd model)
- [ ] Longer chapter support (chunked processing)
- [ ] Voice preview before generation

### P2 (Nice to Have)
- [ ] Automated payment integration (Stripe/Razorpay)
- [ ] Premium account auto-upgrade
- [ ] Multiple voice characters per story
- [ ] Background music mixing
- [ ] Paragraph-synced text highlighting during playback

## Next Action Items
1. Add light mode toggle
2. Implement voice preview feature
3. Set up actual payment gateway when ready
4. Add analytics/usage dashboard
