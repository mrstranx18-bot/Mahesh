"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const LANGUAGES = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "mr", label: "Marathi", native: "मराठी" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
  { code: "gu", label: "Gujarati", native: "ગુજરાતી" },
  { code: "bn", label: "Bengali", native: "বাংলা" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const [selected, setSelected] = useState("en");

  const me = useQuery(api.users.getMe);
  const updateProfile = useMutation(api.users.updateProfile);

  async function handleContinue() {
    try {
      await updateProfile({ preferredLanguage: selected });
      const locale = selected;

      if (!me) return;
      const dest =
        me.role === "super_admin"
          ? `/${locale}/super-admin`
          : me.role === "society_admin"
            ? `/${locale}/admin`
            : `/${locale}/dashboard`;
      router.push(dest);
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-2xl">S</span>
          </div>
          <CardTitle className="text-2xl">Welcome to SocietyOS</CardTitle>
          <p className="text-muted-foreground text-sm mt-2">
            Please select your preferred language to continue
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2 mb-6">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => setSelected(lang.code)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selected === lang.code
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                }`}
              >
                <p className="font-semibold text-sm">{lang.native}</p>
                <p className="text-xs text-muted-foreground">{lang.label}</p>
              </button>
            ))}
          </div>
          <Button className="w-full" onClick={handleContinue}>
            Continue to Dashboard
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
