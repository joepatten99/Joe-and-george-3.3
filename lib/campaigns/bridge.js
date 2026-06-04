/**
 * CampaignBridge
 * ──────────────
 * Lightweight event bus that lets the Phaser CampaignScene (left strip)
 * communicate with the React CampaignOverlay (right content area),
 * and vice versa.
 *
 * Attached to window.campaignBridge so both sides can reach it without
 * a direct import dependency.
 *
 * Events emitted BY Phaser → consumed by React:
 *   'scroll'   { ratio: 0..1 }   — UFO moved; update scroll position
 *   'exit'                        — Escape pressed; close campaign
 *
 * Events emitted BY React → consumed by Phaser:
 *   'scrolled' { ratio: 0..1 }   — User scrolled; update UFO position
 */

class CampaignBridge {
  constructor() {
    this._listeners = {}
  }

  on(event, fn) {
    if (!this._listeners[event]) this._listeners[event] = []
    this._listeners[event].push(fn)
    return () => this.off(event, fn) // returns unsubscribe function
  }

  off(event, fn) {
    if (!this._listeners[event]) return
    this._listeners[event] = this._listeners[event].filter(f => f !== fn)
  }

  emit(event, data) {
    if (!this._listeners[event]) return
    this._listeners[event].forEach(fn => fn(data))
  }

  /** Call when the campaign is unmounted to clean up all listeners */
  clear() {
    this._listeners = {}
  }
}

// Singleton — mounted on window so Phaser can reach it without bundler imports
if (typeof window !== 'undefined') {
  window.campaignBridge = window.campaignBridge || new CampaignBridge()
}

export function getBridge() {
  if (typeof window === 'undefined') return null
  return window.campaignBridge
}

export function resetBridge() {
  if (typeof window === 'undefined') return
  window.campaignBridge = new CampaignBridge()
}
