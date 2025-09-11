import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useSystemSettings } from '@/hooks/useSystemSettings';
import { toast } from 'sonner';
import { Palette, Type, Layout } from 'lucide-react';

export const SystemSettingsManagement = () => {
  const systemSettings = useSystemSettings();
  
  if (!systemSettings) {
    return <div>Loading system settings provider...</div>;
  }
  
  const { settings, updateSetting, loading, refreshSettings } = systemSettings;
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
    ]},
    { key: 'services', title: 'Services', fields: [
      { key: 'services_title', label: 'Services Title', type: 'input' },
      { key: 'services_subtitle', label: 'Services Subtitle', type: 'input' },
    ]},
    { key: 'courses', title: 'Courses', fields: [
      { key: 'courses_title', label: 'Courses Title', type: 'input' },
      { key: 'courses_subtitle', label: 'Courses Subtitle', type: 'input' },
    ]},
    { key: 'about', title: 'About', fields: [
      { key: 'about_title', label: 'About Title', type: 'input' },
      { key: 'about_description', label: 'About Description', type: 'textarea' },
    ]},
    { key: 'contact', title: 'Contact', fields: [
      { key: 'contact_title', label: 'Contact Title', type: 'input' },
      { key: 'contact_subtitle', label: 'Contact Subtitle', type: 'input' },
    ]},
    { key: 'navigation', title: 'Navigation', fields: [
      { key: 'nav_home_text', label: 'Home Text', type: 'input' },
      { key: 'nav_services_text', label: 'Services Text', type: 'input' },
      { key: 'nav_courses_text', label: 'Courses Text', type: 'input' },
      { key: 'nav_about_text', label: 'About Text', type: 'input' },
      { key: 'nav_contact_text', label: 'Contact Text', type: 'input' },
    ]},
  ];

  const themeFields = [
    { key: 'primary_color', label: 'Primary Color', description: 'Main brand color (HSL format: "220 20% 20%")' },
    { key: 'secondary_color', label: 'Secondary Color', description: 'Secondary brand color (HSL format)' },
    { key: 'gold_color', label: 'Gold Color', description: 'Accent gold color (HSL format)' },
    { key: 'background_color', label: 'Background Color', description: 'Main background color (HSL format)' },
    { key: 'text_color', label: 'Text Color', description: 'Primary text color (HSL format)' },
  ];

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
              <CardTitle>Color Scheme</CardTitle>
              <CardDescription>
                Customize the color scheme of your application. Use HSL format (e.g., "220 20% 20%")
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {themeFields.map(field => (
                <div key={field.key} className="space-y-2">
                  <Label htmlFor={field.key}>{field.label}</Label>
                  <p className="text-sm text-muted-foreground">{field.description}</p>
                  <Input
                    id={field.key}
                    value={themeSettings[field.key] || ''}
                    onChange={(e) => setThemeSettings(prev => ({ ...prev, [field.key]: e.target.value }))}
                    onBlur={(e) => handleThemeUpdate(field.key, e.target.value)}
                    placeholder="220 20% 20%"
                  />
                </div>
              ))}
              <div className="pt-4">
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