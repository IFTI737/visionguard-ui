import type { Metadata, Viewport } from "next";
import { Archivo, Geist_Mono } from "next/font/google";
import "./globals.css";

/** Archivo is variable in weight and width; the width axis drives the wide headline style. */
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

/** Mono is only used for camera on-screen text (timestamps, camera addresses). */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const THEME_INIT = `try{document.documentElement.dataset.theme=localStorage.getItem("vg-theme")==="light"?"light":"dark"}catch(e){}`;

export const metadata: Metadata = {
  title: {
    default: "VisionGuard",
    template: "%s | VisionGuard",
  },
  description:
    "VisionGuard watches your existing CCTV cameras and tells the right person when something is wrong.",
};

export const viewport: Viewport = {
  themeColor: "#0e1a2b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${archivo.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        {/* Sets the saved theme before the first paint, so the page never flashes the wrong colours. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
