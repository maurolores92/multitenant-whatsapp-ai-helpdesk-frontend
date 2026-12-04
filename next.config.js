/** @type {import('next').NextConfig} */
module.exports = {
  trailingSlash: false,
  reactStrictMode: false,

  // La app no usa next/image: se apaga el optimizador (/_next/image) para no exponerlo en producción
  images: { unoptimized: true }
}
