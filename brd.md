# Business Requirements Document
## dGTL Retain — AI-Powered Call Intelligence & Retention Platform
### Grant Thornton Bharat LLP | Digital & Analytics Practice
#### Version 2.0 | Confidential | Director Review Draft

---

> **Document Classification:** Confidential — Internal & Client-Facing (Director Level)
> **Product Name:** dGTL Retain
> **Developed By:** Grant Thornton Bharat LLP — Digital & Analytics Practice
> **Platform Family:** dGTL Suite
> **UI Theme:** Light — aligned to dGTL Pulse design system
> **Date:** June 2026
> **Status:** Draft for Partner Approval

---

## 1. Executive Summary

dGTL Retain is Grant Thornton's proprietary AI-augmented call intelligence and retention platform, purpose-built for life insurance contact centres and distribution operations. It is a product within the dGTL Suite — Grant Thornton's enterprise digital analytics ecosystem.

The platform is designed to solve a structural problem in insurance customer operations: **conversations happen, but intelligence is lost.** Every call between an agent and a policyholder contains signals — retention risk, compliance gaps, upsell opportunity, emotional tone, objection patterns — that today are either missed entirely or surface weeks later through manual audit sampling.

dGTL Retain captures these signals in real time and post-call, presenting them as actionable intelligence to agents, supervisors, and senior leadership through three distinct operational lenses:

1. **Live Call Monitoring** — Real-time AI nudges and sentiment tracking during an active customer conversation
2. **Stored Call Recording Intelligence** — Post-call AI analysis of uploaded or archived call recordings with full transcript, sentiment timeline, and compliance scoring
3. **Manager View** — Aggregated team performance, coaching queue, and retention KPI dashboard for supervisors and business heads

The platform is built for demonstration and pilot deployment. All AI intelligence is simulated through predefined workflows and static response libraries, designed to create the experience of a fully operational AI system.

---

## 2. Business Problem Statement

### 2.1 The Conversation Intelligence Gap

Insurance contact centres process thousands of calls daily. The intelligence contained within these calls — customer intent, emotional trajectory, product objections, compliance adherence — is largely invisible to the organisation in real time. Post-call quality audits sample fewer than 5% of calls and return findings with a 7–14 day lag, by which point intervention is no longer possible.

### 2.2 The Agent Performance Gap

Agents operate without real-time guidance. When a customer escalates, expresses churn intent, or presents a life-event upsell signal, the agent must rely entirely on personal training and instinct. There is no in-call intelligence layer to surface the right response, script, or product suggestion at the right moment.

### 2.3 The Manager Visibility Gap

Supervisors manage teams of 15–30 agents but have no real-time view of call quality, customer sentiment, or compliance adherence across their team. Coaching decisions are based on weekly reports, not live signals. High-risk calls — where a customer is on the verge of lapsing, escalating, or churning — are invisible until after the call ends.

### 2.4 The Retention Intelligence Gap

Retention functions receive policy lapse data after the fact. The call that preceded the lapse — which contained early warning signals — was never analysed. There is no mechanism to connect conversation intelligence to retention outcomes at scale.

---

## 3. Vision Statement

> *"To make every insurance conversation a source of intelligence — turning each call into a retention signal, every agent into a guided expert, and every supervisor into a real-time performance leader."*

dGTL Retain transforms the insurance contact centre from a cost centre into a retention intelligence engine — where every conversation is heard, analysed, and acted upon before the customer is lost.

---

## 4. Business Objectives

| # | Objective | Target Outcome |
|---|-----------|---------------|
| BO-01 | Surface real-time retention risk during live calls | Enable agent intervention before churn signal escalates |
| BO-02 | Analyse 100% of recorded calls (vs 5% manual audit) | Full call coverage; eliminate audit sampling gap |
| BO-03 | Reduce compliance breach rate through in-call guidance | Reduce post-call compliance flags by 40% |
| BO-04 | Equip supervisors with live team performance intelligence | Enable real-time coaching decisions, not weekly retrospective ones |
| BO-05 | Connect conversation intelligence to retention KPIs | Build causal link between call quality and policy lapse outcomes |
| BO-06 | Enable non-technical business users to self-serve call insights | Reduce dependency on QA team for performance intelligence |

---

## 5. Stakeholders

### 5.1 Platform Stakeholders

| Role | Interest in dGTL Retain |
|------|------------------------|
| Contact Centre Head | End-to-end call quality, agent performance, compliance adherence |
| Chief Retention Officer | Correlation between call intelligence and lapse outcomes |
| Quality Assurance Manager | 100% call coverage; automated scoring; coaching queue management |
| Compliance Officer | Real-time and post-call compliance script adherence monitoring |
| Zonal / Branch Manager | Team-level performance; live call monitoring; agent coaching |
| Call Centre Agent | Real-time nudges; post-call feedback; performance scorecard |
| HR / Training Team | Coaching module inputs; training need identification |

### 5.2 Grant Thornton Engagement Team

| Role | Responsibility |
|------|---------------|
| Engagement Partner | Solution positioning, client relationship, sign-off |
| Solution Architect | dGTL Retain configuration, agent simulation design |
| Business Analyst | BRD, screen specification, workflow design |
| UX Designer | UI replication aligned to dGTL Pulse design system (light theme) |
| QA Lead | Demo walkthrough validation; workflow continuity testing |

---

## 6. User Personas

