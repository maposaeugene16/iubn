import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useSystemSettings } from '@/hooks/useSystemSettings';
import { toast } from 'sonner';
import { Palette, Type, Layout, Check } from 'lucide-react';

export const SystemSettingsManagement = () => {
  const { settings, updateSetting, loading, refreshSettings } = useSystemSettings();
  const [contentSettings, setContentSettings] = useState<Record<string, string>>({});
  const [themeSettings, setThemeSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    if (settings.length > 0) {
      const content: Record<string, string> = {};
      const theme: Record<string, string> = {};

      settings.forEach(setting => {
        if (setting.setting_type === 'content') {
          content[setting.setting_key] = setting.setting_value;
        } else if (setting.setting_type === 'theme') {
          theme[setting.setting_key] = setting.setting_value;
        }
      });

      setContentSettings(content);
      setThemeSettings(theme);
    }
  }, [settings]);

  const handleContentUpdate = async (key: string, value: string, section: string) => {
    try {
      await updateSetting(key, value, 'content', section);
      setContentSettings(prev => ({ ...prev, [key]: value }));
      toast.success('Content updated successfully');
    } catch (error) {
      toast.error('Failed to update content');
    }
  };

  const handleThemeUpdate = async (key: string, value: string) => {
    try {
      await updateSetting(key, value, 'theme', 'global');
      setThemeSettings(prev => ({ ...prev, [key]: value }));
      
      // Apply theme changes to CSS variables
      const root = document.documentElement;
      switch (key) {
        case 'primary_color':
          root.style.setProperty('--primary', value);
          break;
        case 'secondary_color':
          root.style.setProperty('--secondary', value);
          break;
        case 'gold_color':
          root.style.setProperty('--gold', value);
          break;
        case 'background_color':
          root.style.setProperty('--background', value);
          break;
        case 'text_color':
          root.style.setProperty('--foreground', value);
          break;
      }
      
      toast.success('Theme updated successfully');
    } catch (error) {
      toast.error('Failed to update theme');
    }
  };

  const contentSections = [
    { key: 'homepage', title: 'Homepage', fields: [
      { key: 'hero_title', label: 'Hero Title', type: 'input' },
      { key: 'hero_subtitle', label: 'Hero Subtitle', type: 'textarea' },
      { key: 'hero_cta_text', label: 'Call to Action Text', type: 'input' },
      { key: 'hero_secondary_cta', label: 'Secondary CTA Text', type: 'input' },
      { key: 'welcome_message', label: 'Welcome Message', type: 'input' },
    ]},
    { key: 'services', title: 'Services', fields: [
      { key: 'services_title', label: 'Services Title', type: 'input' },
      { key: 'services_subtitle', label: 'Services Subtitle', type: 'textarea' },
      { key: 'services_cta', label: 'Services CTA', type: 'input' },
    ]},
    { key: 'courses', title: 'Courses', fields: [
      { key: 'courses_title', label: 'Courses Title', type: 'input' },
      { key: 'courses_subtitle', label: 'Courses Subtitle', type: 'textarea' },
      { key: 'courses_enroll_text', label: 'Enroll Button Text', type: 'input' },
      { key: 'courses_view_text', label: 'View Details Text', type: 'input' },
    ]},
    { key: 'about', title: 'About', fields: [
      { key: 'about_title', label: 'About Title', type: 'input' },
      { key: 'about_description', label: 'About Description', type: 'textarea' },
      { key: 'about_mission', label: 'Mission Statement', type: 'textarea' },
      { key: 'about_vision', label: 'Vision Statement', type: 'textarea' },
    ]},
    { key: 'contact', title: 'Contact', fields: [
      { key: 'contact_title', label: 'Contact Title', type: 'input' },
      { key: 'contact_subtitle', label: 'Contact Subtitle', type: 'input' },
      { key: 'contact_email_label', label: 'Email Label', type: 'input' },
      { key: 'contact_phone_label', label: 'Phone Label', type: 'input' },
      { key: 'contact_submit_text', label: 'Submit Button Text', type: 'input' },
    ]},
    { key: 'navigation', title: 'Navigation', fields: [
      { key: 'nav_home_text', label: 'Home Text', type: 'input' },
      { key: 'nav_services_text', label: 'Services Text', type: 'input' },
      { key: 'nav_courses_text', label: 'Courses Text', type: 'input' },
      { key: 'nav_about_text', label: 'About Text', type: 'input' },
      { key: 'nav_contact_text', label: 'Contact Text', type: 'input' },
      { key: 'nav_dashboard_text', label: 'Dashboard Text', type: 'input' },
      { key: 'nav_login_text', label: 'Login Text', type: 'input' },
      { key: 'nav_logout_text', label: 'Logout Text', type: 'input' },
    ]},
    { key: 'dashboard', title: 'Dashboard', fields: [
      { key: 'dashboard_welcome', label: 'Welcome Message', type: 'input' },
      { key: 'dashboard_my_courses', label: 'My Courses Text', type: 'input' },
      { key: 'dashboard_my_profile', label: 'My Profile Text', type: 'input' },
      { key: 'dashboard_settings', label: 'Settings Text', type: 'input' },
    ]},
    { key: 'buttons', title: 'Button Labels', fields: [
      { key: 'btn_submit', label: 'Submit Button', type: 'input' },
      { key: 'btn_cancel', label: 'Cancel Button', type: 'input' },
      { key: 'btn_save', label: 'Save Button', type: 'input' },
      { key: 'btn_delete', label: 'Delete Button', type: 'input' },
      { key: 'btn_edit', label: 'Edit Button', type: 'input' },
      { key: 'btn_view', label: 'View Button', type: 'input' },
      { key: 'btn_back', label: 'Back Button', type: 'input' },
      { key: 'btn_next', label: 'Next Button', type: 'input' },
    ]},
    { key: 'footer', title: 'Footer', fields: [
      { key: 'footer_company_name', label: 'Company Name', type: 'input' },
      { key: 'footer_tagline', label: 'Tagline', type: 'input' },
      { key: 'footer_copyright', label: 'Copyright Text', type: 'input' },
      { key: 'footer_privacy_policy', label: 'Privacy Policy Link Text', type: 'input' },
      { key: 'footer_terms', label: 'Terms & Conditions Link Text', type: 'input' },
    ]},
  ];

  const colorThemePresets = [
    {
      name: 'Royal Blue & Gold (Default)',
      colors: {
        primary: '220 100% 50%',
        secondary: '45 100% 60%',
        gold: '45 100% 50%',
        background: '0 0% 100%',
        foreground: '222.2 84% 4.9%',
      }
    },
    {
      name: 'Professional Navy',
      colors: {
        primary: '210 80% 35%',
        secondary: '45 90% 55%',
        gold: '45 90% 48%',
        background: '0 0% 100%',
        foreground: '210 80% 10%',
      }
    },
    {
      name: 'Modern Purple',
      colors: {
        primary: '270 70% 50%',
        secondary: '340 80% 55%',
        gold: '45 100% 50%',
        background: '0 0% 100%',
        foreground: '270 70% 10%',
      }
    },
    {
      name: 'Corporate Green',
      colors: {
        primary: '145 70% 40%',
        secondary: '200 80% 45%',
        gold: '45 100% 50%',
        background: '0 0% 100%',
        foreground: '145 70% 10%',
      }
    },
    {
      name: 'Elite Black & Gold',
      colors: {
        primary: '0 0% 10%',
        secondary: '45 100% 50%',
        gold: '45 100% 55%',
        background: '0 0% 98%',
        foreground: '0 0% 10%',
      }
    },
    {
      name: 'Ocean Blue',
      colors: {
        primary: '195 90% 45%',
        secondary: '180 85% 50%',
        gold: '45 100% 50%',
        background: '0 0% 100%',
        foreground: '195 90% 10%',
      }
    },
  ];

  const themeFields = [
    { key: 'primary_color', label: 'Primary Color', description: 'Main brand color (HSL format: "220 100% 50%")' },
    { key: 'secondary_color', label: 'Secondary Color', description: 'Secondary brand color (HSL format)' },
    { key: 'gold_color', label: 'Gold Color', description: 'Accent gold color (HSL format)' },
    { key: 'background_color', label: 'Background Color', description: 'Main background color (HSL format)' },
    { key: 'text_color', label: 'Text Color', description: 'Primary text color (HSL format)' },
  ];

  const applyThemePreset = async (preset: typeof colorThemePresets[0]) => {
    try {
      // Update all theme colors
      await Promise.all([
        updateSetting('primary_color', preset.colors.primary, 'theme', 'global'),
        updateSetting('secondary_color', preset.colors.secondary, 'theme', 'global'),
        updateSetting('gold_color', preset.colors.gold, 'theme', 'global'),
        updateSetting('background_color', preset.colors.background, 'theme', 'global'),
        updateSetting('text_color', preset.colors.foreground, 'theme', 'global'),
      ]);

      // Apply to CSS
      const root = document.documentElement;
      root.style.setProperty('--primary', preset.colors.primary);
      root.style.setProperty('--secondary', preset.colors.secondary);
      root.style.setProperty('--gold', preset.colors.gold);
      root.style.setProperty('--background', preset.colors.background);
      root.style.setProperty('--foreground', preset.colors.foreground);

      // Update local state
      setThemeSettings({
        primary_color: preset.colors.primary,
        secondary_color: preset.colors.secondary,
        gold_color: preset.colors.gold,
        background_color: preset.colors.background,
        text_color: preset.colors.foreground,
      });

      toast.success(`${preset.name} theme applied successfully`);
    } catch (error) {
      toast.error('Failed to apply theme preset');
    }
  };

  if (loading) {
    return <div>Loading system settings...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Layout className="h-6 w-6" />
        <h2 className="text-2xl font-bold">System Settings</h2>
      </div>

      <Tabs defaultValue="content" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="content" className="flex items-center gap-2">
            <Type className="h-4 w-4" />
            Content
          </TabsTrigger>
          <TabsTrigger value="theme" className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Theme
          </TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="space-y-4">
          {contentSections.map(section => (
            <Card key={section.key}>
              <CardHeader>
                <CardTitle>{section.title}</CardTitle>
                <CardDescription>
                  Customize the content for the {section.title.toLowerCase()} section
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {section.fields.map(field => (
                  <div key={field.key} className="space-y-2">
                    <Label htmlFor={field.key}>{field.label}</Label>
                    {field.type === 'textarea' ? (
                      <Textarea
                        id={field.key}
                        value={contentSettings[field.key] || ''}
                        onChange={(e) => setContentSettings(prev => ({ ...prev, [field.key]: e.target.value }))}
                        onBlur={(e) => handleContentUpdate(field.key, e.target.value, section.key)}
                        rows={3}
                      />
                    ) : (
                      <Input
                        id={field.key}
                        value={contentSettings[field.key] || ''}
                        onChange={(e) => setContentSettings(prev => ({ ...prev, [field.key]: e.target.value }))}
                        onBlur={(e) => handleContentUpdate(field.key, e.target.value, section.key)}
                      />
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="theme" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Theme Presets</CardTitle>
              <CardDescription>
                Choose from our professionally designed color themes or customize your own
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {colorThemePresets.map((preset) => (
                  <div
                    key={preset.name}
                    className="border rounded-lg p-4 cursor-pointer hover:border-primary transition-colors"
                    onClick={() => applyThemePreset(preset)}
                  >
                    <h4 className="font-semibold mb-3">{preset.name}</h4>
                    <div className="flex gap-2 mb-2">
                      <div
                        className="w-10 h-10 rounded-md border"
                        style={{ backgroundColor: `hsl(${preset.colors.primary})` }}
                        title="Primary"
                      />
                      <div
                        className="w-10 h-10 rounded-md border"
                        style={{ backgroundColor: `hsl(${preset.colors.secondary})` }}
                        title="Secondary"
                      />
                      <div
                        className="w-10 h-10 rounded-md border"
                        style={{ backgroundColor: `hsl(${preset.colors.gold})` }}
                        title="Gold"
                      />
                      <div
                        className="w-10 h-10 rounded-md border"
                        style={{ backgroundColor: `hsl(${preset.colors.background})` }}
                        title="Background"
                      />
                      <div
                        className="w-10 h-10 rounded-md border"
                        style={{ backgroundColor: `hsl(${preset.colors.foreground})` }}
                        title="Text"
                      />
                    </div>
                    {themeSettings.primary_color === preset.colors.primary && (
                      <div className="flex items-center gap-2 text-sm text-primary font-medium mt-2">
                        <Check className="h-4 w-4" />
                        Currently Active
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Custom Color Settings</CardTitle>
              <CardDescription>
                Fine-tune individual colors. Use HSL format (e.g., "220 100% 50%")
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {themeFields.map(field => (
                <div key={field.key} className="space-y-2">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-md border-2 border-border shrink-0"
                      style={{ backgroundColor: `hsl(${themeSettings[field.key] || '0 0% 50%'})` }}
                    />
                    <div className="flex-1 space-y-2">
                      <Label htmlFor={field.key}>{field.label}</Label>
                      <p className="text-sm text-muted-foreground">{field.description}</p>
                      <Input
                        id={field.key}
                        value={themeSettings[field.key] || ''}
                        onChange={(e) => setThemeSettings(prev => ({ ...prev, [field.key]: e.target.value }))}
                        onBlur={(e) => handleThemeUpdate(field.key, e.target.value)}
                        placeholder="220 100% 50%"
                        className="font-mono"
                      />
                    </div>
                  </div>
                </div>
              ))}
              
              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground mb-4">
                  HSL Format Guide: Hue (0-360), Saturation (0-100%), Lightness (0-100%)
                  <br />
                  Example: "220 100% 50%" = Royal Blue
                </p>
                <Button 
                  onClick={refreshSettings}
                  variant="outline"
                  className="w-full"
                >
                  Refresh Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};