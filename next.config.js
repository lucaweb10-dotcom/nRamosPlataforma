/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000', '127.0.0.1:52374', '127.0.0.1:53472', '127.0.0.1:60879'],
    },
  },
};

module.exports = nextConfig;
