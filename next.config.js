/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // Phaser doesn't play well with strict mode double-mount
  webpack: (config) => {
    // Phaser uses browser globals — prevent SSR import issues
    config.externals = config.externals || []
    return config
  },
}

module.exports = nextConfig
