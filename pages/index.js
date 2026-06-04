import { useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import Head from 'next/head'

/**
 * Main page — Phase 3
 * ────────────────────
 * Manages two layers:
 *   1. GameCanvas  — always mounted, runs Phaser (Title → Hub → Loading)
 *   2. CampaignOverlay — mounts on top when a campaign is selected,
 *                        unmounts when the user exits back to hub
 *
 * Communication:
 *   Phaser sets window.__pendingCampaign = { campaignId } when LoadingScene
 *   completes on a real campaign. This page polls for it and shows the overlay.
 *   When the overlay exits, it clears the flag and calls back to Phaser hub.
 */

const GameCanvas = dynamic(() => import('../components/GameCanvas'), {
  ssr: false,
  loading: () => (
    <div style={loadingStyle}>LOADING...</div>
  ),
})

const CampaignOverlay = dynamic(() => import('../components/CampaignOverlay'), {
  ssr: false,
})

export default function Home() {
  const [activeCampaignId, setActiveCampaignId] = useState(null)

  // Called by window.__openCampaign (set by LoadingScene)
  const handleOpenCampaign = useCallback((campaignId) => {
    setActiveCampaignId(campaignId)
  }, [])

  const handleExitCampaign = useCallback(() => {
    setActiveCampaignId(null)
    // Signal Phaser to return to hub
    if (window.__returnToHub) window.__returnToHub()
  }, [])

  // Expose the opener so Phaser can call it
  if (typeof window !== 'undefined') {
    window.__openCampaign = handleOpenCampaign
  }

  return (
    <>
      <Head>
        <title>Joe & George</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      {/* Phaser canvas — always present */}
      <div style={containerStyle}>
        <GameCanvas />
      </div>

      {/* Campaign overlay — mounts over the top when active */}
      {activeCampaignId !== null && (
        <CampaignOverlay
          campaignId={activeCampaignId}
          onExit={handleExitCampaign}
        />
      )}
    </>
  )
}

const containerStyle = {
  width:    '100vw',
  height:   '100vh',
  overflow: 'hidden',
  background: '#000',
}

const loadingStyle = {
  width:          '100%',
  height:         '100%',
  display:        'flex',
  alignItems:     'center',
  justifyContent: 'center',
  background:     '#000',
  color:          '#FFD700',
  fontFamily:     'monospace',
  fontSize:       '14px',
  letterSpacing:  '2px',
}
