import React, { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface SystemSetting {
  id: string;
  setting_key: string;
  setting_value: any;
  setting_type: 'theme' | 'content' | 'layout';
  section: string;
}

interface SystemSettingsContextType {
  settings: SystemSetting[];
  getSetting: (key: string, defaultValue?: any) => any;
  updateSetting: (key: string, value: any, type: string, section: string) => Promise<void>;
  loading: boolean;
  refreshSettings: () => Promise<void>;
}

const SystemSettingsContext = createContext<SystemSettingsContextType>({
  settings: [],
  getSetting: () => null,
  updateSetting: async () => {},
  loading: false,
  refreshSettings: async () => {},
});

export const SystemSettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<SystemSetting[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('system_settings')
        .select('*')
        .order('section', { ascending: true });

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }
      setSettings((data || []) as SystemSetting[]);
    } catch (error) {
      console.error('Error fetching system settings:', error);
      // Set empty array on error to prevent crash
      setSettings([]);
    } finally {
      setLoading(false);
    }
  };

  const getSetting = (key: string, defaultValue?: any) => {
    const setting = settings.find(s => s.setting_key === key);
    return setting ? setting.setting_value : defaultValue;
  };

  const updateSetting = async (key: string, value: any, type: string, section: string) => {
    try {
      // First check if setting exists
      const { data: existing } = await supabase
        .from('system_settings')
        .select('id')
        .eq('setting_key', key)
        .single();

      if (existing) {
        // Update existing setting
        const { error } = await supabase
          .from('system_settings')
          .update({
            setting_value: value,
            setting_type: type,
            section: section,
            updated_at: new Date().toISOString(),
          })
          .eq('setting_key', key);

        if (error) throw error;
      } else {
        // Insert new setting
        const { error } = await supabase
          .from('system_settings')
          .insert({
            setting_key: key,
            setting_value: value,
            setting_type: type,
            section: section,
          });

        if (error) throw error;
      }

      await fetchSettings(); // Refresh settings after update
    } catch (error) {
      console.error('Error updating system setting:', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const value = {
    settings,
    getSetting,
    updateSetting,
    loading,
    refreshSettings: fetchSettings,
  };

  return (
    <SystemSettingsContext.Provider value={value}>
      {children}
    </SystemSettingsContext.Provider>
  );
};

export const useSystemSettings = () => {
  const context = useContext(SystemSettingsContext);
  return context;
};