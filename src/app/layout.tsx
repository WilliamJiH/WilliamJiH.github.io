import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import localFont from "next/font/local";
import "./globals.css";

const urbanist = localFont({
  src: "../fonts/Urbanist-Variable.woff2",
  weight: "400 900",
  variable: "--font-urbanist",
  display: "swap",
});

const brandonGrotesque = localFont({
  src: [
    { path: "../fonts/BrandonGrotesque-Regular.otf", weight: "400", style: "normal" },
    { path: "../fonts/BrandonGrotesque-Medium.otf", weight: "500", style: "normal" },
    { path: "../fonts/BrandonGrotesque-Bold.otf", weight: "700", style: "normal" },
  ],
  variable: "--font-brandon",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Haohua (William) Ji's Portfolio",
  description: "Full-Stack Developer & Software Engineer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${GeistSans.variable} ${GeistMono.variable} ${urbanist.variable} ${brandonGrotesque.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