### Persona 1 — The Call Centre Agent
**Profile:** Front-line agent handling 40–80 inbound/outbound calls per day  
**Goal:** Handle each call confidently, resolve issues, and retain customers  
**Pain Point:** No real-time guidance; no visibility into how the customer is feeling; compliance scripts forgotten under pressure  
**dGTL Retain Usage:** Live Call Monitoring view; receives real-time nudges; views own post-call scorecard  
**Key Need:** "Tell me what to say, right now, in this moment."

### Persona 2 — The Quality Assurance Analyst
**Profile:** QA team member responsible for evaluating call recordings and agent compliance  
**Goal:** Review calls efficiently; identify coaching opportunities; report compliance status  
**Pain Point:** Can only sample 5% of calls manually; findings arrive too late to be actionable  
**dGTL Retain Usage:** Stored Call Recording Intelligence; uploads or accesses archived calls; reviews AI-generated transcript, sentiment, and compliance analysis  
**Key Need:** "Analyse every call, not just the ones I have time to listen to."

### Persona 3 — The Supervisor / Branch Manager
**Profile:** Team leader managing 15–30 agents across an operations floor or territory  
**Goal:** Monitor team performance in real time; identify calls requiring intervention; manage coaching queue  
**Pain Point:** No live visibility across team; coaching based on weekly reports; high-risk calls missed  
**dGTL Retain Usage:** Manager View; live team performance board; call queue; coaching recommendations  
**Key Need:** "Show me which call needs my attention right now."

### Persona 4 — The Retention / Business Head
**Profile:** Senior leader overseeing retention strategy and contact centre performance  
**Goal:** Understand aggregate performance trends, retention signal correlation, and team health  
**Pain Point:** Executive reports are static, lagged, and not connected to conversation-level intelligence  
**dGTL Retain Usage:** Manager View (Executive tier); aggregated KPIs; AI-generated performance summaries  
**Key Need:** "Give me the intelligence, not just the numbers."

---

## 7. Scope

### 7.1 In Scope

- **Use Case 1:** Live Call Monitoring — real-time sentiment, nudges, compliance checklist, customer context panel
- **Use Case 2:** Stored Call Recording Intelligence — file upload, audio playback, AI transcript, sentiment timeline, compliance score, coaching flags
- **Use Case 3:** Manager View — live team dashboard, flagged call queue, agent scorecards, coaching recommendation engine
- Light theme UI aligned to dGTL Pulse design system
- Simulated AI agent behaviour across all three use cases
- Demo-mode data — static, pre-loaded, curated for presentation
- Example call recording file (WAV/MP3) with pre-scripted AI analysis response
- Full end-to-end workflow — no broken transitions

### 7.2 Out of Scope

- Live telephony system integration (e.g., Genesys, Avaya, Cisco)
- Real speech-to-text engine integration
- Real LLM or AI model API calls
- CRM write-back or workflow automation execution
- Mobile application
- HR system integration for coaching records

### 7.3 Assumptions

> **[A-01]** All AI intelligence displayed is simulated. Responses are pre-authored static strings returned via keyword matching and scripted workflow logic — not generated by a live AI model.

> **[A-02]** Live Call Monitoring simulates a real-time call using a scripted conversation that plays out on a timer, with nudges firing at predefined trigger points.

> **[A-03]** Stored Call Recording upload accepts a pre-provided demo WAV/MP3 file. The AI analysis response is a fixed, pre-authored output tied to the demo file's unique identifier.

> **[A-04]** The audio player in Use Case 2 streams the uploaded file directly in-browser. No server-side storage occurs in the demo environment.

> **[A-05]** Manager View data — team performance metrics, agent scorecards, flagged call queue — is entirely pre-loaded static data curated for visual demonstration.

> **[A-06]** The platform UI replicates the dGTL Pulse light theme: white background, grey sidebar, blue and purple accent palette, clean sans-serif typography (Sora / Inter), card-based widget layout.

> **[A-07]** No personally identifiable information (PII) is present in the demo dataset. All customer names, policy numbers, and agent identifiers are synthetic.

---

## 8. Solution Overview

dGTL Retain is structured as a **three-module platform**, each serving a distinct operational audience and use case. All three modules share a unified design system, data layer, and navigation framework — giving the product a coherent, enterprise-grade experience.

```
┌──────────────────────────────────────────────────────────────┐
│                      dGTL Retain                             │
│              Grant Thornton | dGTL Suite                     │
├──────────────────┬───────────────────┬───────────────────────┤
│  MODULE 1        │  MODULE 2         │  MODULE 3             │
│  Live Call       │  Stored Call      │  Manager              │
│  Monitoring      │  Recording        │  View                 │
│                  │  Intelligence     │                       │
├──────────────────┼───────────────────┼───────────────────────┤
│  Agent-facing    │  QA-facing        │  Supervisor-facing    │
│  Real-time       │  Post-call        │  Aggregated           │
│  Nudge engine    │  Upload & analyse │  Team intelligence    │
└──────────────────┴───────────────────┴───────────────────────┘
```

---

## 9. High-Level Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                  TELEPHONY / RECORDING LAYER (Simulated)         │
│   Live Audio Stream (simulated)  │  Stored Audio File (upload)   │
└──────────────────────┬───────────────────────┬───────────────────┘
                       │                       │
                       ▼                       ▼
┌──────────────────────────────────────────────────────────────────┐
│                   dGTL RETAIN — AI LAYER (Simulated)             │
│  STT Engine (sim)  │  Sentiment Engine (sim)  │  NLP Engine (sim)│
│  Compliance Monitor│  Intent Classifier (sim) │  Risk Scorer     │
└──────────────────────────────────┬───────────────────────────────┘
                                   │
                                   ▼
