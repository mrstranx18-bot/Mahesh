export type Plan = "free" | "starter" | "pro" | "enterprise";

export interface User {
  id: string;
  name: string;
  email: string;
  image?: string;
  plan: Plan;
  createdAt: Date;
  googleConnected: boolean;
  businessId?: string;
  reviewsUsedThisMonth: number;
  aiEnabled: boolean;
}

export interface Business {
  id: string;
  userId: string;
  name: string;
  category: string;
  description: string;
  address: string;
  phone: string;
  website?: string;
  rating: number;
  totalReviews: number;
  profileScore: number;
  googlePlaceId: string;
  keywords: string[];
}

export interface Review {
  id: string;
  businessId: string;
  authorName: string;
  authorPhoto?: string;
  rating: number;
  text: string;
  createdAt: Date;
  replied: boolean;
  replyText?: string;
  replyCreatedAt?: Date;
  sentiment: "positive" | "neutral" | "negative";
  isSpam: boolean;
  aiGenerated: boolean;
  status: "pending" | "approved" | "published" | "rejected";
}

export interface AIActivity {
  id: string;
  userId: string;
  type: "review_generated" | "reply_sent" | "profile_optimized" | "spam_detected";
  description: string;
  createdAt: Date;
  metadata?: Record<string, unknown>;
}

export interface ProfileOptimization {
  id: string;
  businessId: string;
  type: "description" | "keywords" | "services" | "faqs";
  original: string;
  suggested: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: Date;
}

export interface Analytics {
  period: string;
  reviewCount: number;
  averageRating: number;
  responseRate: number;
  profileViews: number;
  newReviews: number;
  ratingChange: number;
}

export interface Subscription {
  id: string;
  userId: string;
  plan: Plan;
  status: "active" | "cancelled" | "past_due" | "trialing";
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  authorImage: string;
  category: string;
  tags: string[];
  publishedAt: string;
  readTime: number;
  coverImage: string;
}

export interface PlanFeature {
  name: string;
  free: boolean | string;
  starter: boolean | string;
  pro: boolean | string;
  enterprise: boolean | string;
}

export interface PricingPlan {
  id: Plan;
  name: string;
  price: { monthly: number; yearly: number };
  description: string;
  features: string[];
  highlighted: boolean;
  badge?: string;
}
