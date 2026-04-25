import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { blogPosts } from "@/lib/mock-data";
import { Calendar, Clock, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Blog",
  description: "Expert tips on Google review management, local SEO, reputation building, and AI automation for businesses.",
};

const categories = ["All", "AI & Technology", "Strategy", "Best Practices", "SEO"];

export default function BlogPage() {
  const featured = blogPosts[0];
  const rest = blogPosts.slice(1);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Header */}
      <section className="hero-bg pt-32 pb-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-5xl font-black text-white mb-4">
            Reputation Management<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-purple-300">
              Insights & Tips
            </span>
          </h1>
          <p className="text-gray-300 text-lg">
            Expert guides on Google reviews, local SEO, and AI automation.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Category filters */}
        <div className="flex flex-wrap gap-2 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                cat === "All"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Featured post */}
        <Link href={`/blog/${featured.slug}`} className="block group mb-12">
          <div className="bg-gray-50 rounded-3xl overflow-hidden border border-gray-100 card-hover">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
              <div className="h-64 lg:h-auto bg-gradient-to-br from-blue-600 to-purple-700 relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white px-8">
                    <p className="text-5xl font-black opacity-20 mb-4">AI</p>
                    <p className="font-bold text-xl">{featured.category}</p>
                  </div>
                </div>
              </div>
              <div className="p-8 lg:p-10 flex flex-col justify-center">
                <span className="inline-block bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1 rounded-full mb-4">
                  Featured · {featured.category}
                </span>
                <h2 className="text-2xl font-black text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                  {featured.title}
                </h2>
                <p className="text-gray-500 mb-5 leading-relaxed">{featured.excerpt}</p>
                <div className="flex items-center gap-4 text-gray-400 text-sm">
                  <div className="flex items-center gap-1.5">
                    <img src={featured.authorImage} alt={featured.author} className="w-6 h-6 rounded-full object-cover" />
                    {featured.author}
                  </div>
                  <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {featured.publishedAt}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {featured.readTime} min read</span>
                </div>
              </div>
            </div>
          </div>
        </Link>

        {/* Article grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rest.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="group">
              <article className="bg-white rounded-2xl border border-gray-100 overflow-hidden card-hover h-full flex flex-col">
                <div className="h-48 bg-gradient-to-br from-blue-100 to-purple-100 relative flex items-center justify-center">
                  <span className="text-6xl font-black text-blue-200 select-none">
                    {post.category[0]}
                  </span>
                  <div className="absolute top-3 left-3">
                    <span className="bg-white text-gray-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-gray-200">
                      {post.category}
                    </span>
                  </div>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors leading-snug">
                    {post.title}
                  </h3>
                  <p className="text-gray-500 text-sm flex-1 leading-relaxed mb-4">{post.excerpt}</p>
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      <img src={post.authorImage} alt={post.author} className="w-7 h-7 rounded-full object-cover" />
                      <span className="text-xs text-gray-500">{post.author}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <Clock className="w-3.5 h-3.5" />
                      {post.readTime} min
                    </div>
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>

        {/* Newsletter */}
        <div className="mt-20 bg-gradient-to-br from-blue-600 to-purple-700 rounded-3xl p-10 text-center">
          <h2 className="text-3xl font-black text-white mb-3">Get Expert Tips in Your Inbox</h2>
          <p className="text-blue-100 mb-6">Weekly insights on review management, local SEO, and AI automation.</p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="your@email.com"
              className="flex-1 px-4 py-3 rounded-xl text-gray-900 bg-white border-0 focus:ring-2 focus:ring-white/50 outline-none"
            />
            <button className="bg-white text-blue-700 font-bold px-6 py-3 rounded-xl hover:shadow-lg transition-all flex items-center gap-2 justify-center">
              Subscribe <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