┌──────────────────────────────────────────────────────────────────┐
│                   AGENT ORCHESTRATION LAYER                      │
│  Live Nudge Agent  │  Transcript Agent  │  Compliance Agent      │
│  Investigate Agent │  Coaching Agent    │  Manager Intel Agent   │
└──────────────────────────────────┬───────────────────────────────┘
                                   │
                                   ▼
┌──────────────────────────────────────────────────────────────────┐
│                   dGTL RETAIN — PRESENTATION LAYER               │
│  Module 1: Live Call  │  Module 2: Recording  │  Module 3: Mgr   │
│  Light Theme UI · dGTL Pulse Design System · Card-based Layout   │
└──────────────────────────────────────────────────────────────────┘
```

---

## 10. End-to-End Platform Workflow

```
[User Login — dGTL Retain]
         │
         ▼
[Home — Module Selection: Live | Recording | Manager]
         │
    ┌────┴──────────────────────────┬──────────────────────────────┐
    ▼                               ▼                              ▼
[MODULE 1]                    [MODULE 2]                    [MODULE 3]
Live Call Monitoring          Stored Recording              Manager View
         │                         │                              │
    ┌────┴────┐               ┌────┴────┐                  ┌──────┴──────┐
    ▼         ▼               ▼         ▼                  ▼             ▼
[Call       [Nudge       [Upload    [AI Analysis        [Live         [Flagged
connects]   fires]       Recording] renders]            Team Board]   Call Queue]
    │         │               │         │                  │             │
    ▼         ▼               ▼         ▼                  ▼             ▼
[C360     [Agent       [Playback  [Coaching            [Agent       [Coaching
Context]  acts]        audio]     flag generated]      Scorecard]   Module]
    │                       │                              │
    ▼                       ▼                              ▼
