import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "MS Physical Academy | High-Performance Fitness Portal",
  description: "Manage your physical training, view schedules, book premium classes, and monitor athletic performance stats at MS Physical Academy.",
  keywords: "MS Physical Academy, fitness coaching, athletic training, class scheduler, workout tracker, gym dashboard",
  authors: [{ name: "MS Physical Academy Developer Team" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
