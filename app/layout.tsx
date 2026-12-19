import type { Metadata, Viewport } from "next";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shreeyam Admin | Store & Website Manager",
  description: "Manage products, collections, storefront content, reels and customer reviews for Shreeyam Handicrafts.",
  icons: {
    icon: "/mandala-seal.webp",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F6EFE1",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN">
      <body className="font-sans antialiased">
        <Toaster
          position="top-center"
          richColors
          toastOptions={{
            duration: 2400,
            style: {
              background: "#fcf8f1",
              color: "#241b17",
              border: "1px solid rgba(36,27,23,0.16)",
              borderRadius: "2px",
              fontFamily: "'Hanken Grotesk', sans-serif",
            },
          }}
        />
        {children}
      </body>
    </html>
  );
}
