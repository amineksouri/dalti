

# DALTI – Smart Queue Management Platform for Algeria

## Overview
A multi-tenant queue management prototype with two connected interfaces (Client + Agency Dashboard) sharing real-time queue state, featuring all 69 Algerian wilayas, i18n (FR/AR/EN), and mobile-first design.

## Architecture
- **State**: Zustand store for shared queue state across client and dashboard
- **Mock API**: Service layer simulating backend with in-memory data
- **Real-time**: Event-based subscriptions via Zustand listeners
- **i18n**: react-i18next with FR/AR/EN + RTL support for Arabic
- **Routing**: React Router with client routes and `/dashboard/*` routes

## Data Layer
- Structured dataset of all 69 Algerian wilayas with real cities/communes
- 10+ agencies per wilaya across categories (Algérie Poste, Algérie Télécom, CPA, BNA, BEA, Hospital, Municipality, Insurance, Water, Electricity)
- Entity models: User, Wilaya, City, Agency, Ticket, QueueState

## Client Interface (5 pages)

1. **Home `/`** – Wilaya dropdown → dynamic City dropdown → Search button → navigates to agencies
2. **Agency List `/agencies`** – Cards showing name, type, address, queue status, current number, "View Queue" button
3. **Queue View `/agency/:id`** – Live queue panel (current number, length, estimated wait), ticket list, "Take Ticket" button
4. **My Ticket `/my-ticket`** – Ticket number, current number, people ahead, progress bar, push notification simulation when ≤3 ahead

## Agency Dashboard (3 pages)

1. **Login `/dashboard/login`** – Mock auth with selectable agency accounts
2. **Dashboard `/dashboard`** – Agency overview and stats
3. **Queue Control `/dashboard/queue`** – Current number, next 10 tickets, buttons: Next Client, Skip, Recall, Pause Queue

## Queue Logic
- "Take Ticket" generates next sequential number, adds to queue, redirects to `/my-ticket`
- "Next Client" advances current_number, removes first ticket, broadcasts update
- All client/dashboard pages reactively update via shared Zustand state

## Localization
- Three languages: French (default), Arabic, English
- Language switcher in header
- Arabic triggers RTL layout direction
- All UI labels in translation dictionaries

## UI/UX
- Mobile-first responsive design with Tailwind
- Consistent header with language switcher and navigation
- Client nav: Home, My Ticket | Dashboard nav: Dashboard, Queue Control
- Algerian-themed color palette (green/white accents)

