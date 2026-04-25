import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  Star, MessageSquare, Zap, Shield, BarChart3, Bot,
  ArrowRight, CheckCircle, Globe, Lock, Sparkles
} from "lucide-react";

export const metadata: Metadata = {
  title: "Features",
  description: "Explore all ReviewBoost AI features — review generation, smart reply automation, profile optimization, analytics, and more.",
};

const mainFeatures = [
  {
    icon: Star,
    color: "from-yellow-500 to-orange-500",
    bg: "bg-yellow-50",
    title: "AI Review Generation",
    tagline: "Natural, unique, human-like reviews",
    description:
      "Our NLP engine crafts review suggestions that are indistinguishable from authentic customer reviews. Each review is unique, category-appropriate, and requires user approval before use — ensuring full compliance.",
    bullets: [
      "Free: 5 review suggestions/month",
      "Pro: Up to 100 review suggestions/month",
      "Business-category-aware content",
      "Rating-appropriate tone and detail",
      "Spam & repetition detection",
      "One-click approval workflow",
    ],
  },
  {
    icon: MessageSquare,
    color: "from-blue-500 to-cyan-500",
    bg: "bg-blue-50",
    title: "Smart Reply Automation",
    tagline: "Respond to every review automatically",
    description:
      "AI reads each review, detects sentiment, and crafts a personalized, professional response. Positive reviews get warm thank-yous; negative reviews get empathetic, problem-solving replies; spam gets factual deflection.",
    bullets: [
      "Sentiment analysis (positive/neutral/negative)",
      "Spam & fake review detection",
      "Personalized responses referencing review details",
      "98%+ response rate automatically",
      "Configurable tone (formal/casual)",
      "Response approval mode available",
    ],
  },
  {
    icon: Zap,
    color: "from-purple-500 to-violet-500",
    bg: "bg-purple-50",
    title: "Profile Optimization Engine",
    tagline: "Rank higher in Google local search",
    description:
      "AI analyzes your Google Business Profile completeness and generates optimized content for every section. Better profiles rank higher, attract more clicks, and convert more visitors to customers.",
    bullets: [
      "Profile completeness score (0-100)",
      "SEO-optimized business description",
      "High-value keyword recommendations",
      "Service & product suggestions",
      "FAQ generation",
      "Category-specific optimization tips",
    ],
  },
  {
    icon: BarChart3,
    color: "from-green-500 to-emerald-500",
    bg: "bg-green-50",
    title: "Analytics & Reporting",
    tagline: "Data-driven reputation insights",
    description:
      "Beautiful monthly reports show exactly how your reputation is improving. Track review growth, rating trends, response rates, and profile views with interactive charts and exportable data.",
    bullets: [
      "Monthly review growth charts",
      "Average rating trend line",
      "Response rate tracking",
      "Profile view analytics",
      "Engagement insights",
      "PDF/CSV report export",
    ],
  },
];

const secondaryFeatures = [
  { icon: Bot, title: "Full Automation", desc: "Set it once and let AI manage everything 24/7." },
  { icon: Shield, title: "Google Compliant", desc: "All activity follows Google's terms of service." },
  { icon: Globe, title: "Multi-location", desc: "Manage multiple business locations from one dashboard." },
  { icon: Lock, title: "SOC2 Security", desc: "Enterprise-grade data encryption and privacy." },
  { icon: Sparkles, title: "Custom AI Tone", desc: "Train the AI to match your brand voice perfectly." },
  { icon: Star, title: "Competitor Insights", desc: "See how you compare to top competitors." },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-20 hero-bg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block bg-white/10 border border-white/20 text-blue-300 text-sm font-semibold px-4 py-1.5 rounded-full mb-6 backdrop-blur-sm">
            Full Feature Set
          </span>
          <h1 className="text-5xl font-black text-white mb-6">
            Everything Your Business Needs to<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">
              Dominate Google Reviews
            </span>
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            One AI-powered platform that handles review generation, smart replies, profile optimization, and analytics — automatically.
          </p>
        </div>
      </section>

      {/* Main Features */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          {mainFeatures.map((feature, i) => {
            const Icon = feature.icon;
            const isEven = i % 2 === 0;

            return (
              <div
                key={feature.title}
                className={`flex flex-col ${isEven ? "lg:flex-row" : "lg:flex-row-reverse"} gap-12 items-center`}
              >
                <div className="flex-1">
                  <div className={`inline-flex items-center gap-3 mb-4`}>
                    <div className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-gray-700" />
                    </div>
                    <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                      {feature.tagline}
                    </span>
                  </div>
                  <h2 className="text-3xl font-black text-gray-900 mb-4">{feature.title}</h2>
                  <p className="text-gray-600 text-lg mb-6 leading-relaxed">{feature.description}</p>
                  <ul className="space-y-2">
                    {feature.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-center gap-2.5 text-gray-700 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex-1 flex items-center justify-center">
                  <div className={`w-full max-w-md rounded-3xl bg-gradient-to-br ${feature.color} p-8 shadow-2xl text-white`}>
                    <Icon className="w-16 h-16 mb-6 opacity-90" />
                    <p className="font-black text-2xl mb-2">{feature.title}</p>
                    <p className="text-white/80 text-sm">{feature.tagline}</p>
                    <div className="mt-6 space-y-2">
                      {feature.bullets.slice(0, 3).map((b) => (
                        <div key={b} className="flex items-center gap-2 bg-white/20 rounded-lg px-3 py-2 text-sm">
                          <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" />
                          {b}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Secondary Features Grid */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black text-center text-gray-900 mb-12">And Much More</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {secondaryFeatures.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4 bg-gray-50 rounded-2xl p-5 border border-gray-100">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-1">{title}</h3>
                  <p className="text-gray-500 text-sm">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-purple-700">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-black text-white mb-4">Ready to Automate Your Reputation?</h2>
          <p className="text-blue-100 mb-8">Start your free trial today. No credit card required.</p>
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-2 bg-white text-blue-700 font-bold px-8 py-4 rounded-2xl text-lg hover:shadow-xl transition-all hover:-translate-y-1"
          >
            Get Started Free <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
