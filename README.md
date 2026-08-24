# 🛡️ LifeAdmin — Sovereign Life Administration Operating System

> **A sovereign, AI-powered financial and life administration platform** that continuously tracks your upcoming obligations (utility bills, vehicle taxes, insurance policies, identification renewals, and subscriptions), automatically extracts deadlines and amounts with multimodal vision, prepares 1-tap settlements with a zero-trust **Human-in-the-Loop (HITL)** approval gateway, dispatches proactive pre-deadline alerts via Elastic Email, and archives cryptographic proof-of-done receipts in a searchable RAG vault.

---

## 📜 Table of Contents
1. [Project Evolution & Development History](#-project-evolution--development-history)
2. [Design System: Stable Audio Light Reference](#-design-system-stable-audio-light-reference)
3. [System Architecture & Data Flow](#-system-architecture--data-flow)
4. [Exhaustive Feature Breakdown](#-exhaustive-feature-breakdown)
   * [1. Executive Console (`/`)](#1-executive-console-)
   * [2. Single-Page Digital Calendar (`/calendar`)](#2-single-page-digital-calendar-calendar)
   * [3. Upload & Scan Documents (`/upload`)](#3-upload--scan-documents-upload)
   * [4. Multi-Customer Email Dispatcher & Broadcast (`/broadcast`)](#4-multi-customer-email-dispatcher--broadcast-broadcast)
   * [5. Complete Authentication & Identity Suite](#5-complete-authentication--identity-suite)
   * [6. Cryptographic Receipt Vault & RAG Search (`/vault`)](#6-cryptographic-receipt-vault--rag-search-vault)
   * [7. Cashflow & Subscription Radar (`/analytics`)](#7-cashflow--subscription-radar-analytics)
   * [8. Executive User Profile & Notification Center (`/profile`)](#8-executive-user-profile--notification-center-profile)
5. [Database & Cloud Storage (MongoDB Atlas)](#-database--cloud-storage-mongodb-atlas)
6. [Email Infrastructure (Elastic Email API)](#-email-infrastructure-elastic-email-api)
7. [AI & Multimodal Vision (Google Gemini 2.0)](#-ai--multimodal-vision-google-gemini-20)
8. [Zero-Trust Human-In-The-Loop (HITL) Security](#-zero-trust-human-in-the-loop-hitl-security)
9. [Detailed Project Directory Manifest](#-detailed-project-directory-manifest)
10. [Installation, Setup & Quick Start Guide](#-installation-setup--quick-start-guide)
11. [API Reference & Endpoints](#-api-reference--endpoints)

---

## 🕒 Project Evolution & Development History

This project underwent a rigorous, user-guided evolution across multiple design, architecture, and feature iterations:

1. **System Foundation & Multi-Layer Architecture:**
   * Architected full-stack Next.js 15 App Router frontend paired with asynchronous Python FastAPI backend on Port 8000.
   * Built multimodal document parser for Pakistani and global documents (LESCO electricity, Sui Gas, Punjab Excise token tax, EFU Insurance, NADRA CNIC, subscriptions).
2. **Navigation & Layout Customization:**
   * Positioned User Profile at the rightmost end of the navigation header.
   * Cleared legacy brand references to establish the clean **LifeAdmin** sovereign brand identity.
3. **Design System Transformation (Stable Audio Light):**
   * Migrated from dark themes to the **Stable Audio Light Warm-Paper Design System**: Warm Canvas `#f4f1ec`, Pure Paper `#ffffff`, Lavender Wash `#c4bae3`, Amber Pulse `#f9a916`, Lime Signal `#a0f32f`, and Ink Stone `#27262b`.
   * Enforced strict Inter 700/400 typography, negative letter-spacing (`-0.84px`), 9999px pills, 4px sharp cards/inputs, and flat zero-drop-shadow elevation.
4. **Brand Logo & Label Refinement:**
   * Crafted the LifeAdmin Sun-Burst & Vault Emblem (4px square with Lime Signal half-circle arc and Amber Pulse vault core).
   * Removed "AUTOPILOT" badge from next to "LifeAdmin" for a minimalist wordmark.
   * Replaced "Ingest Bills" / "Ingestion" terminology throughout the app with **"Upload Documents"**.
5. **Calendar Viewport Optimization:**
   * Micro-compacted monthly calendar cell height to **`42px–48px`** and width to `max-w-4xl`, allowing the full month view to fit on a single desktop/laptop screen without vertical scrolling.
   * Built universal `.ics` iCalendar download for Apple Calendar, Google Calendar, and Outlook.
6. **Live Elastic Email API Integration:**
   * Integrated Elastic Email API Key (`495C83E89B...201D`) for transactional email alerts, 6-digit OTP verification codes, and parallel multi-customer broadcasts.
   * Developed the **Multi-Customer Email Dispatcher (`/broadcast`)** with live responsive HTML preview and delivery audit logging.
7. **Authentication & UI Refinement:**
   * Added **Sign in with Google** with 1-click verified account selector and custom Gmail support.
   * Implemented **Email & Password Login**, **New User Registration ("Register First")**, and **Forgot Password with 6-digit OTP Email Reset**.
   * Re-engineered dialog rendering via React Portal (`createPortal`) to `document.body` for perfect viewport centering with zero clipping.
   * Formatted `or with email` divider with `whitespace-nowrap shrink-0` on a single horizontal line and renamed action button to **"Sign In to Your Account"**.
8. **MongoDB Atlas Cloud Database Integration:**
   * Connected MongoDB Atlas cluster (`cluster0.8jnioqm.mongodb.net`, database `lifeadmin`) across Node.js (`mongodb` driver) and Python FastAPI (`pymongo[srv]`).
   * Configured collections for `users`, `obligations`, `receipts`, and `broadcasts` with live synchronization (`/api/db/sync`).

---

## 🎨 Design System: Stable Audio Light Reference

* **Atmosphere:** Sunlit studio on warm paper.
* **Palette & Color Tokens:**
  * **Page Canvas:** Warm Canvas `#f4f1ec` (`--color-warm-canvas`)
  * **Card Surfaces & Modals:** Pure Paper `#ffffff` (`--color-pure-paper`)
  * **Feature Panels:** Lavender Wash `#c4bae3`, Mustard Field `#e1ca46`, Sage Mist `#9fc2c7`, Khaki Paper `#e5dfc8`
  * **Primary Action CTA:** Amber Pulse `#f9a916` (`--color-amber-pulse`)
  * **Verified / Active Signal:** Lime Signal `#a0f32f` (`--color-lime-signal`)
  * **Dividers & Borders:** Hairline `#d2d1db` (`--color-hairline`)
  * **Dark Controls & Active Toggles:** Ink Stone `#27262b` (`--color-ink-stone`)
  * **Headlines & Primary Typography:** Charcoal `#000000` (`--color-charcoal`)
  * **Muted Copy & Labels:** Ash `#737170` (`--color-ash`)
* **Typography:** Inter with strict two-weight commitment: Weight 700 (Bold) for all headings/labels and Weight 400 (Regular) for body text with negative tracking (`-0.84px`).
* **Corner Radii:** `9999px` (Pills) for all buttons, toggles, and badges; `4px` for all cards, containers, inputs, and image frames.
* **Elevation:** Flat, poster-like contrast with zero drop shadows.

---

## 🏗️ System Architecture & Data Flow

```
                                  ┌─────────────────────────────────────────┐
                                  │           USER / WEB BROWSER            │
                                  │      (Next.js 15 App Router UI)         │
                                  └────┬───────────────────────────────┬────┘
                                       │                               │
                      ┌────────────────┴───────────────┐               │
                      ▼                                ▼               ▼
          ┌────────────────────────┐       ┌──────────────────────┐  ┌───────────────────────┐
          │  Gemini 2.0 Flash AI   │       │  Elastic Email API   │  │   MongoDB Atlas Cloud │
          │  Multimodal Vision     │       │  OTP & Batch Alerts  │  │   Cluster0 Database   │
          └────────────────────────┘       └──────────────────────┘  └───────────────────────┘
                      ▲                                ▲                           ▲
                      │                                │                           │
                      └────────────────┬───────────────┴───────────────────────────┘
                                       │
                                       ▼
                       ┌───────────────────────────────┐
                       │   FastAPI Python Core (8000)  │
                       │   • APScheduler 12h Radar     │
                       │   • RAG Embeddings & Search   │
                       │   • Idempotency Safe Gateway  │
                       └───────────────────────────────┘
```

---

## 🌟 Exhaustive Feature Breakdown

### 1. Executive Console (`/`)
* **2-Column Lavender Wash Hero Panel:** Displays active autopilot status, pending liabilities count, audio track artwork, and direct quick-action buttons.
* **1-Tap Settlement Gateway (`ApprovalCard`):** Pre-populated 1Link/Kuickpay payment payloads with single-use cryptographic idempotency tokens to prevent duplicate transactions.
* **4-Digit PIN Security Modal:** Requires explicit user PIN verification (`1234`) before authorizing any financial settlement.
* **Daily 10-Day Proactive Alert Modal (`DailyReminderPopup`):** Automated modal with synthesized audio chime notifying users of all obligations due within the 10-day pre-deadline window.
* **Interactive Metric Cards:** Total Active Liabilities, Proactive Savings, and Protected Deadlines metrics.

### 2. Single-Page Digital Calendar (`/calendar`)
* **Single-Screen Monthly Matrix:** Day cell height optimized to **`42px–48px`** and container constrained to `max-w-4xl`, allowing all 5–6 calendar rows plus navigation controls to fit on a single desktop/laptop screen without vertical scrolling.
* **Multi-Tier Event Badges:**
  * 🚨 **Urgent Liabilities:** Amber Pulse badge (`#f9a916`) with due amounts.
  * 🟢 **Settled Items:** Lime Signal badge (`#a0f32f`) indicating completed status.
  * 🎫 **Free / Event Tickets:** Mustard Field badge (`#e1ca46`) for scheduling reminders.
* **Interactive Day Inspection:** Clicking any obligation opens the 1-Tap settlement card directly.
* **Universal Calendar Sync (.ics Export):** 1-Click download of standard `.ics` iCalendar file compatible with Apple Calendar, Google Calendar, and Microsoft Outlook.

### 3. Upload & Scan Documents (`/upload`)
* **Multimodal Extraction Engine:** Powered by **Google Gemini 2.0 Flash Vision** to parse physical paper slips, PDF invoices, and camera photos.
* **Supported Document Types:**
  * **Electricity & Energy:** LESCO, K-Electric, IESCO, FESCO bills.
  * **Gas & Utilities:** Sui Northern Gas (SNGPL), Sui Southern Gas (SSGC), Nayatel Fiber.
  * **Government & Taxes:** Punjab Excise & Taxation Vehicle Token Tax (e.g. `LEB-19-4821`), FBR Income Tax.
  * **Insurance & Policies:** EFU General Insurance, Jubilee Life Insurance, Adamjee.
  * **Identity Documents:** NADRA Smart CNIC, International Passports, Driving Licenses.
  * **Event & Conference Tickets:** Tech Summit passes, Flight tickets, Train booking slips.
* **Mathematical Integrity Engine:** Automatically validates that $\text{Amount Within Due Date} + \text{Late Surcharge} = \text{Amount After Due Date}$.
* **1-Click Demo Presets:** Instant loading of LESCO bills, Excise vehicle taxes, and conference tickets for rapid demonstration.
* **Extraction Review & Modification:** Interactive form to verify, adjust, and permanently save extracted obligations.

### 4. Multi-Customer Email Dispatcher & Broadcast (`/broadcast`)
* **Multi-Recipient Input Manager:** Enter or paste comma or line-separated customer email lists with real-time valid recipient validation counters.
* **Template Selector:**
  1. 🚨 **10-Day Pre-Deadline Alert Notice:** Pre-formatted with obligation title, provider, consumer reference number, due date, and payment amount.
  2. 📢 **General Customer Broadcast:** Custom markdown announcements and invoices.
* **Live Responsive HTML Email Preview:** Real-time visual rendering of the outgoing email styled in the Stable Audio aesthetic.
* **Elastic Email REST API Engine:** Parallel batch dispatch engine powered by live Elastic Email credentials (`495C83E89B...201D`).
* **Delivery Audit Trail:** Live delivery log table recording recipient, subject, status (`DELIVERED_VIA_ELASTIC_EMAIL`), and timestamp.

### 5. Complete Authentication & Identity Suite
* **Sign In with Google:** 1-Click Google OAuth authentication with verified account selector (`armiishiqbal@gmail.com`) and custom Gmail input support.
* **Email & Password Login:** Standard credential authentication with toggleable eye password visibility preview.
* **Register First ("Don't have an account?"):** Clean registration form capturing Full Name, Email, Password, and Confirm Password.
* **Forgot Password via Email OTP:**
  * Step 1: User enters registered email.
  * Step 2: System dispatches a **6-digit security reset code** to their inbox via Elastic Email.
  * Step 3: User enters the code and sets their new password with instant celebratory confetti.
* **React Portal Viewport Centering:** Modals are mounted directly onto `document.body` via `createPortal`, preventing clipping inside headers or transformed containers.

### 6. Cryptographic Receipt Vault & RAG Search (`/vault`)
* **Immutable SHA-256 Digital Audit Stamps:** Every settled payment generates a cryptographic hash binding consumer reference ID, timestamp, settled amount, and provider.
* **Printable Settlement Slips (`ReceiptModal`):** Downloadable and printable official settlement slips verified by 1Link Kuickpay Sandbox.
* **Chat-With-Your-Vault (RAG Assistant):** Natural language conversational assistant to query past expenses, utility bills, vehicle taxes, and policy numbers.
* **Archive Filtering:** Search obligations by category, provider, reference ID, and settlement status.

### 7. Cashflow & Subscription Radar (`/analytics`)
* **30-Day Liability Forecasting:** Interactive multi-color liability breakdown bar (Electricity, Gas, Vehicle Tax, Insurance).
* **Zombie Subscription Killer:** Detects under-utilized recurring charges and flags cancelable services.
* **Accumulated Late Fee Savings:** Real-time calculation of saved late penalty surcharges.

### 8. Executive User Profile & Notification Center (`/profile`)
* **Identity Management:** Sovereign user profile settings, email notification preferences, and alert window selector (10d, 7d, 5d, 3d).
* **Linked Reference Numbers:** Stores reference IDs for LESCO electricity, SNGPL gas, vehicle registration plates, CNIC, and passports.
* **Live Test Email Dispatcher:** 1-Click test email button verifying live delivery channels to user's inbox.
* **Direct Shortcut to Broadcast Console:** Quick access to the multi-customer email dispatcher.

---

## 🍃 Database & Cloud Storage (MongoDB Atlas)

LifeAdmin integrates with **MongoDB Atlas** for persistent cloud storage and synchronization:
* **Cluster Connection String:** `mongodb+srv://armiishiqbal_db_user:c7ZVfBRUUTeufoox@cluster0.8jnioqm.mongodb.net/lifeadmin?retryWrites=true&w=majority`
* **Target Database:** `lifeadmin`
* **Collections Active:**
  1. `users` — Registered accounts, authentication credentials, and session tokens.
  2. `obligations` — Extracted bills, due dates, amounts, reference IDs, and payment statuses.
  3. `receipts` — Settled payment slips with SHA-256 cryptographic audit hashes.
  4. `broadcasts` — Multi-customer email delivery records and audit trails.
* **Sync API Endpoint:** `/api/db/sync` with offline sovereign local store resilience.

---

## 📧 Email Infrastructure (Elastic Email API)

* **Integrated Key:** `495C83E89B012856BE05F96A8AF329D4A3555630DBC66FF7C3D743DAA1414266683704B4803E52B09C1913D625FF201D`
* **Default Sender:** `alerts@lifeadmin.app`
* **SMTP Gateway:** `smtp.elasticemail.com:2525`
* **Capabilities:**
  * 10-Day Pre-Deadline Proactive Alert Notices
  * Password Reset 6-Digit Verification Codes (OTP)
  * Multi-Customer Parallel Batch Email Broadcasts
  * Live HTML Email Rendering in Stable Audio Theme

---

## 🤖 AI & Multimodal Vision (Google Gemini 2.0)

* **Model:** Gemini 2.0 Flash (`@google/generative-ai`)
* **Capabilities:** High-speed multimodal OCR, layout analysis, structured JSON extraction with schema validation (`lib/types.ts`), and mathematical consistency verification.
* **Intelligent Fallback Engine:** Built-in pattern recognizer for instant offline demonstration and fallback execution.

---

## 🔒 Zero-Trust Human-In-The-Loop (HITL) Security

1. **Human-in-the-Loop (HITL) Execution:** AI autonomously identifies and structures obligations, but **never executes a financial transaction** without explicit user confirmation and PIN entry.
2. **Idempotency Protection:** Approval tokens are single-use cryptographic keys (`crypto.randomUUID()`) that self-invalidate after execution to prevent double spending.
3. **Cryptographic Proof-of-Done:** Every settlement produces an immutable SHA-256 audit hash binding consumer ID, timestamp, settled amount, and provider.
4. **Zero Late Penalty Guarantee:** Proactive 10-day notification alerts safeguard against late fees and regulatory surcharges.

---

## 📁 Detailed Project Directory Manifest

```
d:\project\
├── app/
│   ├── layout.tsx                # Root HTML layout with Inter font and Warm Canvas background
│   ├── page.tsx                  # Executive Console (2-column Lavender hero, urgency timeline)
│   ├── globals.css               # Stable Audio design tokens and custom utility classes
│   ├── calendar/
│   │   └── page.tsx              # Single-page compact calendar matrix container
│   ├── upload/
│   │   └── page.tsx              # Upload & Scan Documents page (Gemini 2.0 Vision)
│   ├── broadcast/
│   │   └── page.tsx              # Multi-Customer Email Dispatcher & Live Preview
│   ├── vault/
│   │   └── page.tsx              # Cryptographic Receipt Vault & Chat-With-Vault RAG
│   ├── analytics/
│   │   └── page.tsx              # Cashflow Radar & Subscription Killer Analytics
│   ├── profile/
│   │   └── page.tsx              # User Profile, Linked Reference IDs & Test Email Dispatcher
│   └── api/
│       ├── approve/route.ts      # HITL 1-Tap settlement & idempotency token verification
│       ├── extract/route.ts      # Gemini 2.0 Vision multimodal document extraction proxy
│       ├── email/route.ts        # Elastic Email dispatcher (Alerts, OTP, Bulk Broadcast)
│       ├── chat-vault/route.ts   # Natural language RAG assistant for vault queries
│       └── db/sync/route.ts      # MongoDB Atlas synchronization and health endpoint
├── components/
│   ├── navbar.tsx                # Header with 9999px toggle pills, "Upload Documents", and auth
│   ├── logo.tsx                  # LifeAdmin Sun-Burst & Vault Emblem (4px square, Lime arc, Amber core)
│   ├── sign-in-modal.tsx         # Google Sign-In, Email/Password, Register, and OTP Reset dialog
│   ├── approval-card.tsx         # 1-Tap settlement card with 4-digit PIN modal
│   ├── calendar-view.tsx         # Compact monthly calendar view with .ics download
│   ├── document-dropzone.tsx     # File drag-and-drop dropzone with demo presets
│   ├── extraction-review.tsx     # Multimodal extraction review and edit form
│   ├── receipt-modal.tsx         # Printable settlement slip with SHA-256 digital stamp
│   ├── notification-center.tsx   # Notification drawer with live pending deadline count
│   ├── daily-reminder-popup.tsx  # Daily 10-day alert modal with audio chime
│   ├── timeline-view.tsx         # Obligation cards filtered by status and category
│   └── cashflow-chart.tsx        # Multi-color 30-day liability breakdown bar
├── lib/
│   ├── auth.ts                   # Client-side session and registered user manager
│   ├── mongodb.ts                # MongoDB Atlas connection client with connection pooling
│   ├── gemini.ts                 # Gemini 2.0 Flash Vision extractor and fallback engine
│   ├── audio.ts                  # Web Audio API chime synthesizer for alert popups
│   ├── calendar-export.ts        # .ics iCalendar standard export generator
│   ├── db.ts                     # LocalStorage sovereign data store manager
│   ├── sample-data.ts            # Default obligations (LESCO, Excise, Nayatel, EFU, NADRA)
│   ├── security.ts               # SHA-256 cryptographic stamp and idempotency generator
│   ├── types.ts                  # TypeScript interfaces (Obligation, ReceiptProof, UserProfile)
│   └── utils.ts                  # Currency formatter, date helpers, cn class merge
├── backend/
│   ├── main.py                   # FastAPI application core with CORS and OpenAPI docs
│   ├── run.py                    # Uvicorn server launcher on port 8000
│   ├── database.py               # Local JSON data store fallback
│   ├── models.py                 # Pydantic data schemas
│   ├── routers/
│   │   ├── extract.py            # Multimodal vision document extraction router
│   │   ├── obligations.py        # CRUD router for obligations and statuses
│   │   ├── approve.py            # HITL execution router with PIN check and SHA-256 stamp
│   │   ├── vault.py              # RAG search and receipt archiving router
│   │   ├── analytics.py          # Cashflow and penalty savings router
│   │   └── email.py              # Email alerts, OTP verification, and bulk broadcast router
│   └── services/
│       ├── email_service.py      # Elastic Email REST API & SMTP dispatch engine
│       ├── mongodb_service.py    # MongoDB Atlas pymongo integration service
│       ├── gemini_service.py     # Gemini Vision API integration service
│       ├── scheduler_service.py  # APScheduler 12-hour automated proactive deadline guardian
│       └── security_service.py   # Python cryptographic SHA-256 hash generator
├── tailwind.config.ts            # Stable Audio color tokens, radii, and negative tracking
└── package.json                  # Dependencies manifest
```

---

## 🛠️ Installation, Setup & Quick Start Guide

### 1. Prerequisites
* **Node.js**: v18.0 or higher
* **Python**: v3.10 or higher
* **npm**: v9.0 or higher

### 2. Install Dependencies

```bash
# Install Next.js Frontend dependencies
npm install

# Install Python FastAPI Backend dependencies
pip install fastapi uvicorn pydantic python-dotenv apscheduler requests pymongo[srv] dnspython
```

### 3. Environment Variables Configuration (`.env.local` & `backend/.env`)

Configure `.env.local` in the project root:

```env
# MongoDB Atlas Database
MONGODB_URI=mongodb+srv://armiishiqbal_db_user:c7ZVfBRUUTeufoox@cluster0.8jnioqm.mongodb.net/lifeadmin?retryWrites=true&w=majority
DATABASE_URL=mongodb+srv://armiishiqbal_db_user:c7ZVfBRUUTeufoox@cluster0.8jnioqm.mongodb.net/lifeadmin?retryWrites=true&w=majority

# Elastic Email API Key
ELASTIC_EMAIL_API_KEY=495C83E89B012856BE05F96A8AF329D4A3555630DBC66FF7C3D743DAA1414266683704B4803E52B09C1913D625FF201D
EMAIL_API_KEY=495C83E89B012856BE05F96A8AF329D4A3555630DBC66FF7C3D743DAA1414266683704B4803E52B09C1913D625FF201D
DEFAULT_SENDER_EMAIL=alerts@lifeadmin.app

# Google Gemini API Key (https://aistudio.google.com/)
GEMINI_API_KEY=

# App Environment
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Build & Run Application

```bash
# Build Next.js Production Bundle
npm run build

# Start Next.js Server (Port 3000)
npm run start

# In a separate terminal, launch FastAPI Backend (Port 8000)
python backend/run.py
```

---

## 📡 API Reference & Endpoints

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/extract` | `POST` | Upload and extract structured data from bills using Gemini 2.0 Flash Vision. |
| `/api/approve` | `POST` | Execute 1-Tap settlement with PIN verification, idempotency token check, and SHA-256 stamp. |
| `/api/email` | `POST` | Dispatches single alert, bulk multi-customer broadcast, or 6-digit OTP reset codes via Elastic Email. |
| `/api/chat-vault` | `POST` | Natural language conversational RAG search over archived receipts and policies. |
| `/api/db/sync` | `GET / POST` | MongoDB Atlas cluster synchronization and database health checks. |
| `http://127.0.0.1:8000/docs` | `GET` | Interactive Swagger / OpenAPI documentation for Python FastAPI Core. |

---

## 📄 License
Licensed under the MIT License. Developed for sovereign life administration, autonomous document intelligence, and multi-channel customer communications.
