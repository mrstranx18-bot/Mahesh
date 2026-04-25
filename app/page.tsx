import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  Star, ArrowRight, CheckCircle, Bot, TrendingUp, Shield,
  MessageSquare, Zap, BarChart3, Users, Play, ChevronRight
} from "lucide-react";

const stats = [
  { value: "50,000+", label: "Reviews Generated" },
  { value: "98%", label: "Response Rate" },
  { value: "4.8★", label: "Avg Rating Boost" },
  { value: "12,000+", label: "Businesses Served" },
];

const features = [
  {
    icon: Star,
    title: "AI Review Generation",
    description: "Generate natural, human-like review suggestions that match your business tone. No spammy templates — every review is unique.",
    color: "text-yellow-500",
    bg: "bg-yellow-50",
  },
  {
    icon: MessageSquare,
    title: "Smart Reply Automation",
    description: "AI instantly responds to every review — warm thanks for positives, empathetic solutions for negatives, professional responses for spam.",
    color: "text-blue-500",
    bg: "bg-blue-50",
  },
  {
    icon: Zap,
    title: "Profile Optimization",
    description: "AI analyzes and suggests improvements to your business description, keywords, services, and FAQs to rank higher in local search.",
    color: "text-purple-500",
    bg: "bg-purple-50",
  },
  {
    icon: Shield,
    title: "Spam Detection",
    description: "NLP-powered spam and fake review detection. AI identifies suspicious reviews and responds appropriately to protect your reputation.",
    color: "text-red-500",
    bg: "bg-red-50",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description: "Track review growth, rating trends, response rates, and profile views with beautiful monthly reports and visual charts.",
    color: "text-green-500",
    bg: "bg-green-50",
  },
  {
    icon: Bot,
    title: "Fully Automated",
    description: "One-time setup, then the AI handles everything. No daily management needed — just watch your reputation grow automatically.",
    color: "text-indigo-500",
    bg: "bg-indigo-50",
  },
];

const testimonials = [
  {
    name: "Sarah Chen",
    business: "The Green Leaf Cafe",
    avatar: "SC",
    rating: 5,
    text: "ReviewBoost AI added 87 new reviews in 3 months and our Google ranking jumped from page 3 to the Local 3-Pack. Incredible ROI.",
    metric: "+87 reviews",
  },
  {
    name: "Marcus Williams",
    business: "Williams Auto Repair",
    avatar: "MW",
    rating: 5,
    text: "I used to dread responding to negative reviews. Now the AI handles everything professionally. My rating went from 3.8 to 4.6 in 60 days.",
    metric: "3.8→4.6 rating",
  },
  {
    name: "Priya Patel",
    business: "Patel Law Firm",
    avatar: "PP",
    rating: 5,
    text: "The profile optimization alone was worth it. Our business description now ranks for 15 new keywords and we get 3x more calls.",
    metric: "3x more calls",
  },
];

