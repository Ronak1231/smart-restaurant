/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export -> plain HTML/JS/CSS in `out/`.
  // Deployable to Vercel (free) as-is, or copied into the FastAPI backend
  // for the offline desktop build. No Node server required at runtime.
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

module.exports = nextConfig;