[Post-call             [Export                       [Summary
Summary]               Report]                       Generation]
```

---

## 11. Use Case 1 — Live Call Monitoring

### 11.1 Purpose

Provide the call centre agent with a real-time intelligence overlay during an active customer call — surfacing customer sentiment, intent signals, compliance checklist status, and contextual nudges at the moment they are most actionable.

### 11.2 Screen Layout (Light Theme — dGTL Pulse Aligned)

**Top Bar:** dGTL Retain logo (left); module tabs (Live | Recording | Manager); "On Call" live badge; agent avatar (top right)

**Customer Context Bar (Below Top Bar):**
- Customer avatar + name + policy number
- Key flags: NPS tier, churn risk level, lifetime value, call count (this month)
- Live call timer (green, incrementing)

**Sentiment Progress Bar:**
- Full-width bar below context strip
- Colour transitions: Blue (Neutral) → Amber (Cautious) → Red (Frustrated) → Green (Resolved)
- Sentiment score (0–100) and emotion label update in real time

**Main Panel — Two Column:**

*Left (70% width): Live Transcript Feed*
- Scrolling transcript with speaker labels (AGENT / CUSTOMER)
- Utterances appear in real time with sentiment badge per utterance
- Highlight styling: amber background for trigger phrases, green for positive signals
- Typing indicator (animated dots) while next utterance processes

*Right (30% width): Intelligence Panel*
- Live Sentiment Gauge (circular; colour-coded)
- Customer Context mini-cards (Policy, Claim/Service status, Contact history, LTV)
- Detected Intents (with confidence scores)
- Compliance Checklist (checkboxes; green tick = done; red border = missed)

**Bottom Strip — Nudge Area:**
- Header: "Real-time Nudges"
- Nudge cards appear dynamically as triggers fire
- Four nudge types, colour-coded:
  - 🔴 De-escalation (red left border) — frustration threshold crossed
  - 🟡 Empathy Cue (amber left border) — agent talk ratio exceeded
  - 🟢 Upsell Opportunity (green left border) — life-event keyword detected
  - 🟣 Compliance Alert (purple left border) — mandatory script not recited

### 11.3 Detailed User Journey — Live Call Monitoring

| Step | Entry Point | User Action | System Action | Simulated AI Action | Output | Next Screen |
|------|------------|-------------|---------------|---------------------|--------|-------------|
| 1 | Module home | Agent clicks "Live Call Monitoring" | Module loads; awaits call connection | — | Empty call screen with "Awaiting call…" state | Live Call screen |
| 2 | Call connects | Call initiates (simulated auto-start) | Customer Context Bar populates with pre-loaded C360 data; timer starts | Retention Insight Agent pre-loads customer risk profile | Customer name, policy, risk flags visible in header | Active call view |
| 3 | Conversation begins | Agent greets customer (scripted) | First utterance appears in transcript feed | Sentiment Agent assigns baseline sentiment (Neutral, score: 62) | Sentiment bar shows blue; first transcript bubble rendered | Same screen |
| 4 | Customer expresses frustration | Customer utterance triggers frustration keywords | Sentiment bar shifts amber → red; utterance highlighted | Frustration Classifier detects score crossing 0.70 threshold | Sentiment score drops to 28; bar turns red | Same screen |
| 5 | Nudge fires | System detects 2 consecutive frustrated utterances | De-escalation nudge card appears in bottom strip | Live Nudge Agent selects appropriate nudge from library; renders card | Red nudge card with suggested de-escalation script | Same screen |
| 6 | Agent acts on nudge | Agent clicks "Use this" on nudge card | Nudge card dims (acted); compliance item ticked | — | Compliance checklist updates; sentiment begins recovering | Same screen |
| 7 | Life-event keyword detected | Customer mentions "beti ka college" / child's education | Upsell opportunity nudge fires | Intent Classifier detects life-event keyword at confidence 0.81 | Green nudge card with product suggestion | Same screen |
| 8 | Escalation ticket raised | Agent commits to follow-up | Compliance checklist item: escalation ticket — checked | — | All checklist items green | Same screen |
| 9 | Call ends | Agent wraps call | Post-call summary generates automatically | Summary Agent compiles transcript + sentiment + compliance into structured summary | Post-call summary panel opens | Post-call Summary screen |
| 10 | Post-call review | Agent reviews summary | Summary displayed with flags and coaching notes | — | Option to save, share, or route to Manager View | Module home |

### 11.4 Nudge Trigger Rules — Live Call

| Nudge Type | Trigger Condition | Timing |
|-----------|------------------|--------|
| De-escalation | Frustration score > 0.70 for 2 consecutive utterances | Fires within 1.2s of trigger |
| Empathy Cue | Agent talk ratio > 60% sustained for 90 seconds | Fires at 90-second mark |
| Upsell Opportunity | Life-event keywords detected (education, marriage, retirement, child, new home) | Fires within 0.8s of keyword |
| Compliance Alert | Mandatory script (e.g., grievance redressal) not recited by 8-minute mark OR on churn mention | Fires immediately on churn keyword |

---

## 12. Use Case 2 — Stored Call Recording Intelligence

### 12.1 Purpose

Enable quality assurance analysts, supervisors, and retention managers to upload or access archived call recordings and receive a full AI-generated intelligence report — covering transcript, sentiment timeline, compliance score, intent analysis, and coaching recommendations — without listening to the entire call manually.

### 12.2 Demo Recording — Specification

For demonstration purposes, Grant Thornton will provide a **pre-produced demo audio file** with the following characteristics:

| Attribute | Specification |
|-----------|--------------|
| File name | `demo_call_recording_AML_LP84429.wav` |
| Duration | 9 minutes 42 seconds |
| Language | Hindi + English (Hinglish) |
| Scenario | Policy lapse concern; agent mishandles escalation; churn threat issued; partial upsell opportunity missed; compliance script absent |
| Speakers | Two speakers: AGENT (Vikram) and CUSTOMER (Ramesh) |
| File format | WAV (PCM 16-bit, 16kHz, stereo) — also available as MP3 |
| Trigger phrase at 4:12 | "Main surrender kar lunga apni policy" (I will surrender my policy) — primary demo anchor moment |

### 12.3 Pre-Scripted AI Analysis Output (Triggered by Demo File Upload)

When the demo file is uploaded, the following intelligence report is returned after a simulated 4-second processing animation:

---

**dGTL Retain — Call Intelligence Report**
*File: demo_call_recording_LP84429.wav | Duration: 9m 42s | Processed: [timestamp]*

**Call Summary**
> The customer called regarding a claim pending for 18 days — his third contact for the same issue. Sentiment escalated sharply at 4:12 when the agent used policy-deflection language ("we cannot commit to a timeline"), triggering an explicit surrender threat. An education plan upsell opportunity was identified at 6:30 (customer mentioned daughter's upcoming college) but was not converted. The call closed with an escalation ticket and a 48-hour callback commitment.

**Overall Call Score: 54/100** *(Needs Improvement)*

| Dimension | Score | Status |
|-----------|-------|--------|
| Empathy | 54/100 | ⚠ Below threshold |
| Resolution | 42/100 | 🔴 Critical |
| Clarity | 78/100 | ✅ Acceptable |
| Compliance | 38/100 | 🔴 Critical |
| Upsell Execution | 20/100 | 🔴 Missed |

**Sentiment Timeline Highlights**
- 0:00–3:10 — Neutral; customer providing context
- 3:10–5:40 — Frustrated; peak frustration at 4:28 (surrender threat)
- 5:40–7:20 — Cautious; partial de-escalation achieved
- 7:20–9:42 — Partially resolved; call closed with ticket

**Compliance Flags (2 Critical)**
1. 🔴 IRDAI Grievance Redressal Script not recited despite explicit churn signal at 4:28
2. 🔴 Formal complaint channel not offered to customer

**Missed Opportunity**
- Upsell signal detected at 6:30 (education planning). Agent acknowledged but did not present product. Estimated revenue impact: ₹18,000/year premium (Education Plan).

**Recommended Coaching Modules**
1. Handling Claim Delay Objections — 18 min (Priority: High)
2. Empathetic De-escalation Techniques — 22 min (Priority: High)
3. IRDAI Compliance Scripts — 8 min (Priority: Mandatory)

---

### 12.4 Screen Layout — Stored Recording Intelligence

**Top Section — Upload Area:**
- Drag-and-drop upload zone: "Drop your call recording here, or click to browse"
- Accepted formats: WAV, MP3, M4A (max 200 MB)
- Upload progress bar (simulated: 1.5 seconds)
- Processing animation: "AI agents analysing your call…" (4-second countdown with named agent labels)

**Post-Upload Layout — Three Panel View:**

*Panel A (Left — 30%): Call Metadata & Audio Player*
- File name, duration, upload timestamp
- Speaker detection labels (Agent / Customer)
- **Audio Player:**
  - Standard HTML5 player controls (Play/Pause, Seek, Volume, Speed: 1x / 1.5x / 2x)
  - Waveform visualisation (static graphic, pre-rendered)
  - Timestamp markers on waveform at flagged moments (4:12, 6:30)
  - Clicking marker jumps audio to that timestamp

*Panel B (Centre — 40%): Full Transcript & Sentiment*
- Scrollable transcript with speaker labels and timestamps
- Per-utterance sentiment badge (Neutral / Cautious / Frustrated / Calm)
- Highlighted phrases: amber = compliance risk, green = positive signal, red = churn trigger
- Search within transcript (keyword highlight)

*Panel C (Right — 30%): AI Intelligence Report*
- Call Score (large number, colour-coded)
- Dimension scorecards (Empathy, Resolution, Clarity, Compliance, Upsell)
- Sentiment Timeline (area chart, colour-coded zones)
- Compliance Flags (red alert cards)
- Coaching Recommendations (clickable module cards)
- Export Report button (PDF / Excel)

### 12.5 Detailed User Journey — Stored Call Recording

| Step | Entry Point | User Action | System Action | Simulated AI Action | Output | Next Screen |
|------|------------|-------------|---------------|---------------------|--------|-------------|
| 1 | Module home | QA analyst clicks "Stored Call Recording Intelligence" | Upload screen loads | — | Upload zone visible | Recording Intelligence screen |
| 2 | Upload screen | Drags demo WAV file into upload zone | File detected; upload progress bar runs (1.5s) | — | "File uploaded successfully" confirmation | Same screen |
| 3 | Upload complete | System begins processing | Processing overlay: "AI agents analysing your call…" with named agent labels and 4-second animation | Transcript Agent, Sentiment Agent, Compliance Agent, Coaching Agent all display as "Running…" then "Complete" | All agent status lights turn green | Analysis results screen |
| 4 | Results load | User reviews Intelligence Report panel | All three panels render simultaneously | — | Call Score, sentiment timeline, compliance flags, transcript all visible | Same screen |
| 5 | Audio playback | User clicks Play on audio player | Audio begins streaming from uploaded file | — | Waveform animates; timestamp counter increments | Same screen |
| 6 | Timestamp marker click | User clicks "4:12" marker on waveform | Audio jumps to 4:12 | — | Transcript auto-scrolls to 4:12 utterance; relevant section highlighted | Same screen |
| 7 | Transcript review | User reads transcript; hovers over flagged utterance | Tooltip appears: "IRDAI Grievance Script required here" | Compliance Agent annotation | Flag details displayed in tooltip | Same screen |
| 8 | Coaching module | User clicks coaching recommendation card | Module detail modal opens | Coaching Agent compiles pre-scripted module recommendation with rationale | Module name, duration, priority, and "Assign to Agent" button | Coaching modal |
| 9 | Assign coaching | User clicks "Assign to Agent" | Simulated assignment confirmation toast: "Module assigned to [Agent Name]" | — | Green toast notification | Same screen |
| 10 | Export | User clicks "Export Report" | PDF generation animation (1.5s) | — | Pre-rendered PDF downloads | Same screen |
| 11 | Route to Manager | User clicks "Flag for Manager Review" | Record appears in Manager View flagged queue | — | Success toast; record visible in Module 3 queue | Manager View (optional navigation) |

---

## 13. Use Case 3 — Manager View

### 13.1 Purpose

Provide supervisors, branch managers, and business heads with a real-time and historical view of team call performance, active call monitoring, flagged call queue, agent scorecards, and AI-generated coaching recommendations — enabling proactive team management rather than retrospective reporting.

### 13.2 Screen Layout — Manager View

**Top Bar:** Standard dGTL Retain navigation; "Manager View" label; date/time filter (Today / This Week / MTD / Custom); "Generate Summary" button (GT purple)

**KPI Strip (4 Cards, Full Width):**

| KPI Card | Value | Status |
|----------|-------|--------|
| Calls Today | 124 | Live count |
| Avg Call Score | 67/100 | ⚠ Below target (75) |
| Flagged Calls | 12 | 🔴 Require review |
| Active Live Calls | 3 | 🟢 In progress |

**Main Layout — Three Column:**

*Column 1 (Left — 25%): Flagged Call Queue*
- List of calls flagged by AI for supervisor attention
- Each row: Customer name, agent name, call time, flag reason (Escalation / Compliance / Churn Risk / Missed Upsell)
- Colour-coded severity: Red (critical), Amber (moderate), Green (resolved)
- Click row → opens full call detail (routes to Use Case 2 for stored calls)

*Column 2 (Centre — 45%): Active Call Detail / Call Summary*
- When a live call is selected: mirrors the Live Call Monitoring panel (read-only supervisor view)
- When a stored call is selected: displays condensed intelligence report
- "Send Coaching Note" input for supervisor to message agent in real time (simulated)

*Column 3 (Right — 30%): Team Intelligence Panel*
- **Agent Leaderboard:** Ranked by avg call score; colour-coded performance bands
- **Team Sentiment Distribution:** Donut chart — % calls by sentiment outcome (Positive / Neutral / Negative)
- **Compliance Adherence Rate:** Progress bar vs target
- **Top Missed Opportunities:** Pre-listed upsell categories missed this week
- **AI Coaching Queue:** Auto-generated list of agents requiring coaching, with module suggestions

### 13.3 Detailed User Journey — Manager View

| Step | Entry Point | User Action | System Action | Simulated AI Action | Output | Next Screen |
|------|------------|-------------|---------------|---------------------|--------|-------------|
| 1 | Module home | Supervisor clicks "Manager View" | Dashboard loads with all KPI cards and queue populated | Manager Intelligence Agent pre-loads team performance snapshot | All panels render with pre-loaded data | Manager View screen |
| 2 | KPI review | Supervisor reads KPI strip | KPI cards display with colour-coded status | — | Avg Call Score 67 shows amber warning | Same screen |
| 3 | Flagged queue | Supervisor clicks a flagged call row | Call detail loads in centre panel | — | Call summary with compliance flags and sentiment timeline visible | Centre panel updates |
| 4 | Live call monitoring | Supervisor clicks an active live call | Live transcript and sentiment feed loads in centre panel (read-only) | Live Nudge Agent continues firing nudges for agent; supervisor sees same feed | Real-time transcript visible to supervisor | Same screen |
| 5 | Coaching note | Supervisor types coaching note in "Send Coaching Note" field | Simulated note delivery toast: "Note sent to [Agent]" | — | Green confirmation toast | Same screen |
| 6 | Agent scorecard | Supervisor clicks agent name in leaderboard | Agent detail modal opens | — | Agent's weekly scorecard: call count, avg score, compliance rate, missed upsell count, trend | Agent modal |
| 7 | Coaching assignment | Supervisor clicks "Assign Module" from coaching queue | Module assignment confirmation | Coaching Agent confirms module selection and assignment | Toast: "Module assigned to [Agent]" | Same screen |
| 8 | Summary generation | Supervisor clicks "Generate Summary" | 2.5-second processing animation | Manager Intelligence Agent compiles pre-authored team summary | Formatted team performance summary opens in modal | Summary modal |
| 9 | Export | Supervisor clicks "Export" in summary modal | PDF generation (1.5s) | — | Pre-rendered team summary PDF downloads | Same screen |
| 10 | Navigation | Supervisor clicks flagged stored call | Routes to Use Case 2 recording view with that call pre-loaded | — | Full recording intelligence view opens | Use Case 2 screen |

### 13.4 Manager View — Agent Scorecard (Pre-loaded Demo Data)

| Agent Name | Calls Today | Avg Score | Compliance Rate | Churn Flags | Status |
|-----------|------------|-----------|-----------------|-------------|--------|
| Vikram Nair | 18 | 54/100 | 62% | 2 | 🔴 Coaching Required |
| Priya Kapoor | 22 | 71/100 | 84% | 0 | ⚠ Monitor |
| Rohan Shah | 19 | 82/100 | 91% | 0 | ✅ On Track |
| Anjali Rao | 15 | 77/100 | 88% | 1 | ⚠ Monitor |
| Suresh Kumar | 21 | 69/100 | 79% | 1 | ⚠ Monitor |

---

## 14. Agent Workflow Specification

### Agent 1 — Retention Insight Agent
| Attribute | Specification |
|-----------|--------------|
| Responsibility | Pre-loads customer risk profile on call connect |
| Trigger | Call connection event (live) or file upload completion (recording) |
| Input | Customer identifier / policy number |
| Processing (Simulated) | Fetches pre-keyed customer profile from static data store |
| Output | C360 context panel: NPS tier, churn risk, LTV, contact history |
| Demo Behaviour | 1.2s load delay with spinner |

### Agent 2 — Sentiment Agent
| Attribute | Specification |
|-----------|--------------|
| Responsibility | Scores each utterance for emotional tone; updates sentiment bar |
| Trigger | Each new utterance in live transcript or utterance segment in recording |
| Input | Utterance text |
| Processing (Simulated) | Looks up utterance index in pre-scored sentiment dataset; returns score and label |
| Output | Sentiment score (0–100), emotion label, colour-coded badge, sentiment bar update |
| Demo Behaviour | 0.4s delay per utterance in live mode; batch render in recording mode |

### Agent 3 — Live Nudge Agent
| Attribute | Specification |
|-----------|--------------|
| Responsibility | Determines which nudge to fire and when during live call |
| Trigger | Sentiment threshold crossed, keyword detected, or time rule met |
| Input | Sentiment score, transcript keywords, elapsed call time, compliance checklist state |
| Processing (Simulated) | Rule evaluation against pre-defined trigger conditions; selects nudge from 4-type library |
| Output | Nudge card rendered in agent's nudge strip |
| Demo Behaviour | Nudge fires at pre-scripted timestamps (T+5.5s, T+13s, T+20s) in demo simulation |

### Agent 4 — Transcript Agent
| Attribute | Specification |
|-----------|--------------|
| Responsibility | Produces full call transcript with speaker diarisation |
| Trigger | Recording file upload completion |
| Input | Audio file (demo WAV) |
| Processing (Simulated) | Returns pre-authored transcript keyed to demo file ID |
| Output | Full scrollable transcript with timestamps, speaker labels, and utterance-level sentiment |
| Demo Behaviour | Rendered after 4-second processing animation |

### Agent 5 — Compliance Agent
| Attribute | Specification |
|-----------|--------------|
| Responsibility | Monitors compliance script adherence in real time and post-call |
| Trigger | Continuous during live call; batch on recording upload |
| Input | Transcript utterances, compliance script library |
| Processing (Simulated) | Checks pre-defined script phrases against transcript; marks each as present or absent |
| Output | Compliance checklist (live); compliance flags section in recording report |
| Demo Behaviour | Two pre-scripted compliance failures in demo recording |

### Agent 6 — Coaching Agent
| Attribute | Specification |
|-----------|--------------|
| Responsibility | Generates coaching module recommendations based on call performance gaps |
| Trigger | Post-call (live) or recording analysis completion |
| Input | Call score breakdown, compliance flags, missed opportunities |
| Processing (Simulated) | Maps performance gap categories to pre-defined module library |
| Output | Ranked list of coaching modules with name, duration, priority |
| Demo Behaviour | Three modules always recommended for demo recording |

### Agent 7 — Manager Intelligence Agent
| Attribute | Specification |
|-----------|--------------|
| Responsibility | Compiles team performance summary and AI narrative for Manager View |
| Trigger | Manager View load or "Generate Summary" button click |
| Input | Pre-loaded team scorecard data, flagged call list, compliance rates |
| Processing (Simulated) | Retrieves pre-authored team summary template; substitutes team KPI values |
| Output | Formatted team performance summary with narrative and recommendations |
| Demo Behaviour | 2.5-second animated generation with "Compiling team intelligence…" label |

---

## 15. Data Flow

### 15.1 Live Call Data Flow
```
[Simulated Call Timer Starts]
        │
        ▼
