import { useState, useEffect } from "react";
import { useGetSettings, useUpdateSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Save, Loader2, Globe } from "lucide-react";

export default function AdminSettingsPage() {
  const { data: settings, isLoading } = useGetSettings();
  const updateMutation = useUpdateSettings();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [form, setForm] = useState({
    websiteName: "",
    logo: "",
    favicon: "",
    banner: "",
    aboutText: "",
    contactNumber: "",
    whatsappNumber: "",
    email: "",
    facebookLink: "",
    googleMap: "",
    footerText: "",
  });

  useEffect(() => {
    if (settings) {
      setForm({
        websiteName: settings.websiteName || "",
        logo: settings.logo || "",
        favicon: settings.favicon || "",
        banner: settings.banner || "",
        aboutText: settings.aboutText || "",
        contactNumber: settings.contactNumber || "",
        whatsappNumber: settings.whatsappNumber || "",
        email: settings.email || "",
        facebookLink: settings.facebookLink || "",
        googleMap: settings.googleMap || "",
        footerText: settings.footerText || "",
      });
    }
  }, [settings]);

  const handleSave = () => {
    if (!form.websiteName) {
      toast({ title: "Website name is required", variant: "destructive" });
      return;
    }
    const data: any = { websiteName: form.websiteName };
    for (const key of Object.keys(form) as Array<keyof typeof form>) {
      if (key !== "websiteName") data[key] = form[key] || null;
    }
    updateMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Settings saved" });
        queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
      },
      onError: () => toast({ title: "Failed to save settings", variant: "destructive" }),
    });
  };

  if (isLoading) {
    return <AdminLayout><div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div></AdminLayout>;
  }

  const field = (label: string, key: keyof typeof form, placeholder?: string, type = "text") => (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input
        type={type}
        placeholder={placeholder}
        value={form[key] as string}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
    </div>
  );

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Website Settings</h1>
          <p className="text-slate-500 text-sm mt-1">Configure your public website content and contact details</p>
        </div>
        <Button onClick={handleSave} disabled={updateMutation.isPending} className="gap-2">
          {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Settings
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* General */}
        <Card className="border-0 shadow-sm bg-white">
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Globe className="w-4 h-4 text-primary" />
              General
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            {field("Website Name *", "websiteName", "SwiftNet WiFi")}
            {field("Logo URL", "logo", "https://...")}
            {field("Favicon URL", "favicon", "https://...")}
            {field("Banner Image URL", "banner", "https://...")}
          </CardContent>
        </Card>

        {/* Contact */}
        <Card className="border-0 shadow-sm bg-white">
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-base font-semibold text-slate-900">Contact Info</CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            {field("Contact Number", "contactNumber", "+1-800-000-0000", "tel")}
            {field("WhatsApp Number", "whatsappNumber", "+18000000000", "tel")}
            {field("Email", "email", "support@example.com", "email")}
            {field("Facebook Page URL", "facebookLink", "https://facebook.com/...")}
          </CardContent>
        </Card>

        {/* About */}
        <Card className="border-0 shadow-sm bg-white">
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-base font-semibold text-slate-900">About Section</CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            <div className="space-y-1.5">
              <Label>About Text</Label>
              <Textarea
                placeholder="Write about your company..."
                value={form.aboutText}
                onChange={(e) => setForm({ ...form, aboutText: e.target.value })}
                rows={6}
              />
            </div>
          </CardContent>
        </Card>

        {/* Map & Footer */}
        <Card className="border-0 shadow-sm bg-white">
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-base font-semibold text-slate-900">Map & Footer</CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            <div className="space-y-1.5">
              <Label>Google Map Embed Code</Label>
              <Textarea
                placeholder='<iframe src="https://maps.google.com/..." ...></iframe>'
                value={form.googleMap}
                onChange={(e) => setForm({ ...form, googleMap: e.target.value })}
                rows={4}
              />
              <p className="text-xs text-slate-400">Paste the full iframe embed code from Google Maps</p>
            </div>
            <div className="space-y-1.5">
              <Label>Footer Text</Label>
              <Textarea
                placeholder="© 2024 SwiftNet WiFi. All rights reserved."
                value={form.footerText}
                onChange={(e) => setForm({ ...form, footerText: e.target.value })}
                rows={2}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex justify-end">
        <Button onClick={handleSave} disabled={updateMutation.isPending} size="lg" className="gap-2">
          {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save All Settings
        </Button>
      </div>
    </AdminLayout>
  );
}
