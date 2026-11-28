import { useEffect, useMemo, useState } from 'react'
import { getClockState } from '@/config/environment'
import { getSeasonConfig } from '@/config/seasons'

function getPreviewHour() {
  if (typeof window === 'undefined') return null
  const value = new URLSearchParams(window.location.search).get('time')
  if (!value) return null
  const hour = Number.parseFloat(value)
  return Number.isFinite(hour) ? Math.max(0, Math.min(23.99, hour)) : null
}

function getPreviewSeason() {
  if (typeof window === 'undefined') return null
  return new URLSearchParams(window.location.search).get('season')
}

/**
 * One source of truth for the visitor's local world:
 * clock → palette, daily season → landscape & weather.
 */
export function useEnvironment() {
  const [now, setNow] = useState(() => new Date())
  const [previewHour] = useState(getPreviewHour)
  const [previewSeason] = useState(getPreviewSeason)

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(interval)
  }, [])

  return useMemo(() => {
    const clock = getClockState(now, previewHour)
    const season = getSeasonConfig(now, previewSeason)
    return {
      ...clock,
      now,
      season,
      dateKey: `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`,
      preview: { time: previewHour, season: previewSeason },
    }
  }, [now, previewHour, previewSeason])
}
