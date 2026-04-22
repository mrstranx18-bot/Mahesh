import { ClerkProvider } from "@clerk/nextjs";
import { ConvexClientProvider } from "@/components/providers/ConvexClientProvider";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Toaster } from "@/components/ui/toaster";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    template: "%s | Society Platform",
    default: "Society Management Platform",
  },
  description: "Manage your residential society efficiently",
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "en" | "hi" | "mr" | "ta" | "te" | "kn" | "gu" | "bn")) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <ClerkProvider>
      <NextIntlClientProvider messages={messages}>
        <ConvexClientProvider>
          {children}
          <Toaster />
        </ConvexClientProvider>
      </NextIntlClientProvider>
    </ClerkProvider>
  );
}
