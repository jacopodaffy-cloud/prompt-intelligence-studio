/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Static HTML/JS export so the whole app can be packaged into an APK and run
  // fully offline inside the Android WebView (the engine runs client-side).
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
