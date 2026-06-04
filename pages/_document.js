import { Html, Head, Main, NextScript } from 'next/document'

/**
 * Custom Document
 * ───────────────
 * Loads the "Press Start 2P" Google Font for pixel-style text.
 * Also preconnects to Google Fonts CDN for performance.
 */
export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap"
          rel="stylesheet"
        />
        <meta name="description" content="Joe & George — Portfolio" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
