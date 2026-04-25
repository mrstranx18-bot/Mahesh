import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function generateReview(params: {
  businessName: string;
  category: string;
  rating: number;
  existingReviews?: string[];
}): Promise<string> {
  const { businessName, category, rating, existingReviews } = params;
  const stars = "★".repeat(rating) + "☆".repeat(5 - rating);

  const existingContext = existingReviews?.length
    ? `\n\nExisting reviews for diversity reference (DO NOT copy):\n${existingReviews.slice(0, 3).join("\n---\n")}`
    : "";

  const prompt = `Generate a realistic, authentic-sounding customer review for a ${category} business called "${businessName}".

Rating: ${rating}/5 stars ${stars}

Requirements:
- Write in first person, 2-4 sentences
- Sound like a real customer (not promotional)
- Mention specific details relevant to ${category}
- Natural tone, minor imperfections are fine
- ${rating >= 4 ? "Highlight positive experience" : rating === 3 ? "Balanced, mixed experience" : "Express disappointment professionally"}
- Unique and not generic${existingContext}

Generate only the review text, nothing else.`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 200,
    temperature: 0.9,
  });

  return completion.choices[0]?.message?.content?.trim() ?? "";
}

export async function generateReviewReply(params: {
  reviewText: string;
  rating: number;
  businessName: string;
  sentiment: "positive" | "neutral" | "negative";
  isSpam: boolean;
}): Promise<string> {
  const { reviewText, rating, businessName, sentiment, isSpam } = params;

  let instruction = "";
  if (isSpam) {
    instruction = "This may be a fake or spam review. Respond professionally and factually, noting you cannot verify this experience.";
  } else if (sentiment === "positive" || rating >= 4) {
    instruction = "Write a warm, grateful thank-you response. Reference specific details from their review.";
  } else if (sentiment === "negative" || rating <= 2) {
    instruction = "Write a calm, empathetic, problem-solving response. Apologize, acknowledge the issue, and offer resolution.";
  } else {
    instruction = "Write a balanced, appreciative response acknowledging both positives and areas to improve.";
  }

  const prompt = `Generate a professional business reply to this customer review for "${businessName}":

Customer Review (${rating}/5 stars): "${reviewText}"

Instructions: ${instruction}

Requirements:
- 2-3 sentences max
- Professional and friendly tone
- Sign off as the "${businessName} Team"
- Do NOT include generic filler phrases like "We value your feedback"
- Make it feel personal and genuine

Generate only the reply text.`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 150,
    temperature: 0.7,
  });

  return completion.choices[0]?.message?.content?.trim() ?? "";
}

export async function detectSentiment(text: string): Promise<{
  sentiment: "positive" | "neutral" | "negative";
  isSpam: boolean;
  confidence: number;
}> {
  const prompt = `Analyze this review text and return a JSON object with:
- sentiment: "positive", "neutral", or "negative"
- isSpam: true if it looks fake, promotional, or spam
- confidence: 0-1 score

Review: "${text}"

Return only valid JSON.`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 100,
    temperature: 0.1,
    response_format: { type: "json_object" },
  });

  try {
    const result = JSON.parse(completion.choices[0]?.message?.content ?? "{}");
    return {
      sentiment: result.sentiment ?? "neutral",
      isSpam: result.isSpam ?? false,
      confidence: result.confidence ?? 0.8,
    };
  } catch {
    return { sentiment: "neutral", isSpam: false, confidence: 0.5 };
  }
}

export async function optimizeBusinessProfile(params: {
  businessName: string;
  category: string;
  currentDescription: string;
  currentKeywords: string[];
}): Promise<{
  optimizedDescription: string;
  suggestedKeywords: string[];
  suggestedServices: string[];
  suggestedFaqs: Array<{ question: string; answer: string }>;
  profileScore: number;
}> {
  const { businessName, category, currentDescription, currentKeywords } = params;

  const prompt = `You are an SEO and Google Business Profile expert. Optimize the profile for "${businessName}", a ${category} business.

Current description: "${currentDescription}"
Current keywords: ${currentKeywords.join(", ")}

Return a JSON object with:
- optimizedDescription: SEO-optimized description (150-200 words)
- suggestedKeywords: array of 10 high-value local SEO keywords
- suggestedServices: array of 5-8 relevant service names
- suggestedFaqs: array of 3 FAQ objects with "question" and "answer" fields
- profileScore: estimated current completeness score (0-100)

Return only valid JSON.`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 1000,
    temperature: 0.6,
    response_format: { type: "json_object" },
  });

  try {
    return JSON.parse(completion.choices[0]?.message?.content ?? "{}");
  } catch {
    return {
      optimizedDescription: currentDescription,
      suggestedKeywords: currentKeywords,
      suggestedServices: [],
      suggestedFaqs: [],
      profileScore: 60,
    };
  }
}