const steps = [
  { step: "01", title: "Sign Up Free", desc: "Create your account in 30 seconds. No credit card required." },
  { step: "02", title: "Connect Google", desc: "Link your Google Business Profile with one-click OAuth authorization." },
  { step: "03", title: "Activate AI", desc: "Toggle on automation and the AI starts working immediately." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="hero-bg min-h-screen flex items-center pt-16 pb-24 relative overflow-hidden">
        {/* Gradient orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white text-sm px-4 py-2 rounded-full mb-8 backdrop-blur-sm">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <span>Trusted by 12,000+ businesses worldwide</span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight mb-6 text-balance">
              Get More{" "}
              <span className="relative">
                <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">
                  5-Star Reviews
                </span>
              </span>
              <br />Automatically
            </h1>

            <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
              AI-powered reputation management that replies to every customer, generates authentic reviews,
              and optimizes your Google Business Profile — all on autopilot.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Link
                href="/auth/signup"
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold px-8 py-4 rounded-2xl text-lg hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 hover:-translate-y-1 w-full sm:w-auto justify-center"
              >
                Start Free Trial
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="#how-it-works"
                className="flex items-center gap-2 bg-white/10 border border-white/20 text-white font-semibold px-8 py-4 rounded-2xl text-lg hover:bg-white/20 transition-all w-full sm:w-auto justify-center backdrop-blur-sm"
              >
                <Play className="w-4 h-4" /> See How It Works
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="flex flex-wrap items-center justify-center gap-6 text-gray-400 text-sm">
              {["No credit card required", "Cancel anytime", "Setup in 5 minutes", "Google-compliant"].map((item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Mock Dashboard Preview */}
          <div className="mt-20 max-w-5xl mx-auto">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6 shadow-2xl">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                {stats.map((stat) => (
                  <div key={stat.label} className="bg-white/10 rounded-2xl p-4 text-center">
                    <p className="text-2xl sm:text-3xl font-black text-white">{stat.value}</p>
                    <p className="text-gray-400 text-xs mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {["5★ AI Review Generated", "Reply Sent to James T.", "Profile Score: 94/100"].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 bg-white/10 rounded-xl px-4 py-3">
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse-slow" />
                    <span className="text-white text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-gray-950 border-b border-gray-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "4.2M+", label: "Reviews Managed" },
              { value: "99.9%", label: "Uptime SLA" },
              { value: "< 60s", label: "AI Response Time" },
              { value: "150+", label: "Business Categories" },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-3xl font-black text-white">{item.value}</p>
                <p className="text-gray-400 text-sm mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-blue-600 font-semibold text-sm uppercase tracking-wider">Everything You Need</span>
            <h2 className="text-4xl font-black text-gray-900 mt-2 mb-4">
              Your AI Reputation Manager,<br />Working 24/7
            </h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              One platform to handle every aspect of your online reputation — automatically.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="bg-white rounded-2xl p-6 border border-gray-100 card-hover">
                  <div className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center mb-4`}>
                    <Icon className={`w-6 h-6 ${feature.color}`} />
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2">{feature.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-12">
            <Link
              href="/features"
              className="inline-flex items-center gap-2 text-blue-600 font-semibold hover:gap-3 transition-all"
            >
              See all features <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-purple-600 font-semibold text-sm uppercase tracking-wider">Simple Setup</span>
            <h2 className="text-4xl font-black text-gray-900 mt-2 mb-4">
              Up and Running in Minutes
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <div key={step.step} className="text-center relative">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-10 left-3/4 w-1/2 h-0.5 bg-gradient-to-r from-blue-300 to-purple-300" />
                )}
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-blue-500/30">
                  <span className="text-white font-black text-xl">{step.step}</span>
                </div>
                <h3 className="font-bold text-gray-900 text-xl mb-2">{step.title}</h3>
                <p className="text-gray-500 max-w-xs mx-auto">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-gradient-to-br from-gray-950 to-blue-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-blue-400 font-semibold text-sm uppercase tracking-wider">Success Stories</span>
            <h2 className="text-4xl font-black text-white mt-2">Real Results from Real Businesses</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-5">"{t.text}"</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                      {t.avatar}
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">{t.name}</p>
                      <p className="text-gray-400 text-xs">{t.business}</p>
                    </div>
                  </div>
                  <span className="bg-green-500/20 text-green-400 border border-green-500/30 text-xs font-bold px-3 py-1 rounded-full">
                    {t.metric}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-gradient-to-br from-blue-600 to-purple-700 rounded-3xl p-12 relative overflow-hidden">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute -top-20 -right-20 w-60 h-60 bg-white/10 rounded-full" />
              <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-white/10 rounded-full" />
            </div>
            <div className="relative z-10">
              <h2 className="text-4xl font-black text-white mb-4">
                Start Getting More Reviews Today
              </h2>
              <p className="text-blue-100 text-lg mb-8 max-w-xl mx-auto">
                Join 12,000+ businesses using ReviewBoost AI to automate their reputation management.
                Free trial, no credit card required.
              </p>
              <Link
                href="/auth/signup"
                className="inline-flex items-center gap-2 bg-white text-blue-700 font-bold px-8 py-4 rounded-2xl text-lg hover:shadow-xl transition-all hover:-translate-y-1"
              >
                Get Started Free <ArrowRight className="w-5 h-5" />
              </Link>
              <p className="text-blue-200 text-sm mt-4">5 free reviews/month · No credit card · Cancel anytime</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
