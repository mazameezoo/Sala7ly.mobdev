<p align="center">
  <img src="docs/banner.png" alt="Sala7ly: report road hazards in Cairo and track them until they are fixed" width="100%">
</p>

<h1 align="center">Sala7ly · صلّحلي</h1>

<p align="center">
  <b>Spot it. Snap it. Get it fixed.</b><br>
  A mobile app where drivers report road hazards, other drivers confirm them, and the authority repairs them.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React%20Native-0.88-0B0D10?logo=react&logoColor=61DAFB" alt="React Native">
  <img src="https://img.shields.io/badge/Expo-SDK%2058-0B0D10?logo=expo&logoColor=white" alt="Expo SDK 58">
  <img src="https://img.shields.io/badge/TypeScript-strict-0B0D10?logo=typescript&logoColor=3178C6" alt="TypeScript">
  <img src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-0B0D10?logo=supabase&logoColor=3ECF8E" alt="Supabase">
  <img src="https://img.shields.io/badge/tests-21%20passing-3DDC84" alt="21 tests passing">
  <img src="https://img.shields.io/badge/architecture-MVVM-FFC21A" alt="MVVM">
</p>

---

## How it works

```
 Driver reports  →  3 drivers confirm  →  Authority starts work  →  Fixed
   Submitted           Verified              In progress            Fixed
```

1. **Report.** Take a photo, pick a category, write a short description. The street name is filled in with the Google Geocoding API.
2. **Verify.** Other drivers confirm the hazard. After 3 confirmations it becomes **Verified** automatically.
3. **Fix.** The authority sees verified hazards in a queue, taps **Start work**, then **Mark fixed**. The reporter is notified at every step.

## Features

| | |
| --- | --- |
| 📍 **Hazard map** | Pins coloured by status, legend, locate-me |
| 📸 **Camera and gallery** | Live camera with grid, or pick a photo; save any hazard photo to the phone |
| ✅ **Crowd verification** | One confirmation per driver; Verified at 3, set by a database trigger |
| 🛠️ **Authority queue** | Start work, Mark fixed, short Undo |
| 🔔 **Notifications** | Report received, verified, in progress, fixed |
| 📊 **Hotspot stats** | Reports by type and top category |
| 🛡️ **Admin dashboard** | Every report and user, change status, delete reports |
| 📶 **Works offline** | Last hazard list is cached on the phone |

## Screenshots

<p align="center">
  <img src="docs/screenshots/03-hazard-map.png" width="22%" alt="Hazard map">
  <img src="docs/screenshots/04-report-form.png" width="22%" alt="Report form">
  <img src="docs/screenshots/16-hazard-details.png" width="22%" alt="Hazard details">
  <img src="docs/screenshots/08-report-status.png" width="22%" alt="Report status">
</p>
<p align="center">
  <img src="docs/screenshots/15-hazard-list.png" width="22%" alt="Hazard list">
  <img src="docs/screenshots/12-authority-queue.png" width="22%" alt="Authority queue">
  <img src="docs/screenshots/11-hotspot-stats.png" width="22%" alt="Hotspot stats">
  <img src="docs/screenshots/13-admin-reports.png" width="22%" alt="Admin dashboard">
</p>

## Built with

| Layer | Tools |
| --- | --- |
| App | React Native 0.88, Expo SDK 58, TypeScript, Expo Router |
| Data | Supabase: Postgres with Row Level Security, Auth, Storage |
| Google API | Geocoding API, with the phone's geocoder as fallback |
| Device | expo-camera, expo-location, expo-image-picker, expo-media-library |
| Tests | Jest with the jest-expo preset |

## Architecture (MVVM)

```
src/
├── app/          View        screens and navigation (Expo Router)
├── viewmodels/   ViewModel   screen state and logic, one hook per screen
├── services/     Data        the only layer that talks to Supabase, storage and device APIs
├── models/       Model       TypeScript types
├── components/   UI          reusable pieces: StatusPill, HazardPin, PhotoViewer
└── theme/        Design      colours, spacing and type in one file
```

A screen calls a view model, the view model calls a service, and the service returns typed models. No screen imports Supabase directly.

## Run it

```bash
npm install
cp .env.example .env        # add your Supabase URL, Supabase anon key and Google Maps key
npx expo start              # scan the QR code with Expo Go
```

Database: run `docs/supabase-schema.sql` once in the Supabase SQL Editor.

## Tests

```bash
npm test                    # 21 tests in 4 suites
npx tsc --noEmit            # 0 type errors
```

## Team · Group 24

Mazen Mohamed · Nour Ahmed · Nouran Khaled · Marvel Melad

Mobile Application Development (26CSCI38H) · The British University in Egypt · Dr. Amira Sayed Abdelaziz
