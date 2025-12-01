import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/route";
import Providers from "@/utils/Providers";
import { Toaster } from "sonner";
const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Career Path Recommender- Linkedin Career Navigator",
  description: "AI-powered LinkedIn profile analyser and Recuritement Manager",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);
  return (
    <html lang="en">
      <body className={`bg-white ${inter.className}`}>
        <Providers session={session}>{children}</Providers>
        <Toaster position="top-right" richColors visibleToasts={2} />
      </body>
    </html>
  );
}
