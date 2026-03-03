import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Beerpong Tournament Manager",
  description: "Manage your beerpong tournaments",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
