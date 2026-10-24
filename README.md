# VisionGuard — The Digital Watcher

> **Cameras that only record are a thing of the past.**

VisionGuard is an AI-powered security platform that turns the cameras a building **already has** into a proactive security system. Instead of recording footage that someone checks *after* a crime, VisionGuard watches every camera, understands **where** and **when** something is happening (and later **who** and **what**), and alerts the owner's phone only when the risk is real.

**Live prototype:** [visionguard-ui-three.vercel.app](https://visionguard-ui-three.vercel.app)

Built for **Grameenphone Future Maker** (Round 2 concept pitch) by
**Iftekhar Bin Shoib** and **Musfique Aryan**, American International University–Bangladesh (AIUB).

---

## Table of contents

1. [Why we built it](#1-why-we-built-it)
2. [The problem](#2-the-problem)
3. [The solution](#3-the-solution)
4. [How it works](#4-how-it-works-see--locate--assess--act)
5. [What we have built](#5-what-we-have-built-prototype)
6. [Architecture](#6-architecture)
7. [Tech stack](#7-tech-stack)
8. [Running the prototype](#8-running-the-prototype)
9. [What we will build next](#9-what-we-will-build-next)
10. [Roadmap](#10-roadmap)
11. [Business model](#11-business-model)
12. [Limitations](#12-current-limitations)
13. [Team](#13-team)

---

## 1. Why we built it

One afternoon, my two-year-old nephew walked out of our door and climbed onto a rooftop with no boundary wall. Nobody saw him go. By the grace of Allah, he is safe.

I live in Dhaka, while my mother, my wife and my sister live in Feni, where robbery and dacoity are getting worse. Every night I ask: *is my family safe?*

We had a CCTV camera. But a camera only watches — it does not warn. So we asked: **what if the camera could think?**

## 2. The problem

- **1,339** robbery and dacoity cases were reported in Bangladesh between **January and June 2025** (367 robbery, 972 dacoity) — roughly seven every day. *(Source: Police Headquarters statistics, reported by Prothom Alo.)*
- **Footage arrives too late.** Recordings are reviewed after the incident, when it is too late to step in.
- **Human attention has limits.** Nobody can watch many feeds all day without losing focus.
- **Alert fatigue.** Basic motion alerts fire on cats, shadows and visitors, so the important alert gets ignored.

## 3. The solution

**One intelligent watcher for every camera.**

| | Traditional CCTV / DVR | Single smart cameras | **VisionGuard** |
|---|---|---|---|
| Scope | Records many cameras | One camera per app | One system for every connected camera |
| Understanding | None | Motion / basic person alerts | Context-aware: where, when, who |
| Setting rules | Usually a technician | Basic per-camera settings | Owner draws zones and sets hours |
| Alerts | None in real time | Alert on any movement | Only when risk is real, with reasons |
| New hardware | — | New cameras required | Works with existing cameras |

**Key ideas**

- **No new cameras, no rewiring.** VisionGuard connects to the building's existing DVR/NVR.
- **No technician.** The owner draws a restricted zone on the camera view and sets its hours — simple enough for anyone.
- **Context, not just motion.** A stranger at the gate at noon is a visitor; the same person on the rooftop at midnight is a risk.

## 4. How it works: See → Locate → Assess → Act

| Stage | What happens |
|---|---|
| **1. See** | Detect people in every frame (later: faces, children, weapons, behaviour). |
| **2. Locate** | Identify which camera and whether the person is inside a restricted zone. |
| **3. Assess** | The context engine weighs location, time and the owner's rules into a risk score. |
| **4. Act** | Send an alert with a photo and the reasons — only when the risk is high. |

## 5. What we have built (prototype)

The current prototype is a working web app that demonstrates the full core workflow, using a **phone as the camera**.

### ✅ Detection
- Person detection with **YOLOv8n**, running **in the browser** (onnxruntime-web). No server GPU needed.

### ✅ Owner-drawn restricted zones
- Draw a polygon zone directly on the camera view.
- Set **restricted hours** for each zone.
- A person counts as "inside" if their **feet** are in the zone **or** at least **35% of their body** overlaps it (so partly-inside people still trigger).

### ✅ Context engine v1 (rule-based risk score)
| Signal | Points |
|---|---|
| Person inside a restricted zone | +40 |
| During the zone's restricted hours | +30 |
| Night time | +15 |

| Score | Action |
|---|---|
| ≥ 20 | Logged |
| ≥ 50 | Alert sent |
| ≥ 80 | Urgent alert |

Every alert lists **why** it fired (e.g. "inside Rooftop zone · restricted hours · night").

### ✅ Alerts
- **Telegram alerts** with the snapshot, risk score and reasons (server route with same-origin check and rate limiting).
- **Alert sounds** in the dashboard.
- **Camera health warnings:** camera blocked/covered and camera offline.
- Alerts page with photo, score and reasons for each event.

### ✅ Live camera from a phone
- A phone streams live video to the dashboard over **WebRTC** (PeerJS) using a pairing code.
- **Cloudflare TURN relay** as a fallback when a direct connection isn't possible.
- The view shows whether the link is a **direct connection** or **via relay**.

### ✅ Dashboard and settings
- Multi-page dashboard with sidebar navigation (cameras, live view, zones, alerts, analysis panel).
- Analysis panel showing each step of the decision (detection → zone check → risk score).
- **Settings page:** alert-sound toggle and test, Telegram status, toggle and test message, setup steps.
- Simulated camera mode with "person walks in" and "cover camera" actions for demos.

## 6. Architecture

### Prototype (today)

```
Phone camera ──WebRTC──▶ Browser dashboard
                           ├─ YOLOv8n (in browser)
                           ├─ Zone check + risk score
                           └─▶ /api/notify/telegram ──▶ Owner's Telegram
```

### Final product (planned)

```
Existing cameras (analog / IP)
        │
        ▼
Existing DVR / NVR
        │  RTSP / ONVIF
        ▼
VisionGuard gateway  ← small box we provide & install (or software on an existing PC)
  ├─ Fast local checks: person / motion / zones
  └─ Sends only key frames ─▶ VisionGuard cloud AI (heavy models: face, weapon, behaviour)
        │
        ▼
Context engine ("the brain") ─▶ Risk score ─▶ Alert + photo on the owner's phone
                                          └─▶ Cloud dashboard + on-demand live view (WebRTC)
```

**Why a hybrid edge + cloud design**
- Video is heavy (one camera ≈ 10–20 GB/day), so streaming everything to the cloud is costly and unreliable.
- The gateway filters locally and sends **only important frames**, keeping internet use and cost low.
- Heavy AI runs in our cloud, so models improve for every customer at once.
- Privacy: full video stays in the building; only snapshots leave.
- **Zero hassle for the customer:** we (or a partner installer) plug the box in beside the recorder; the owner only draws zones in the app.

## 7. Tech stack

| Area | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript |
| State | Zustand (with persistence) |
| AI in browser | YOLOv8n via onnxruntime-web |
| Live video | WebRTC (PeerJS), Cloudflare TURN relay |
| Alerts | Telegram Bot API (server route), Web Audio |
| Hosting | Vercel |
| Model training (planned) | Roboflow datasets, custom annotations, Kaggle (2× T4) |

## 8. Running the prototype

```bash
git clone https://github.com/IFTI737/visionguard-ui.git
cd visionguard-ui
npm install
npm run dev
```

Open `http://localhost:3000`.

**Optional configuration** (environment variables, set locally in `.env.local` or in Vercel):
- Telegram bot token and chat ID — for Telegram alerts.
- Cloudflare TURN credentials — for the relay fallback on the live phone camera.

> Check the repository's environment setup for the exact variable names.

**Quick demo**
1. Open the site on a laptop and on a phone; pair the phone as a camera with the code.
2. Draw a restricted zone on the live view and set its hours.
3. Walk into the zone → the analysis panel shows the zone check and risk score.
4. The alert appears on the dashboard and on Telegram with the photo and reasons.

## 9. What we will build next

### 🧠 Context engine — "the brain"
Today the brain is a rule-based score. Next, it becomes a multi-signal engine that combines **who, what, where, when and how**:

| Signal | Example |
|---|---|
| **Who** | Known family member / staff vs unknown person |
| **What** | Adult, child, weapon, object left behind |
| **Where** | Rooftop, staircase, gate, parking, restricted zones |
| **When** | Day / night, restricted hours, unusual time for this camera |
| **How** | Loitering, running, climbing, fighting, repeated visits |
| **History** | Same unknown person seen across several cameras or days |

Each signal adds to (or reduces) the risk score, and every alert explains its reasons. A known family member on the rooftop is fine; an unknown person loitering near the gate at 2 AM is not.

### 👶 Child detection and child-safety zones
- Train a custom model with **child** and **adult** classes.
- **Child-safety zones** (rooftop, staircase, main door, balcony, water tank): alert immediately when a child enters, even in daytime.
- This directly addresses our story: *"your child is heading to the rooftop."*

### 🚶 Suspicious behaviour detection
- **Loitering:** a person staying too long in one area.
- **Climbing / fence jumping:** a person over a wall or gate.
- **Running / sudden movement** in quiet areas or at night.
- **Fighting / aggression** detection.
- **Repeated visits:** the same unknown person returning many times.
- Built with person tracking across frames (movement path, dwell time) plus a custom action model.

### 🙂 Face recognition (second prototype)
- Detect a face, convert it into a numeric signature, and compare it with the people the owner enrolls (family, staff).
- Output: **known / unknown**, which feeds the context engine.
- Runs privately, opt-in, with owner consent.

### 🔪 Weapon detection
- Custom YOLO model fine-tuned on Roboflow data with our own annotations.
- A detected weapon adds a large risk score → **urgent alert**.
- Will be tested carefully for false alarms before going live.

### 🔌 Real building connection
- Gateway that reads RTSP/ONVIF streams from a real DVR/NVR.
- Multi-camera view and one dashboard for many buildings.
- Hybrid edge + cloud AI as described above.

### 📱 Product polish
- Mobile app and push notifications (beyond Telegram).
- Multiple users per building (owner, family, guard) with permissions.
- Alert history, search and daily summaries.

## 10. Roadmap

| Phase | Focus | Outcome |
|---|---|---|
| **Now — Prototype** | Zones, person detection, risk score, photo alerts, phone as camera | Proven core workflow ✅ |
| **Next — Smarter AI** | Child detection, suspicious behaviour, face recognition, weapon detection, context engine v2 | A real "brain" |
| **Building pilot** | Gateway connected to one real building's DVR/NVR | Measured accuracy, false alerts, response time, cost |
| **Residential rollout** | Easy onboarding, permissions, multi-camera | Repeatable deployment |
| **Later** | Offices, schools, shops | New markets once the pilot is validated |

## 11. Business model

- **Customers:** apartment buildings first, then shops, offices and schools.
- **Monthly subscription per building**, with the gateway box included or rented, so there is no big upfront cost.
- **Plans** (to be validated in the pilot): Basic (few cameras) · Building (full building) · Pro (face, weapon, behaviour, many users).
- **Channels:** local CCTV installers (commission/revenue share), building committees, and telecom/internet partners.
- **Pilot will measure:** alert speed, false alerts, cost per building and willingness to pay.

## 12. Current limitations

- The prototype uses a **phone as the camera**; it is not yet connected to a real DVR/NVR.
- Detection **accuracy and false-alarm rates have not been measured** in real conditions.
- The context engine is **rule-based** today; face, child, weapon and behaviour detection are **planned**, not built.
- Alerts and live view need an internet connection.
- Telegram is a prototype alert channel; a production app is planned.

## 13. Team

| Name | Role |
|---|---|
| **Iftekhar Bin Shoib** | Idea, product, development |
| **Musfique Aryan** | Development, demo |

American International University–Bangladesh (AIUB) · Grameenphone Future Maker 2026

---

*VisionGuard — a digital watcher that never sleeps.*
