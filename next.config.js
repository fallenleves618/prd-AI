/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: [
    'openai',
    '@modelcontextprotocol/sdk',
  ],
}

module.exports = nextConfig
