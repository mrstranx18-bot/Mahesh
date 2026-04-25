import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { blogPosts } from "@/lib/mock-data";
import { Calendar, Clock, ArrowLeft, ArrowRight } from "lucide-react";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = blogPosts.find((p) => p.slug === params.slug);
  return {
    title: post?.title ?? "Blog Post",
    description: post?.excerpt,
  };
}

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export default function BlogPostPage({ params }: Props) {
  const post = blogPosts.find((p) => p.slug === params.slug) ?? blogPosts[0];
  const related = blogPosts.filter((p) => p.slug !== post.slug).slice(0, 2);

  const sampleContent = `
## Introduction

${post.excerpt}

Whether you're a small coffee shop owner or managing multiple locations, your online reputation directly impacts how many customers walk through your door. In today's digital-first world, 93% of consumers read online reviews before visiting a local business.

## Why This Matters for Your Business

Google reviews are the #1 trust signal for local businesses. A business with a 4.5-star rating will receive 25% more clicks than one with a 4.0-star rating, even if they're otherwise identical. The difference in revenue can be significant.

### The Three Pillars of Review Success

**1. Review Volume** — Businesses with more reviews rank higher in local search. Google's algorithm favors businesses that consistently receive new reviews over time.

**2. Review Recency** — A business with 200 reviews from 3 years ago will often rank lower than one with 50 reviews from the last 6 months.

**3. Response Rate** — Google rewards businesses that respond to reviews. A 100% response rate signals an engaged, active business to Google's algorithm.

## How AI Is Changing the Game

Artificial intelligence has made it possible to manage all three pillars simultaneously, at scale, and automatically. Modern NLP models can:

- **Analyze sentiment** to understand what customers really feel
- **Generate personalized responses** that reference specific review details
- **Detect spam and fake reviews** before they damage your reputation
- **Suggest profile improvements** based on what top-ranking competitors do differently

## Practical Implementation

The best approach is to start with automation for the fundamentals — response automation especially — then gradually introduce AI-generated review suggestions for customers who had genuine positive experiences.

Always ensure any review suggestions are transparent and require explicit customer approval. This keeps your business compliant with Google's policies while still benefiting from AI efficiency.

## Key Takeaways

- Respond to every review (positive and negative) within 24 hours
- Aim for a minimum 4.5-star average rating
- Generate new reviews consistently — at least 2-4 per month
- Optimize your Google Business Profile description with local keywords
- Use AI to scale what was previously impossible to do manually

## Conclusion

The businesses that embrace AI-powered reputation management now will have a significant competitive advantage over the next few years. The technology is accessible, affordable, and — most importantly — it works.

Start with a free trial of ReviewBoost AI to see exactly how much your reputation can improve in 30 days.
`;

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-16">
        {/* Back */}
        <Link href="/blog" className="inline-flex items-center gap-2 text-gray-500 hover:text-blue-600 text-sm font-medium mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Blog
        </Link>

        {/* Category */}
        <span className="inline-block bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1.5 rounded-full mb-4">
          {post.category}
        </span>

        <h1 className="text-4xl sm:text-5xl font-black text-gray-900 mb-6 leading-tight">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center gap-5 text-gray-400 text-sm mb-8 pb-8 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <img src={post.authorImage} alt={post.author} className="w-9 h-9 rounded-full object-cover" />
            <div>
              <p className="text-gray-700 font-semibold text-sm">{post.author}</p>
              <p className="text-xs">ReviewBoost AI</p>
            </div>
          </div>
          <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {post.publishedAt}</span>
          <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {post.readTime} min read</span>
          <div className="flex flex-wrap gap-2 ml-auto">
            {post.tags.map((tag) => (
              <span key={tag} className="bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-full">
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Hero image placeholder */}
        <div className="w-full h-72 bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl mb-10 flex items-center justify-center">
          <p className="text-white font-black text-4xl opacity-20">{post.category}</p>
        </div>

        {/* Content */}
        <div className="prose prose-lg max-w-none">
          {sampleContent.split("\n\n").map((block, i) => {
            if (block.startsWith("## ")) {
              return <h2 key={i} className="text-2xl font-black text-gray-900 mt-10 mb-4">{block.replace("## ", "")}</h2>;
            }
            if (block.startsWith("### ")) {
              return <h3 key={i} className="text-xl font-bold text-gray-900 mt-8 mb-3">{block.replace("### ", "")}</h3>;
            }
            if (block.startsWith("**") && block.includes("**")) {
              return (
                <p key={i} className="text-gray-700 leading-relaxed mb-4">
                  {block}
                </p>
              );
            }
            if (block.startsWith("- ")) {
              return (
                <ul key={i} className="list-disc list-inside space-y-2 mb-4 text-gray-700">
                  {block.split("\n").map((line, j) => (
                    <li key={j} className="leading-relaxed">{line.replace("- ", "")}</li>
                  ))}
                </ul>
              );
            }
            if (block.trim()) {
              return <p key={i} className="text-gray-700 leading-relaxed mb-4">{block}</p>;
            }
            return null;
          })}
        </div>

        {/* CTA Box */}
        <div className="mt-12 bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl p-8 text-white text-center">
          <h3 className="text-2xl font-black mb-2">Ready to automate your reputation?</h3>
          <p className="text-blue-100 mb-5">Start your free trial today — no credit card required.</p>
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-2 bg-white text-blue-700 font-bold px-6 py-3 rounded-xl hover:shadow-lg transition-all"
          >
            Get Started Free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </article>

      {/* Related Posts */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <h2 className="text-2xl font-black text-gray-900 mb-6">Related Articles</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {related.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="group">
              <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 card-hover">
                <span className="text-xs font-bold text-blue-600 mb-2 block">{p.category}</span>
                <h3 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-2">{p.title}</h3>
                <p className="text-gray-500 text-sm line-clamp-2">{p.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
