# Dynamic QR Attendance

A classroom attendance system built to stop proxy attendance. The faculty screen shows a **QR code that changes every 0.5 seconds**. Students scan it with their own phone and confirm with a **passkey** (fingerprint, face or screen lock), so a screenshot, a shared password or a borrowed phone is not enough to be marked present.

![Python](https://img.shields.io/badge/python-3.12-3776AB) ![Flask](https://img.shields.io/badge/flask-3.x-000000) ![WebAuthn](https://img.shields.io/badge/auth-WebAuthn%20passkeys-3730A3) ![Database](https://img.shields.io/badge/db-PostgreSQL%20%7C%20SQLite-336791) ![Hosting](https://img.shields.io/badge/deploy-Render%20free%20tier-46E3B7)

[Click for the Live site]([https://qr-attendance-84im.onrender.com/login](https://qr-attendance-zero-one17.vercel.app/login))

---

## Contents

1. [Features](#features)
2. [How it works](#how-it-works)
3. [Quick start (local)](#quick-start-local)
4. [Deploy to Render (free)](#deploy-to-render-free)
5. [Using the system](#using-the-system)
6. [Roster file format](#roster-file-format)
7. [Configuration](#configuration)
8. [Security model](#security-model)
9. [Faculty desktop app](#faculty-desktop-app)
10. [API reference](#api-reference)
11. [Project structure](#project-structure)
12. [Free-tier notes and troubleshooting](#free-tier-notes-and-troubleshooting)
13. [Roadmap](#roadmap)

---

## Features

**Attendance**
- Live QR that rotates every 0.5 s, signed on the server so it cannot be forged or replayed.
- Students scan from the browser. No app install is needed.
- Name calling: the faculty page announces "*Name* is present" and the student phone says "You are marked as present" or "You are not enrolled" (browser text-to-speech).

**Identity and anti-cheating**
- Roster-first accounts: students cannot sign up for themselves. Faculty upload a roster and each student activates with a one-time code.
- Passkeys (WebAuthn): every scan needs the student's fingerprint, face or screen lock on the phone that holds their passkey.
- Faculty can reset a student's passkey or reissue an activation code.
- Tamper-evident audit log of logins, scans, resets and roster changes.

**Reports**
- Student dashboard with attendance percentage per subject and a class-by-class history. Anything below 75% is highlighted.
- Faculty report as a student-by-class grid of P/A, with attended count and percentage.
- One-click Excel export.

**Operations**
- Runs on PostgreSQL (hosted) or SQLite (local) with the same code.
- Optional faculty desktop app (Tkinter) for use on a local network.
- Light, academic "notebook" theme, responsive for phones and projectors.

---

## How it works

```
Faculty page / desktop app            Server (Flask)                    Student phone
        │                                   │                                 │
        │  GET next 20 s of signed codes    │                                 │
        ├──────────────────────────────────►│                                 │
        │  shows a new QR every 0.5 s       │                                 │
        │                                   │      camera reads the QR        │
        │                                   │◄── POST /api/scan/begin ────────┤
        │                                   │   checks: signature, age,       │
        │                                   │   enrolled? → one-time challenge│
        │                                   ├────────────────────────────────►│
        │                                   │      passkey prompt (biometric) │
        │                                   │◄── POST /api/scan/finish ───────┤
        │                                   │   verifies passkey signature,   │
        │                                   │   marks attendance, audit log   │
        │  live list + name announced       │                                 │
        │◄──────────────────────────────────┤                                 │
```

**QR payload:** `SQA1.<session_id>.<slot>.<signature>`
- `slot = floor(server_time_ms / 500)`
- `signature = HMAC-SHA256(session_secret, "<session_id>.<slot>")`, truncated to 12 hex characters
- The session secret never leaves the server. The faculty page receives pre-signed codes and swaps them in on a local timer synchronised to server time.
- The server accepts a code up to `GRACE_SLOTS` slots old (default 6, i.e. 3 s) to allow for camera and network delay. The arrival time is stamped before any database work.

---

## Quick start (local)

Requirements: Python 3.10+ (3.12 recommended).

```bash
git clone <your-repo-url>
cd qr-attendance-web
pip install -r requirements.txt

# first faculty account is created from these variables at startup
export FACULTY_USER=prof FACULTY_PASS=choose-a-strong-password FACULTY_NAME="Prof. Sharma"
python app.py          # http://localhost:5000
```

On Windows PowerShell use `$env:FACULTY_USER="prof"` and so on.

Local mode uses SQLite (`attendance.db`) and runs **without passkeys**, because passkeys need a real HTTPS domain (see [Security model](#security-model)). To test passkeys, deploy to a host with HTTPS or use a tunnel such as Cloudflare Tunnel or ngrok and set `REQUIRE_PASSKEY=1`.

---

## Deploy to Render (free)

1. **Push** this folder to a GitHub repository. `render.yaml` must be at the repository root.
2. In the Render dashboard choose **New → Blueprint**, select the repository and apply. This creates a web service and a free PostgreSQL database (Singapore region).
3. Fill in the prompted environment values:

   | Name | Purpose |
   |---|---|
   | `FACULTY_USER`, `FACULTY_PASS`, `FACULTY_NAME` | Creates the first faculty account at startup (the free tier has no shell) |
   | `FACULTY_INVITE` | Optional secret code that lets other faculty self-register at `/register` |

   `SECRET_KEY` and `DATABASE_URL` are filled in automatically.
4. Wait for the status to show **Live**, then open `https://<your-service>.onrender.com` and log in as faculty.

HTTPS is automatic, which is what makes phone cameras and passkeys work.

To update later, push to GitHub and Render redeploys. If a deploy misbehaves, use **Manual Deploy → Clear build cache & deploy**.

---

## Using the system

**Once per class or term (faculty)**
1. Log in at `/login`. Add a subject.
2. Upload the roster (see [format](#roster-file-format)). The result page lists each new student's **activation code**. Codes stay visible later under **Students & passkeys**, with CSV download and print options.
3. Give each student their roll number and code.

**Once per student**
1. Open the site and choose **Activate account**. Enter roll number, activation code and a new password (8+ characters).
2. Tap **Set up passkey** on the phone they will use in class. Do this in class, once.
3. Later logins use the roll number (not case-sensitive) and password.

**Every class**
1. Faculty: open the subject and press **Start attendance**. Show the live QR on the projector. Tap **Name calling** once to enable voice.
2. Students: open the site, tap **Scan to mark attendance**, point the camera at the QR, confirm with fingerprint, face or screen lock. They hear and see "You are marked as present".
3. Faculty: press **End session** when done. Download the Excel report from the subject card.

**Starting over:** on **Students & passkeys** there is a **Start over** box. It makes every student in the subject not activated again with fresh codes and removes their passkeys. It can optionally delete all attendance records for that subject. Type `RESET` to confirm.

---

## Roster file format

Upload `.xlsx` or `.csv` with these columns, in any order. Headers are not case-sensitive.

```csv
name,roll,code
Asha Rao,CS101,MYCODE1
Ravi Das,2421335079,
Meena Kulkarni,CS103,PASS789
```

| Column | Required | Notes |
|---|---|---|
| `roll` (also `roll_no`, `roll number`) | Yes | Matched case-insensitively. Becomes the student's username |
| `name` (any header containing "name") | No | Used on screen and spoken aloud. Falls back to the roll number |
| `code` (or `activation_code`) | No | 6+ letters or digits, **different for every student**. Blank or invalid codes are replaced by random ones, and the result page tells you which |

Re-uploading a roster is safe. Students already enrolled are not duplicated, pending students keep their existing code, and activated students are left untouched.

---

## Configuration

| Variable | Default | Description |
|---|---|---|
| `SECRET_KEY` | none (required on Render) | Signs sessions and encrypts pending activation codes. Keep it stable: changing it makes unactivated codes unreadable (use **New code**) |
| `DATABASE_URL` | unset | PostgreSQL URL. If unset, SQLite is used |
| `DB_PATH` | `attendance.db` | SQLite file path (local mode) |
| `FACULTY_USER`, `FACULTY_PASS`, `FACULTY_NAME` | unset | First faculty account, created at startup if the username does not exist |
| `FACULTY_INVITE` | unset | Enables faculty self-registration with this code. Remove it once your faculty are registered |
| `REQUIRE_PASSKEY` | `1` on Render, `0` locally | Require passkey confirmation for every scan |
| `RP_ID` | auto | Passkey domain. Normally not needed: the server uses the address the student actually visits |
| `GRACE_SLOTS` | `6` | How many 0.5 s slots old a scanned code may be |
| `CHECK_IP` | `0` | `1` = students must share the faculty's public IP (same campus network) |
| `PORT` | `5000` | Local server port |
| `HTTPS` | unset | `1` serves local mode over a self-signed certificate (needs `pyopenssl`) |

---

## Security model

| Threat | Defence |
|---|---|
| Screenshot or photo of the QR | Code expires in about 3 s and is signed per slot |
| Forged or replayed QR | HMAC signature; one-time passkey challenge per scan |
| Shared or stolen password | Scan requires the student's passkey, held on their own phone and unlocked by biometrics or screen lock |
| Claiming another student's roll number | No open sign-up. Accounts exist only from the faculty roster and activate with a one-time code |
| Scanning as another student | Challenges are bound to the logged-in user, single-use and valid for 30 s |
| Cross-site request forgery | Per-session CSRF token on every POST and API call; same-site cookies |
| Clickjacking, MIME sniffing, injection | `X-Frame-Options: DENY`, CSP with `frame-ancestors 'none'`, `nosniff`, HSTS on Render |
| Password guessing, scripted scanning | Database-backed rate limits per IP, per username and per student |
| Quiet edits to records | Hash-chained audit log; `GET /teacher/audit.json` reports whether the chain is intact |
| Deactivated or reset accounts | Student access is re-checked on every request, so resets take effect immediately |

**Known limits**
- The weakest moment is the **first passkey enrolment**: whoever holds the account then owns the passkey. Have students enrol in class.
- Some phones sync passkeys through iCloud or a Google account. Students sharing such an account could share the passkey.
- Colluding students (an absent student who unlocks their own phone while a friend relays a live view of the QR) are not blocked. Planned risk flags address this (see [Roadmap](#roadmap)).
- The audit chain detects edits, but someone with full database access could rebuild it.
- Passkeys require a real domain over HTTPS. They do not work on a LAN IP address.
- The content security policy still allows inline scripts.
- Faculty accounts double as administrators in this version.

---

## Faculty desktop app

`desktop.py` is a Tkinter application for use on a local network. It starts the student web server itself, shows the rotating QR, lists scans live (calling names aloud on Windows), and provides the reports tab with roster upload and Excel export.

```bash
pip install -r requirements-desktop.txt
FACULTY_USER=prof FACULTY_PASS=choose-a-strong-password python desktop.py
```

It runs in cookie-only mode (`REQUIRE_PASSKEY=0`), because passkeys cannot work on a LAN IP. For passkey security, use the hosted web version. The desktop app currently has its own database and is not a client of the hosted server.

---

## API reference

All `POST` requests require a CSRF token (form field `_csrf` or header `X-CSRF-Token`). Student endpoints need a student session, faculty endpoints a faculty session.

**Pages**

| Route | Who | Purpose |
|---|---|---|
| `/login`, `/logout` | all | Sign in and out |
| `/activate` | student | Activate with roll number, code and password |
| `/register` | faculty | Self-register (only when `FACULTY_INVITE` is set) |
| `/student`, `/student/report/<id>` | student | Dashboard and per-subject history |
| `/student/passkey`, `/student/scan` | student | Passkey setup and scanner |
| `/teacher` | faculty | Subjects, roster upload, reports |
| `/teacher/subject/<id>/students` | faculty | Status, codes, passkey reset, start over |
| `/teacher/session/<id>` | faculty | Live QR page |
| `/teacher/subject/<id>/export.xlsx` | faculty | Excel report |
| `/healthz` | public | Health check (returns `ok`) |

**JSON API**

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/session/<id>/tokens` | GET | Next 20 s of signed QR codes plus server time |
| `/api/session/<id>/live` | GET | Present list and enrolled total |
| `/api/passkey/register/options` | POST | Start passkey registration |
| `/api/passkey/register/verify` | POST | Finish passkey registration |
| `/api/scan/begin` | POST | Validate scanned code, issue one-time passkey challenge |
| `/api/scan/finish` | POST | Verify passkey signature and mark attendance |
| `/api/scan` | POST | Cookie-only scan (available only when passkeys are off) |
| `/teacher/audit.json` | GET | Latest audit events and chain integrity |

**Faculty actions (POST):** `/teacher/subject`, `/teacher/subject/<id>/roster`, `/teacher/subject/<id>/start`, `/teacher/subject/<id>/reset-all`, `/teacher/session/<id>/end`, `/teacher/student/<id>/reset`, `/teacher/student/<id>/newcode`.

**Data model:** `users`, `subjects`, `enrollments`, `sessions`, `attendance`, `credentials`, `challenges`, `audit`, `hits` (rate limiting). Tables are created and upgraded automatically at startup.

---

## Project structure

```
qr-attendance-web/
├── app.py                  Flask app: auth, sessions, QR signing, passkeys, reports, audit
├── desktop.py              Faculty desktop app (Tkinter, local network mode)
├── render.yaml             Render Blueprint (web service + free PostgreSQL)
├── Procfile                Start command for other hosts
├── requirements.txt        Server dependencies
├── requirements-desktop.txt  Extra packages for the desktop app
├── static/
│   ├── style.css           Notebook theme
│   ├── pk.js               WebAuthn helpers and CSRF-aware fetch
│   ├── voice.js            Text-to-speech (browser Web Speech API)
│   ├── jsQR.js             QR decoding (fallback scanner)
│   └── qrcode.js           QR generation
└── templates/              Jinja pages (login, activate, student, scan, teacher, session, students, report, codes, passkey)
```

**Built with:** Flask, gunicorn, psycopg2, `webauthn`, `cryptography`, pandas and openpyxl; vanilla JavaScript on the front end; Fraunces and Inter from Google Fonts.

---

## Free-tier notes and troubleshooting

- **Sleeping:** free web services sleep after about 15 idle minutes, and the next request can take up to a minute. Open the site a few minutes before a class or demo.
- **Database expiry:** free Render databases expire after a set period (about 30 days at the time of writing). Check the database page and recreate it when needed. Re-uploading the roster recreates students as not activated.
- **Memory:** the free server has 512 MB. The start command uses one worker with eight threads, and pandas loads only when needed.
- **Site will not load:** open the service in the Render dashboard. Check status (Live, Deploy failed, Suspended) and the **Logs** tab. Try **Clear build cache & deploy**.
- **Passkey setup fails:** the page shows the browser's error code. The phone needs a screen lock set and Chrome with Google Play Services on Android 9+ (or Safari on a recent iPhone). Open the site directly in the browser, not inside another app.
- **"You are not enrolled":** the student's roll number is not in the subject's roster. Upload the roster again.
- **Student cannot log in:** they must activate first. Check **Students & passkeys** for the code, or press **New code**.
- **Names mispronounced:** voices come from the device and cannot be tuned per name.

---

## Roadmap

- Campus network allowlist and optional location check as risk signals
- Risk flags (edge-of-window scans, shared devices) and a faculty review queue
- Random mid-class re-check to catch students who scan and leave
- Desktop app as a client of the hosted server, so passkeys work there too
- Admin role separate from faculty, institutional login, and custom domain support
- Pronunciation overrides for student names
