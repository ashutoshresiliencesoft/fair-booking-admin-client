
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fair Booking Admin",
  description: "Fair Shop Booking Administration",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
