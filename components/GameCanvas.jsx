import { useEffect, useRef } from 'react'

/**
 * GameCanvas
 * ──────────
 * React wrapper that:
 *  1. Creates a div for Phaser to mount into
 *  2. Dynamically imports Phaser (client-only, avoids SSR crash)
 *  3. Instantiates the game on mount
 *  4. Destroys the game on unmount (hot reload safe)
 *
 * Props:
 *  - style: optional inline styles for the wrapper div
 */
export default function GameCanvas({ style = {} }) {
  const containerRef = useRef(null)
  const gameRef = useRef(null)

  useEffect(() => {
    // Phaser uses window/document — must be client-side only
    let game = null

    const initGame = async () => {
      // Dynamic import prevents SSR from touching Phaser
      const Phaser = (await import('phaser')).default
      const { createGameConfig } = await import('../lib/game/config')

      if (gameRef.current) return // already running (StrictMode double-fire guard)

      const config = createGameConfig(containerRef.current)
      game = new Phaser.Game(config)
      gameRef.current = game
    }

    initGame()

    return () => {
      // Clean up on unmount / hot reload
      if (gameRef.current) {
        gameRef.current.destroy(true)
        gameRef.current = null
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#000',
        ...style,
      }}
    />
  )
}
