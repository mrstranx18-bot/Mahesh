export interface GoogleBusinessProfile {
  name: string;
  title: string;
  description?: string;
  phoneNumbers?: { primaryPhone: string };
  categories?: { primaryCategory: { displayName: string } };
  websiteUri?: string;
  regularHours?: unknown;
  storefrontAddress?: {
    addressLines: string[];
    locality: string;
    administrativeArea: string;
    postalCode: string;
  };
}

export interface GoogleReview {
  reviewId: string;
  reviewer: { displayName: string; profilePhotoUrl?: string };
  starRating: "ONE" | "TWO" | "THREE" | "FOUR" | "FIVE";
  comment?: string;
  createTime: string;
  updateTime: string;
  reviewReply?: { comment: string; updateTime: string };
}

const STAR_MAP: Record<string, number> = {
  ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5,
};

export async function fetchBusinessProfile(
  accessToken: string,
  accountId: string,
  locationId: string
): Promise<GoogleBusinessProfile | null> {
  const url = `https://mybusiness.googleapis.com/v4/accounts/${accountId}/locations/${locationId}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return null;
  return res.json();
}

export async function fetchReviews(
  accessToken: string,
  accountId: string,
  locationId: string,
  pageToken?: string
): Promise<{ reviews: GoogleReview[]; nextPageToken?: string }> {
  const params = new URLSearchParams({ pageSize: "50" });
  if (pageToken) params.set("pageToken", pageToken);

  const url = `https://mybusiness.googleapis.com/v4/accounts/${accountId}/locations/${locationId}/reviews?${params}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) return { reviews: [] };
  const data = await res.json();
  return { reviews: data.reviews ?? [], nextPageToken: data.nextPageToken };
}

export async function replyToReview(
  accessToken: string,
  accountId: string,
  locationId: string,
  reviewId: string,
  replyText: string
): Promise<boolean> {
  const url = `https://mybusiness.googleapis.com/v4/accounts/${accountId}/locations/${locationId}/reviews/${reviewId}/reply`;
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ comment: replyText }),
  });
  return res.ok;
}

export function mapStarRating(star: string): number {
  return STAR_MAP[star] ?? 3;
}

export function normalizeReview(raw: GoogleReview) {
  return {
    id: raw.reviewId,
    authorName: raw.reviewer.displayName,
    authorPhoto: raw.reviewer.profilePhotoUrl,
    rating: mapStarRating(raw.starRating),
    text: raw.comment ?? "",
    createdAt: new Date(raw.createTime),
    replied: !!raw.reviewReply,
    replyText: raw.reviewReply?.comment,
  };
}
