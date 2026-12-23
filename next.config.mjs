const preview = process.env.VERCEL_ENV === "preview";
export default {
  poweredByHeader: false,
  devIndicators: false,
  async redirects() {
    return [
      {
        source: "/documents/cv/prince-owusu-cv.pdf",
        destination: "/Prince-Owusu-Software-Engineer-CV.pdf",
        permanent: true,
      },
      { source: "/about", destination: "/#about", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          ...(preview
            ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
            : []),
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/Prince-Owusu-Software-Engineer-CV.pdf",
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
        ],
      },
    ];
  },
};
