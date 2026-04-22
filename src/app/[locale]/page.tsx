import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "landing" });
  return { title: t("title") };
}

export default function LandingPage() {
  return <LandingContent />;
}

function LandingContent() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="font-bold text-xl text-gray-900">SocietyOS</span>
          </div>
          <div className="flex gap-3">
            <Link
              href="/en/sign-in"
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
            >
              Sign In
            </Link>
            <Link
              href="/en/sign-up"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Society Management Platform
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
            Manage your residential society effortlessly — maintenance dues, complaint tracking,
            vendor directory, announcements, and online payments. All in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/en/sign-up"
              className="px-8 py-4 text-lg font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 shadow-lg"
            >
              Get Started Free
            </Link>
            <Link
              href="/en/sign-in"
              className="px-8 py-4 text-lg font-medium text-blue-600 bg-white rounded-xl hover:bg-blue-50 shadow-lg border border-blue-200"
            >
              Sign In
            </Link>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: "💰",
                title: "Maintenance Management",
                desc: "Auto-generate monthly bills, track dues, and accept UPI/card payments via Razorpay.",
              },
              {
                icon: "🔧",
                title: "Complaint Management",
                desc: "File complaints with photo attachments, track status, and get WhatsApp updates.",
              },
              {
                icon: "📢",
                title: "Announcements",
                desc: "Post urgent or general notices. Push to WhatsApp and SMS instantly.",
              },
              {
                icon: "🌐",
                title: "8 Indian Languages",
                desc: "Full UI in English, Hindi, Marathi, Tamil, Telugu, Kannada, Gujarati, Bengali.",
              },
            ].map((feature) => (
              <div key={feature.title} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="text-3xl mb-3">{feature.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
