import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ROR Debugger",
  description: "WebAuthn Related Origin Requests Debugger",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
