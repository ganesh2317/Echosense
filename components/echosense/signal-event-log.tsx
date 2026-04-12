'use client'

import { useMemo } from 'react'

/* ─── Types ─────────────────────────────────────────────────── */
interface Emitter {
  id: string
  name: string
  freq: number
  type: string
  profile: string
  power: number
  modulation: string
  threat_score: number
  classification_confidence: number
  anomaly_detected: boolean
  lat?: number
  lon?: number
}

interface Alert {
  ts: number
  msg: string
  level: 'info' | 'warning' | 'critical'
}

interface SignalEventLogProps {
  emitters: Emitter[]
  alerts: Alert[]
  isEmconActive: boolean
}

/* ─── Color map ──────────────────────────────────────────── */
const LEVEL_COLOR: Record<string, string> = {
  info: '#00ff41',
  warning: '#ffcc00',
  critical: '#ff2020',
}

const PROFILE_ICON: Record<string, string> = {
  Friendly: '◆',
  Unknown: '◇',
  Hostile: '▲',
  Spoofed: '⚠',
}

/* ─── Component ───────────────────────────────────────────── */
export default function SignalEventLog({ emitters, alerts, isEmconActive }: SignalEventLogProps) {
  // Merge emitter activity + alerts into a unified timeline
  const events = useMemo(() => {
    const now = Date.now()
    const items: { ts: number; icon: string; text: string; color: string; priority: number }[] = []

    // Add alerts
    for (const a of alerts) {
      items.push({
        ts: a.ts,
        icon: a.level === 'critical' ? '🔴' : a.level === 'warning' ? '🟡' : '🟢',
        text: a.msg,
        color: LEVEL_COLOR[a.level] || '#00ff41',
        priority: a.level === 'critical' ? 3 : a.level === 'warning' ? 2 : 1,
      })
    }

    // Add emitter detection events
    for (const em of emitters) {
      const freqStr = typeof em.freq === 'number' ? em.freq.toFixed(1) : '???'
      const confStr = typeof em.classification_confidence === 'number' ? (em.classification_confidence * 100).toFixed(0) : '??'
      if (em.type === 'hostile') {
        items.push({
          ts: now - Math.random() * 8000,
          icon: PROFILE_ICON[em.profile] || '▲',
          text: `HOSTILE ${em.name || 'UNKNOWN'} detected @ ${freqStr}MHz — ${em.modulation || 'N/A'} — threat ${em.threat_score ?? 0}%`,
          color: '#ff2020',
          priority: 3,
        })
      } else if (em.type === 'unknown') {
        items.push({
          ts: now - Math.random() * 12000,
          icon: PROFILE_ICON[em.profile] || '◇',
          text: `UNKNOWN ${em.name || 'EMITTER'} @ ${freqStr}MHz — analyzing ${em.modulation || 'N/A'}`,
          color: '#ffcc00',
          priority: 2,
        })
      } else if (em.anomaly_detected) {
        items.push({
          ts: now - Math.random() * 15000,
          icon: '⚡',
          text: `ANOMALY on ${em.name || 'EMITTER'} @ ${freqStr}MHz — confidence ${confStr}%`,
          color: '#ff6600',
          priority: 2,
        })
      }
    }

    // EMCON status
    if (isEmconActive) {
      items.push({
        ts: now,
        icon: '🔇',
        text: 'EMCON ACTIVE — all emissions silenced',
        color: '#00bfff',
        priority: 1,
      })
    }

    return items.sort((a, b) => b.ts - a.ts).slice(0, 20)
  }, [emitters, alerts, isEmconActive])

  const fmtTime = (ts: number) => {
    const d = new Date(ts)
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
  }

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'rgba(4,6,4,0.95)',
        border: '1px solid rgba(0,255,65,0.08)',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '5px 8px',
          borderBottom: '1px solid rgba(0,255,65,0.08)',
          flexShrink: 0,
        }}
      >
        <span className="at-label" style={{ color: '#00ff41', letterSpacing: '0.15em' }}>
          ▌ SIGINT EVENT LOG
        </span>
        <span className="at-label" style={{ color: 'rgba(0,255,65,0.35)', fontSize: 7 }}>
          {events.length} EVENTS
        </span>
      </div>

      {/* Event list */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '2px 0',
        }}
      >
        {events.length === 0 ? (
          <div
            style={{
              padding: 16,
              textAlign: 'center',
              color: 'rgba(0,255,65,0.25)',
              fontSize: 9,
              fontFamily: 'JetBrains Mono, monospace',
              letterSpacing: '0.1em',
            }}
          >
            NO EVENTS — MONITORING...
          </div>
        ) : (
          events.map((ev, i) => (
            <div
              key={`${ev.ts}-${i}`}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 6,
                padding: '3px 8px',
                borderBottom: '1px solid rgba(0,255,65,0.03)',
                opacity: i < 3 ? 1 : 0.6 + (1 - i / events.length) * 0.3,
                transition: 'opacity 0.3s',
              }}
            >
              {/* Time */}
              <span
                style={{
                  fontSize: 7,
                  fontFamily: 'JetBrains Mono, monospace',
                  color: 'rgba(0,255,65,0.3)',
                  flexShrink: 0,
                  marginTop: 1,
                  letterSpacing: '0.05em',
                }}
              >
                {fmtTime(ev.ts)}
              </span>

              {/* Icon */}
              <span style={{ fontSize: 8, flexShrink: 0 }}>{ev.icon}</span>

              {/* Message */}
              <span
                style={{
                  fontSize: 8,
                  fontFamily: 'JetBrains Mono, monospace',
                  color: ev.color,
                  letterSpacing: '0.04em',
                  lineHeight: 1.4,
                }}
              >
                {ev.text}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
