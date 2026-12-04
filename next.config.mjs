/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // The built-in optimizer in next@14 buffers remote bodies without a size
    // cap and grows its disk cache without a bound, so /_next/image stays off.
    // Images are served as-is: the logo from /public, the hero pre-sized by
    // Unsplash's own URL parameters.
    unoptimized: true,
  },
};

export default nextConfig;
