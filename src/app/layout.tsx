import "~/styles/globals.css";

import { type Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";

import { AccountNav } from "~/app/_components/account-nav";
import { ConvexClientProvider } from "~/app/_components/convex-provider";
import { getToken } from "~/lib/auth-server";
import { TRPCReactProvider } from "~/trpc/react";

export const metadata: Metadata = {
  title: "Cleotri",
  description: "Cleotri",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const initialToken = await getToken();

  return (
    <html lang="en" className={`${geist.variable}`}>
      <body className="flex min-h-screen flex-col">
        <ConvexClientProvider initialToken={initialToken}>
          <TRPCReactProvider>
            <header className="bg-violet-900 text-white">
              <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
                <Link
                  href="/"
                  className="rounded text-xl font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Cleotri
                </Link>
                <AccountNav />
              </div>
            </header>
            {children}
          </TRPCReactProvider>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
