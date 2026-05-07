import type { Metadata } from "next";
import { getLocale, getMessages } from 'next-intl/server';
import { NextIntlClientProvider } from 'next-intl';
import { LanguageSwitcher } from '@/i18n/LanguageSwitcher';
import "./globals.css";

export const metadata: Metadata = {
  title: "Beerpong Tournament Manager",
  description: "Manage your beerpong tournaments",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
     <html lang={locale}>
       <body className="antialiased">
         <NextIntlClientProvider locale={locale} messages={messages}>
           {children}
         </NextIntlClientProvider>
         <footer className="fixed bottom-0 right-0">
           <LanguageSwitcher currentLocale={locale as 'en' | 'de'} />
         </footer>
       </body>
     </html>
   );
}
