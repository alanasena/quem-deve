import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quem Deve?",
  description: "Controle das compras no cartão e de quem te deve, por voz.",
  appleWebApp: { capable: true, title: "Quem Deve?", statusBarStyle: "default" },
  icons: { icon: "/icone-v2-192.png", apple: "/apple-touch-icon-v2.png" },
};

export const viewport: Viewport = {
  themeColor: "#f7f5ff",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
