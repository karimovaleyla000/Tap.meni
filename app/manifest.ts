import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tap Məni",
    short_name: "Tap Məni",
    description: "Ağıllı QR etiket və gizli çat sistemi",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#FFF8F1",
    theme_color: "#C2410C",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
