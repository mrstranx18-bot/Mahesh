"use client";
import { TopBar } from "@/components/layout/TopBar";
import { Card, CardContent } from "@/components/ui/card";

export default function Page() {
  return (
    <div>
      <TopBar title="Templates" />
      <div className="p-6">
        <Card><CardContent className="p-8 text-center text-muted-foreground">Coming soon — templates management</CardContent></Card>
      </div>
    </div>
  );
}
