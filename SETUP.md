# EchoSense — Quick Setup Guide

## Option A: Docker (Recommended — 1 command)

```bash
docker-compose up --build
```

Then open: http://localhost:3000

---

## Option B: Manual Setup

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Frontend (new terminal)
```bash
npm install
npm run dev
```

Then open: http://localhost:3000

---

## Demo Controls

| Key | Action |
|-----|--------|
| `J` | Open Judge Walkthrough (START HERE) |
| `D` | Start 90-second Auto-Demo |
| `H` | Inject Hostile emitter |
| `U` | Inject Unknown emitter |
| `S` | Inject Spoofed emitter |
| `E` | Toggle EMCON mode |
| `R` | Download SIGINT Report |
| `?` | Show all keyboard shortcuts |

**Recommended demo flow**: Press `J` → walk through 6 slides → Press `D` for auto-demo → Press `R` to show report generation.
