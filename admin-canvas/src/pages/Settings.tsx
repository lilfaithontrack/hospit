import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { settingsService, Setting } from "@/services/settingsService";
import {
  Building2, CreditCard, Bell, Shield, Settings as SettingsIcon,
  Save, Loader2, RotateCcw, Globe, Clock
} from "lucide-react";

const Settings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<Setting[]>([]);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [passwordForm, setPasswordForm] = useState({ current: "", newPass: "", confirm: "" });

  useEffect(() => { fetchSettings(); }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await settingsService.getAll();
      const items: Setting[] = res?.data || [];
      setSettings(items);
      const vals: Record<string, string> = {};
      items.forEach((s: Setting) => { vals[s.setting_key] = s.setting_value; });
      setFormValues(vals);
    } catch {
      toast({ title: "Error", description: "Failed to load settings", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const updateValue = (key: string, value: string) => {
    setFormValues(prev => ({ ...prev, [key]: value }));
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      await settingsService.bulkUpdate(formValues);
      toast({ title: "✅ Settings Saved", description: "All changes have been saved successfully" });
      fetchSettings();
    } catch {
      toast({ title: "Error", description: "Failed to save settings", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const getSettingsByCategory = (category: string) => settings.filter(s => s.category === category);

  const renderField = (s: Setting) => {
    switch (s.data_type) {
      case 'boolean':
        return (
          <div key={s.setting_key} className="flex items-center justify-between py-3">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">{s.description || s.setting_key}</Label>
              <p className="text-xs text-muted-foreground">{s.setting_key}</p>
            </div>
            <Switch
              checked={formValues[s.setting_key] === 'true'}
              onCheckedChange={(checked) => updateValue(s.setting_key, String(checked))}
            />
          </div>
        );
      case 'number':
        return (
          <div key={s.setting_key} className="space-y-2 py-2">
            <Label className="text-sm">{s.description || s.setting_key}</Label>
            <Input
              type="number"
              value={formValues[s.setting_key] || ''}
              onChange={e => updateValue(s.setting_key, e.target.value)}
            />
          </div>
        );
      default:
        return (
          <div key={s.setting_key} className="space-y-2 py-2">
            <Label className="text-sm">{s.description || s.setting_key}</Label>
            <Input
              value={formValues[s.setting_key] || ''}
              onChange={e => updateValue(s.setting_key, e.target.value)}
            />
          </div>
        );
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Settings" subtitle="Manage your account and preferences">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Settings" subtitle="Manage hospital and system configuration">
      <div className="max-w-4xl">
        <Tabs defaultValue="hospital" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="hospital" className="gap-1.5"><Building2 className="w-4 h-4" /><span className="hidden lg:inline">Hospital</span></TabsTrigger>
            <TabsTrigger value="billing" className="gap-1.5"><CreditCard className="w-4 h-4" /><span className="hidden lg:inline">Billing</span></TabsTrigger>
            <TabsTrigger value="notifications" className="gap-1.5"><Bell className="w-4 h-4" /><span className="hidden lg:inline">Alerts</span></TabsTrigger>
            <TabsTrigger value="system" className="gap-1.5"><Globe className="w-4 h-4" /><span className="hidden lg:inline">System</span></TabsTrigger>
            <TabsTrigger value="security" className="gap-1.5"><Shield className="w-4 h-4" /><span className="hidden lg:inline">Security</span></TabsTrigger>
          </TabsList>

          {/* Hospital Info */}
          <TabsContent value="hospital">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Building2 className="w-5 h-5" /> Hospital Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {getSettingsByCategory('hospital').map(s => renderField(s))}
                {getSettingsByCategory('hospital').length === 0 && (
                  <p className="text-sm text-muted-foreground py-4">No hospital settings found.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Billing Configuration */}
          <TabsContent value="billing">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><CreditCard className="w-5 h-5" /> Billing Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {getSettingsByCategory('billing').map(s => renderField(s))}
                {getSettingsByCategory('billing').length === 0 && (
                  <p className="text-sm text-muted-foreground py-4">No billing settings found.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notification Alerts */}
          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Bell className="w-5 h-5" /> Notification Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-0">
                {getSettingsByCategory('notifications').map((s, i) => (
                  <div key={s.setting_key}>
                    {renderField(s)}
                    {i < getSettingsByCategory('notifications').length - 1 && <Separator />}
                  </div>
                ))}
                {getSettingsByCategory('notifications').length === 0 && (
                  <p className="text-sm text-muted-foreground py-4">No notification settings found.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* System */}
          <TabsContent value="system">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Globe className="w-5 h-5" /> System Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {getSettingsByCategory('system').map(s => renderField(s))}
                {getSettingsByCategory('system').length === 0 && (
                  <p className="text-sm text-muted-foreground py-4">No system settings found.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security */}
          <TabsContent value="security">
            <div className="space-y-6">
              {/* Profile Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><SettingsIcon className="w-5 h-5" /> Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input value={user?.email || ''} disabled />
                    </div>
                    <div className="space-y-2">
                      <Label>Role</Label>
                      <Input value={typeof user?.role === 'string' ? user.role : (user?.role as any)?.name || ''} disabled />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Password Change */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Shield className="w-5 h-5" /> Change Password</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Current Password</Label>
                    <Input type="password" placeholder="Enter current password"
                      value={passwordForm.current} onChange={e => setPasswordForm(p => ({ ...p, current: e.target.value }))} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>New Password</Label>
                      <Input type="password" placeholder="Enter new password"
                        value={passwordForm.newPass} onChange={e => setPasswordForm(p => ({ ...p, newPass: e.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Confirm Password</Label>
                      <Input type="password" placeholder="Confirm new password"
                        value={passwordForm.confirm} onChange={e => setPasswordForm(p => ({ ...p, confirm: e.target.value }))} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Save Button */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t">
          <Button variant="outline" className="gap-2" onClick={fetchSettings}>
            <RotateCcw className="w-4 h-4" /> Reset
          </Button>
          <Button className="gap-2" onClick={saveSettings} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save all changes
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Settings;
