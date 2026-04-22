import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import createIntlMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";

const intlMiddleware = createIntlMiddleware(routing);

const isPublicRoute = createRouteMatcher([
  "/:locale/sign-in(.*)",
  "/:locale/sign-up(.*)",
  "/api/razorpay/webhook",
  "/api/msg91/webhook",
  "/api/clerk/webhook",
  "/:locale",
  "/",
]);

const isSuperAdminRoute = createRouteMatcher(["/:locale/super-admin(.*)"]);
const isAdminRoute = createRouteMatcher(["/:locale/admin(.*)"]);
const isOnboardingRoute = createRouteMatcher(["/:locale/onboarding(.*)"]);

export default clerkMiddleware(async (auth, req: NextRequest) => {
  if (isPublicRoute(req)) {
    return intlMiddleware(req);
  }

  const { userId, sessionClaims } = await auth();

  if (!userId) {
    const locale = req.nextUrl.pathname.split("/")[1] ?? "en";
    const signInUrl = new URL(`/${locale}/sign-in`, req.url);
    return NextResponse.redirect(signInUrl);
  }

  return intlMiddleware(req);
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