[Scripted transcript sequence (pre-loaded array)]
        │
        ▼
[Utterance → Sentiment Agent → Score → UI Update]
        │
        ▼
[Rule Engine evaluates trigger conditions]
        │
        ▼
[Nudge Agent fires → Nudge card renders]
        │
        ▼
[Compliance Agent updates checklist]
        │
        ▼
[Call End → Summary Agent generates post-call report]
```

### 15.2 Recording Intelligence Data Flow
```
[User uploads WAV/MP3 file]
        │
        ▼
[File ID checked against demo file registry]
        │
    ┌───┴────────────────────┐
    │ Demo file match        │ No match
    ▼                        ▼
[Pre-authored analysis    [Generic fallback
 returned]                 analysis rendered]
    │
    ▼
[Transcript / Sentiment / Compliance / Coaching panels render]
        │
        ▼
[Audio player streams uploaded file for in-browser playback]
```

### 15.3 Manager View Data Flow
```
[Manager View loads]
        │
        ▼
[Pre-loaded team dataset fetched from static data store]
        │
        ▼
[KPI strip, flagged queue, leaderboard all render from static JSON]
        │
        ▼
[Manager selects a call → routes to Use Case 1 or 2 view]
        │
        ▼
[Generate Summary → Manager Intelligence Agent returns pre-authored narrative]
```

---

## 16. Business Rules

| Rule ID | Rule | Applies To |
|---------|------|-----------|
| BR-01 | Sentiment score < 40 for 2 consecutive utterances → de-escalation nudge fires | Live Call |
| BR-02 | Agent talk ratio > 60% for 90s → Empathy Cue nudge fires | Live Call |
| BR-03 | Churn keyword detected → Compliance Alert fires immediately | Live Call |
| BR-04 | Life-event keyword detected → Upsell Opportunity nudge fires | Live Call |
| BR-05 | Compliance script absent at 8:00 → Compliance Alert fires | Live Call |
| BR-06 | Call Score < 60 → call auto-flagged for Manager View queue | Recording |
| BR-07 | 2+ compliance flags → call marked "Critical" in Manager View | Recording |
| BR-08 | Only WAV, MP3, M4A accepted for upload; max file size 200 MB | Recording |
| BR-09 | Demo file ID triggers pre-authored analysis; all other files trigger generic fallback | Recording |
| BR-10 | Manager View flagged queue sorted by severity: Critical → Moderate → Low | Manager View |
| BR-11 | Agent call score < 60 → automatically placed in coaching queue | Manager View |
| BR-12 | "Generate Summary" disabled until at least one call reviewed in current session | Manager View |

---

## 17. Exception Handling

| Exception | Trigger | System Response |
|-----------|---------|----------------|
| Non-demo file uploaded | Unknown file ID in registry | Generic fallback analysis with placeholder values; "Full analysis available for supported files" banner |
| File format not supported | Non-WAV/MP3/M4A upload attempt | Validation error: "Supported formats: WAV, MP3, M4A. Please try again." |
| File exceeds 200 MB | Oversized upload | Error toast: "File too large. Maximum file size is 200 MB." |
| Live call simulation lag | Browser performance issue | Graceful degradation: utterances queue and deliver in order; no transcript skips |
| Ask Agent no match | Query not in static Q&A library | Fallback: "I'm analysing that question — try rephrasing or open the full Intelligence workspace." |
| Manager View load failure | Static data unavailable | Skeleton loader → retry button: "Unable to load team data. Please refresh." |
| Audio playback failure | Browser codec incompatibility | Fallback message: "Audio playback unavailable in this browser. Download the file to listen." |
| Session timeout | 30 minutes of inactivity | Session expiry modal: "Your session has expired. Please log in again to continue." |

---

## 18. Non-Functional Requirements

| Category | Requirement | Target |
|----------|------------|--------|
| Performance | Dashboard initial load | < 2.5 seconds |
| Performance | Nudge fire-to-display latency (simulated) | < 1.2 seconds |
| Performance | Recording analysis render (post-upload) | < 5 seconds (simulated 4-second processing) |
| Performance | Generate Summary render | < 3 seconds |
| UI Theme | Background | White (#FFFFFF) — matching dGTL Pulse light theme |
| UI Theme | Sidebar | Light grey (#F4F5F7) |
| UI Theme | Primary accent | GT Purple (#6941C6) and Blue (#3B82F6) |
| UI Theme | Typography | Sora / Inter — matching dGTL Pulse design system |
| Availability | Demo environment uptime | 99.5% during demonstration windows |
| Concurrency | Simultaneous demo users | Up to 50 |
| Browser | Supported browsers | Chrome, Edge, Safari (latest 2 versions) |
| Resolution | Minimum supported | 1366×768; optimised for 1920×1080 |
| Accessibility | Standard | WCAG 2.1 Level AA |

---

## 19. Security Considerations

| Consideration | Specification |
|--------------|--------------|
| Authentication | SSO via GT identity provider; username/password for demo |
| Data Masking | All names, policy numbers, and identifiers in demo are synthetic |
| Audio File Handling | Demo audio files stored in session memory only; not persisted server-side |
| Session Security | 30-minute inactivity timeout; secure session tokens |
| Audit Logging | All uploads, report generations, and coaching assignments logged to session audit trail |
| PII Policy | No real customer or agent PII to be used in any demo environment |

---

## 20. Demo Walkthrough Script

### Pre-Demo Checklist
- [ ] Demo audio file (`demo_call_recording_LP84429.wav`) loaded on presenter device
- [ ] dGTL Retain demo URL open and logged in as "Supervisor — Demo Account"
- [ ] Browser set to 1920×1080 display; no other tabs visible
- [ ] Network confirmed on stable connection

---

### Scene 1 — Platform Introduction (0:00–1:00)
*"Welcome to dGTL Retain — Grant Thornton's AI-powered call intelligence and retention platform. It's built for insurance contact centres and operates across three distinct use cases: Live Call Monitoring for agents, Stored Call Recording Intelligence for QA teams, and the Manager View for supervisors and business leaders."*

*Navigate to the module home screen. Point to the three module tiles.*

---

### Scene 2 — Live Call Monitoring (1:00–3:30)
*"Let's start with a live call. The moment a customer connects, dGTL Retain pre-loads their full 360-degree context — policy details, claim status, last contact history, NPS tier, churn risk level."*

*Click Live Call Monitoring. Let the simulated call play out. Point to sentiment bar shifting.*

*"Watch the sentiment bar. As the customer expresses frustration, the score drops and the bar turns amber — then red. And here — at the 4-minute mark — dGTL Retain fires a real-time de-escalation nudge. The agent doesn't need to figure out what to say. The platform does it for them."*

*Click "Use this" on the nudge. Show compliance checklist updating.*

---

### Scene 3 — Stored Call Recording Intelligence (3:30–6:00)
*"Now let's look at a call that already happened. This is the recording intelligence module — where QA teams go from sampling 5% of calls to analysing 100% of them."*

*Upload the demo WAV file. Show the 4-second processing animation with named AI agents.*

*"In under 5 seconds, dGTL Retain has produced a full call intelligence report — transcript, sentiment timeline, compliance flags, and coaching recommendations."*

*Point to Call Score: 54/100. Point to the two compliance flags.*

*"Two critical compliance failures in this call. The grievance redressal script was never recited, even after the customer explicitly threatened to surrender their policy. Normally, this would surface in a QA audit three weeks later. With dGTL Retain, it's visible immediately."*

*Click Play on the audio player. Seek to the 4:12 timestamp marker.*

*"If anyone wants to hear the exact moment — click the marker. The audio jumps directly to that point in the conversation."*

---

### Scene 4 — Manager View (6:00–8:00)
*"And for the supervisor — the Manager View. A live team dashboard showing every agent's performance, every flagged call, and an AI-generated coaching queue."*

*Navigate to Manager View. Point to the KPI strip — 12 flagged calls, avg score 67/100.*

*"Vikram — the agent from the call we just reviewed — is at the bottom of the leaderboard, flagged for coaching. The platform has already recommended three specific modules. One click and they're assigned."*

*Click "Generate Summary." Show the 2.5-second animation and the team narrative output.*

*"And at the end of any session, the Manager can generate a boardroom-ready team performance summary — no manual reporting required."*

---

## 21. Future State Roadmap

| Phase | Timeline | Capability |
|-------|----------|-----------|
| Phase 1 — Demo | Months 1–2 | Simulated intelligence; demo audio file; static data; all 3 modules |
| Phase 2 — Pilot | Months 3–5 | Live telephony integration (Genesys / Avaya); real STT engine; 3 agent seats |
| Phase 3 — AI Layer | Months 6–9 | Real sentiment model; live LLM-powered nudges; compliance script NLP matching |
| Phase 4 — Scale | Months 10–12 | Full contact centre deployment; CRM write-back; WhatsApp coaching delivery |
| Phase 5 — Enterprise | Year 2 | Multi-site; multi-language; predictive lapse model from call signals; board-level retention analytics |

---

## 22. Risks & Dependencies

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Demo audio file not playing in client boardroom browser | Medium | High | Pre-test in client environment; have MP3 backup; have offline video recording as fallback |
| Live call simulation timing feels artificial | Medium | Medium | Calibrate simulation speed in rehearsal; ensure utterance timing feels natural |
| Stakeholder asks a question not in Ask Agent library | High | Medium | Prepare 30 most likely Q&A pairs; train presenter on smooth deflection to full Intelligence workspace |
| Manager View data feels generic | Low | Medium | Personalise agent names and KPI values to align with client's team structure before demo |
| UI theme inconsistency vs dGTL Pulse | Low | High | Complete UI QA review against dGTL Pulse screenshots before demo day |

---

## 23. Success Metrics

### Demo Success
| Metric | Target |
|--------|--------|
| Workflow completion without interruption | 100% |
| Stakeholder engagement (questions / reactions) | > 3 organic responses |
| Audio playback successfully demonstrated | Yes |
| Next-step discussion initiated | Before meeting ends |

### Pilot & Production (12-Month)
| KPI | Baseline | Target |
|-----|---------|--------|
| Call coverage (AI-analysed) | ~5% (manual audit) | 100% |
| Compliance breach rate | Establish at pilot start | -40% |
| Agent avg call score improvement | Establish at pilot start | +15 pts |
| Time from call to intelligence available | 7–14 days (MIS) | < 5 minutes |
| Supervisor live intervention rate | Near zero | Measurable within 60 days |

---

*Prepared by Grant Thornton Bharat LLP — Digital & Analytics Practice*
*dGTL Retain is a Grant Thornton proprietary product. All rights reserved.*
*This document is confidential and intended for Director-level and Client CXO review only.*
*Version 2.0 | June 2026*
