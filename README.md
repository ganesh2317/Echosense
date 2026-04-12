<p align="center">
  <img src="https://img.shields.io/badge/CLASSIFICATION-SECRET%2F%2FNOFORN-red?style=flat-square&labelColor=000" alt="Classification" />
  <img src="https://img.shields.io/badge/STATUS-OPERATIONAL-00ff41?style=flat-square&labelColor=040604" alt="Status" />
  <img src="https://img.shields.io/badge/VERSION-3.0.0-00ff41?style=flat-square&labelColor=040604" alt="Version" />
</p>

<h1 align="center">
  <br/>
  EchoSense // RF-TACTICAL v3.0.0
  <br/>
  <sub>Real-Time RF Battlefield Communication Analyzer</sub>
</h1>

<p align="center">
  <strong>ML-powered signal intelligence platform for real-time RF spectrum monitoring, threat detection, and tactical decision support.</strong>
</p>

---

## Live Demo

> **Frontend**: [https://echosense.vercel.app](https://echosense.vercel.app)  
> **Backend API**: [https://echosense-api.railway.app](https://echosense-api.railway.app)  
> **API Docs**: [https://echosense-api.railway.app/docs](https://echosense-api.railway.app/docs)

> **Judges**: Press `J` after load for the guided walkthrough. Press `D` for the full 90-second auto-demo.

---

## Quick Setup

See [SETUP.md](./SETUP.md) for Docker and manual setup instructions.

---

## Overview

**EchoSense** is a full-stack signal intelligence (SIGINT) platform that simulates real-time RF battlefield communication analysis. It combines **machine learning modulation classification**, **behavioral threat detection**, and **tactical visualization** into a unified command dashboard with **21 real-time panels** and **18 API endpoints**.

Built with a FastAPI + WebSocket backend streaming data at 1Hz to a Next.js 16 tactical frontend, EchoSense demonstrates how modern web technologies can deliver military-grade situational awareness.

---

## Key Capabilities

| Capability | Description | Technology |
|---|---|---|
| **RF Spectrum Analysis** | 64-point FFT spectral waterfall with live heatmap across 400 MHz - 4.0 GHz | NumPy FFT, Welch PSD |
| **ML Modulation Classification** | Random Forest classifier identifies BPSK, QPSK, FHSS modulations | scikit-learn, 94.7% accuracy |
| **IQ Constellation** | In-phase/Quadrature signal visualization for modulation identification | Complex signal processing |
| **Behavioral Threat Detection** | Weighted moving average scoring with sustained hostile pattern recognition | Exponential weighting |
| **Signal Spoofing Detection** | Anomaly detection via spectral entropy, crest factor, kurtosis analysis | Statistical feature extraction |
| **EMCON Management** | Emission Control protocol with violation detection and breach alerting | Event-driven monitoring |
| **Multi-Station Geolocation** | Triangulation-based emitter positioning with CEP accuracy | Bearing analysis, 2D/3D fix |
| **SIGINT Report Generation** | Automated intelligence reports with threat assessment and recommendations | Template engine |
| **Real-Time FFT Analyzer** | 32-bin frequency spectrum bars with threat-colored bands | Canvas API, requestAnimationFrame |
| **Threat Heatmap** | Spatial heat zones with pulsing rings and hostile connection lines | Canvas radial gradients |
| **Mission Timer** | Phase-tracked mission timer with progress indicators | React state management |
| **Judge Walkthrough** | 6-slide guided presentation overlay for hackathon judges | Arrow key navigation |
| **Threat Intel Gauge** | SVG arc gauge with animated needle and emitter breakdown | SVG + React animation |
| **Demo Narration** | Phase-by-phase on-screen narration during auto-demo | Real-time overlay |

---

## Architecture

```
  +-------------------+       WebSocket @ 1Hz        +-------------------+
  |    NEXT.JS 16     | <=========================> |     FASTAPI       |
  |   REACT 19 + TS   |       JSON Payloads          |   PYTHON 3.11+    |
  +-------------------+                              +-------------------+
         |                                                    |
         v                                                    v
  +-------------------+                              +-------------------+
  | CANVAS TACTICAL   |                              |  RF ENGINE        |
  | RADAR / WATERFALL |                              |  scikit-learn RF  |
  | IQ CONSTELLATION  |                              |  NumPy / SciPy    |
  +-------------------+                              +-------------------+
         |                                                    v
         v                                           +-------------------+
  +-------------------+                              |  DEFENSE LOGIC    |
  | RECHARTS THREAT   |                              |  THREAT SCORING   |
  | TIMELINE + ALERTS |                              |  EMCON CONTROL    |
  | EMITTER STATUS    |                              |  GEOLOCATION      |
  +-------------------+                              +-------------------+
```

### Signal Processing Pipeline

```
Signal Generation  -->  FFT Analysis  -->  Feature Extraction  -->  ML Classification
   (IQ Samples)       (64-pt + Hann)     (7 spectral features)    (Random Forest)
                                                                        |
                                                                        v
  WebSocket Push  <--  Threat Assessment  <--  Anomaly Detection  <--  Scoring
    (JSON @ 1Hz)     (Weighted avg + history)   (Threshold: 0.7)    (Multi-factor)
```

### ML Feature Set

The Random Forest classifier extracts **7 spectral features** from each signal:

| # | Feature | Description |
|---|---------|-------------|
| 1 | `peak_frequency` | Dominant frequency component |
| 2 | `bandwidth` | Signal bandwidth estimation |
| 3 | `SNR` | Signal-to-Noise Ratio |
| 4 | `spectral_entropy` | Frequency distribution randomness |
| 5 | `spectral_flatness` | Tone vs. noise-like character |
| 6 | `crest_factor` | Peak-to-average power ratio |
| 7 | `kurtosis` | Distribution tail heaviness |

---

## Dashboard Panels (21 Total)

### Tactical Radar
Canvas-based radar with sweep animation, concentric range rings, and emitter symbols. Friendly = circle, Unknown = diamond, Hostile = triangle. Includes hover tooltips with detailed emitter information.

### Spectrum Waterfall
Real-time 64-point FFT spectral waterfall with threat-based color coding. Hover for signal details including frequency, modulation, bandwidth, and threat score.

### IQ Constellation
In-phase/Quadrature signal visualization showing modulation patterns in real-time. Color-coded by threat level with glow effects.

### Alert Console
Live system log with typewriter animation, EMCON toggle, and color-coded alert levels. Shows all system events, threat detections, and status changes.

### Threat Timeline
Behavioral analysis chart tracking threat score, unknown count, and hostile count over a 60-second sliding window. Clickable data points for emitter correlation.

### Geolocation Panel
Multi-station triangulation visualization showing emitter positions with bearing lines, CEP accuracy circles, and fix quality indicators.

### Signal Classification
Per-emitter confidence and threat score bars with modulation distribution breakdown and aggregate statistics.

### Emitter Status Table
Tracked emitters with type badges, modulation info, and threat score bars. Highlights breached and selected emitters.

### Network Topology
Canvas-based network graph showing emitter relationships with animated data flow packets, hub-and-spoke architecture, and profile-based node shapes.

### Toast Notification System
Real-time toast notifications for critical and warning alerts with auto-dismiss, progress bars, and level-based styling. Stacks up to 5 notifications.

### Threat Level Banner
Animated threat banner with pulsing effects that intensify based on danger level. Shows hostile/unknown counts and EMCON/demo status badges.

### SIGINT Event Log
Scrollable timeline of detected signal events with timestamps, priority-based coloring, and unified view of alerts and emitter activity.

### RF Waveform Visualizer
Canvas-based multi-layer waveform renderer showing composite RF signals. Threat-colored layers for hostile (red) and unknown (yellow). Flat dashed line in EMCON silent mode.

### FFT Frequency Analyzer
32-bin real-time frequency spectrum bars spanning 400MHz to 4.0GHz. Hostile signals spike in high-frequency bands (red), unknowns in mid-range (yellow).

### Threat Heatmap
Canvas-based spatial heat map showing emitter positions with radial gradient heat zones, pulsing rings, and dashed connection lines between hostile emitters.

### Threat Intelligence Summary
SVG arc gauge showing real-time threat percentage with animated needle. Includes hostile/unknown/spoofed/friendly breakdown with proportional bars and EMCON status.

### ML Classifier Performance
Confusion matrix heatmap (BPSK/QPSK/FHSS/AM-FM), feature importance bars for 7 spectral features, and live signal statistics.

### Mission Timer
Phase-tracked mission timer with RECON/CLASSIFY/ESCALATE/SPOOF DET/EMCON/RECOVERY phases. Shows elapsed time, threat %, and overall progress.

### Demo Narration Overlay
During auto-demo, displays phase labels, descriptions, and segmented progress bar so judges can follow along without explanation.

### Judge Walkthrough
Press **J** to open a 6-slide guided presentation: Problem, Solution, Architecture, ML Pipeline, Live Demo, Impact. Navigate with arrow keys.

### Fullscreen Presentation Mode
Press **F** to toggle fullscreen mode that hides demo controls for clean judge presentations. Screen border pulses red during critical threats (>75% threat level).

---

## Visual Effects

- **CRT Scan Line** -- Sweeping green line moves top-to-bottom (military CRT aesthetic)
- **Tactical Grid** -- Subtle pulsing green grid overlay behind all panels
- **Screen Border Pulse** -- Red inset box-shadow during critical threats (>75%)
- **Hostile Text Flicker** -- Subtle flicker animation on hostile labels
- **Panel Hover Glow** -- Panels glow softly green on hover
- **Audio Alerts** -- Warning (880Hz triangle) and critical (1200Hz square pulses) tones
- **Fullscreen Mode** -- Press F to hide controls for clean judge presentations

---

## For Judges

**Press `J` to start the guided walkthrough** -- a 6-slide presentation covering:
1. **Problem** -- Why RF spectrum awareness matters
2. **Solution** -- What EchoSense does
3. **Architecture** -- Full-stack technical design
4. **ML Pipeline** -- 7-feature classification system
5. **Live Demo** -- Press D from the walkthrough to launch the demo
6. **Impact** -- Real-world applications and market potential

**Press `D` for a 90-second automated demo** with on-screen narration.

---

## Quick Start

### Prerequisites

- **Node.js 18+** and **npm**
- **Python 3.11+** and **pip**

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

The backend starts streaming simulated RF data via WebSocket at `ws://localhost:8000/ws`.

### Frontend Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the tactical dashboard.

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `WS` | `/ws` | Real-time data stream (1Hz) |
| `POST` | `/inject/unknown` | Inject unknown emitter |
| `POST` | `/inject/hostile` | Inject hostile emitter |
| `POST` | `/inject/spoofed` | Inject spoofed emitter |
| `POST` | `/trigger-emcon` | Toggle EMCON mode |
| `POST` | `/reset` | Reset all emitters |
| `POST` | `/auto-demo/start` | Start 90s guided demo |
| `POST` | `/auto-demo/stop` | Stop auto-demo |
| `GET` | `/report` | Generate SIGINT report |
| `GET` | `/status` | System status + threat level |
| `GET` | `/geolocation` | Emitter triangulation data |
| `GET` | `/analytics` | Signal analytics + distribution |
| `GET` | `/capabilities` | System capabilities (for judges) |
| `GET` | `/signal-history` | Recent signal processing history |
| `GET` | `/ml-stats` | ML classifier statistics |
| `GET` | `/performance` | System performance metrics |
| `GET` | `/healthz` | Health check |

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `U` | Inject Unknown emitter |
| `H` | Inject Hostile emitter |
| `S` | Inject Spoofed emitter |
| `E` | Toggle EMCON mode |
| `B` | Trigger EMCON breach |
| `D` | Start/Stop Auto-Demo |
| `R` | Download SIGINT report |
| `A` | Toggle audio alerts |
| `X` | Reset system |
| `I` | Show About / Architecture info |
| `F` | Toggle fullscreen presentation mode |
| `J` | Open Judge Walkthrough presentation |
| `?` | Show keyboard shortcuts |

---

## Demo Sequence

Press **D** or click **Auto-Demo** to run a 90-second guided demonstration:

1. **0-20s** - Baseline monitoring with friendly emitters
2. **20-40s** - Unknown signal injection + classification
3. **40-60s** - Hostile threat escalation
4. **60-75s** - Signal spoofing detection
5. **75-85s** - EMCON activation + breach simulation
6. **85-90s** - System recovery + report generation

---

## Tech Stack

### Backend
- **FastAPI** - High-performance async Python web framework
- **WebSocket** - Real-time bidirectional communication
- **scikit-learn** - Machine learning (Random Forest, 100 trees)
- **NumPy** - Numerical computing and FFT
- **SciPy** - Signal processing (Welch PSD, spectral analysis)

### Frontend
- **Next.js 16** - React framework with App Router
- **React 19** - UI component library
- **TypeScript** - Type-safe development
- **Canvas API** - Hardware-accelerated tactical visualizations
- **Web Audio API** - Audio alert system
- **Recharts** - Data visualization charts
- **Tailwind CSS v4** - Utility-first styling
- **Radix UI** - Accessible component primitives

---

## Project Structure

```
echosense/
  app/
    page.tsx              # Main dashboard (state, WebSocket, layout)
    layout.tsx            # Root layout + metadata
    globals.css           # Tactical theme, animations, panel styles
  backend/
    main.py               # FastAPI server, WebSocket, 18 endpoints
    rf_engine.py          # ML classifier + spectral analysis
    signal_simulator.py   # Synthetic RF signal generation
    defense_logic.py      # Threat detection + EMCON logic
    requirements.txt      # Python dependencies
  components/echosense/
    header.tsx            # Header with ticker, threat status
    tactical-radar.tsx    # Canvas radar with sweep animation
    spectrum-waterfall.tsx # FFT waterfall visualization
    alert-console.tsx     # System log + EMCON toggle
    demo-controls.tsx     # Interactive control panel
    iq-constellation.tsx  # IQ signal diagram
    emitter-status.tsx    # Emitter tracking table
    threat-timeline.tsx   # Behavioral analysis chart
    geolocation-panel.tsx # Triangulation visualization
    signal-confidence.tsx # Classification confidence bars
    keyboard-shortcuts.tsx # Keyboard shortcuts overlay
    about-modal.tsx       # System capabilities modal
    toast-notifications.tsx # Real-time toast alert system
    threat-banner.tsx     # Animated threat level banner
    network-topology.tsx  # Network graph visualization
    signal-event-log.tsx  # SIGINT event timeline
    signal-waveform.tsx   # RF waveform visualizer
    frequency-analyzer.tsx # 32-bin FFT spectrum bars
    threat-heatmap.tsx    # Spatial threat heat map
    threat-intel-summary.tsx # Threat intelligence gauge
    ml-performance.tsx    # ML classifier performance matrix
    mission-timer.tsx     # Phase-tracked mission timer
    judge-walkthrough.tsx # 6-slide judge presentation
    demo-narration.tsx    # Auto-demo narration overlay
    at-intro.tsx          # Boot sequence animation
    at-cursor.tsx         # Custom tactical cursor
  hooks/
    useEchoSenseWebSocket.ts  # WebSocket hook with reconnect
  lib/
    echosense-store.ts    # Types, utilities, position cache
```

---

<p align="center">
  <sub>EchoSense // RF-TACTICAL v3.0.0 // Built for Hackathon 2026</sub>
</p>
