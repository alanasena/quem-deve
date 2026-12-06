import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Quem Deve?",
    short_name: "Quem Deve?",
    description: "Controle das compras no cartão e de quem te deve, por voz.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f5ff",
    theme_color: "#f7f5ff",
    icons: [
      { src: "/icone-v2-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icone-v2-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
