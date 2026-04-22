"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { TopBar } from "@/components/layout/TopBar";
import { Download, Upload } from "lucide-react";

export default function DataPage() {
  async function handleExport(type: string) {
    const res = await fetch(`/api/export?type=${type}`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${type}_export.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <TopBar title="Data Export / Import" />
      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Download size={18} />Export Data</CardTitle>
            <CardDescription>Download platform data as Excel files</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "All Users", type: "users", desc: "Name, email, role, society, language" },
              { label: "All Societies", type: "societies", desc: "Name, city, status, unit count" },
              { label: "All Payments", type: "payments", desc: "Amount, status, method, date" },
            ].map(({ label, type, desc }) => (
              <div key={type} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium text-sm">{label}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => handleExport(type)}>
                  <Download size={14} />Export
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Upload size={18} />Import Data</CardTitle>
            <CardDescription>Bulk upload units and members via CSV</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Download the template CSV, fill in the data, then upload here. Rows with errors will be skipped.
            </p>
            <div className="space-y-3">
              {[
                { label: "Units Import Template", file: "units_template.csv" },
                { label: "Members Import Template", file: "members_template.csv" },
              ].map(({ label, file }) => (
                <div key={file} className="flex items-center justify-between p-3 border rounded-lg">
                  <p className="font-medium text-sm">{label}</p>
                  <Button size="sm" variant="outline">
                    <Download size={14} />Template
                  </Button>
                </div>
              ))}
            </div>
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center">
              <Upload size={32} className="mx-auto text-gray-300 mb-2" />
              <p className="text-sm text-gray-500">Drop CSV file here or click to upload</p>
              <Button size="sm" variant="outline" className="mt-3">Choose File</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
