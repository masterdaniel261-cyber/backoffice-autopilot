import { Suspense } from 'react'
import { Geist } from "next/font/google";
import { ThemeProvider } from "next-themes";
import Navbar from "@/components/Navbar";
import "./globals.css";

// AJOUTS POUR LES LANGUES
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Back-office Autopilot",
  description: "L'assistant IA pour gérer votre business",
};

const geistSans = Geist({
  display: "swap",
  subsets: ["latin"],
});

// La fonction devient "async" pour pouvoir récupérer les messages
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // On récupère les traductions
  const messages = await getMessages();

  return (
    <html lang="fr" className={geistSans.className} suppressHydrationWarning>
      <meta name="google" content="notranslate" />
      <body className="bg-background text-foreground" suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {/* ON ENVELOPPE TOUT AVEC LE PROVIDER DE TRADUCTION */}
          <NextIntlClientProvider messages={messages}>
            <Suspense fallback={<div className="h-16 bg-gray-900 border-b border-gray-800"></div>}>
              <Navbar />
            </Suspense>
            <main className="min-h-screen bg-black">
              {children}
            </main>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}