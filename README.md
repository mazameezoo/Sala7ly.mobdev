# Sala7ly (صلّحلي)

Road hazard reporting app for Cairo. Group 24, Mobile Application Development (26CSCI38H), BUE.

Drivers photograph a hazard, the app tags its street with the Google Geocoding API, other drivers confirm it, and an authority moves it through Submitted, Verified, In progress and Fixed. Admins manage all reports from a dashboard.

## Stack

React Native, Expo SDK 58, TypeScript, Expo Router, MVVM, Supabase (Postgres, Auth, Storage).

## Run

1. `npm install`
2. Copy `.env.example` to `.env` and fill in the Supabase URL, the Supabase anon key and the Google Maps key.
3. Run `docs/supabase-schema.sql` in the Supabase SQL editor.
4. `npx expo start`

## Tests

`npm test`
