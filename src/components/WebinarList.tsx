import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Video, Calendar, Clock, Users, ExternalLink, Copy } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

interface Webinar {
  id: string;
  title: string;
  description: string;
  meeting_url: string;
  meeting_id: string;
  passcode: string;
  scheduled_at: string;
  duration_minutes: number;
  is_active: boolean;
  max_participants: number;
  created_at: string;
}

const WebinarList = () => {
  const [webinars, setWebinars] = useState<Webinar[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { user, profile } = useAuth();

  useEffect(() => {
    fetchActiveWebinars();
  }, []);

  const fetchActiveWebinars = async () => {
    try {
      if (!user || !profile) {
        setLoading(false);
        return;
      }

      // Filter webinars based on user's business value
      let tierQuery = supabase
        .from('video_conferences')
        .select('*')
        .eq('is_active', true);

      // Basic values users can only access basic webinars
      if (profile.business_tier === 'basic') {
        tierQuery = tierQuery.or('title.ilike.%basic%,title.ilike.%free%,title.ilike.%foundation%');
      }
      // Premium values users can access both basic and premium webinars
      else if (profile.business_tier === 'premium') {
        tierQuery = tierQuery.or('title.ilike.%basic%,title.ilike.%free%,title.ilike.%foundation%,title.ilike.%premium%,title.ilike.%advanced%');
      }
      // Enterprise users can access all webinars
      
      const { data, error } = await tierQuery.order('scheduled_at', { ascending: true });

      if (error) throw error;
      setWebinars(data || []);
    } catch (error) {
      console.error('Error fetching webinars:', error);
      toast({
        title: "Error",
        description: "Failed to fetch webinars",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: `${label} copied to clipboard`
    });
  };

  const joinMeeting = (url: string) => {
    window.open(url, '_blank');
  };

  const isUpcoming = (scheduledAt: string) => {
    if (!scheduledAt) return false;
    return new Date(scheduledAt) > new Date();
  };

  const isLive = (scheduledAt: string, duration: number) => {
    if (!scheduledAt) return false;
    const now = new Date();
    const start = new Date(scheduledAt);
    const end = new Date(start.getTime() + duration * 60000);
    return now >= start && now <= end;
  };

  if (loading) {
    return (
      <Card>
        <CardContent>
          <div className="animate-pulse space-y-4 p-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Video className="h-5 w-5 text-primary" />
            <span>Live Webinars</span>
          </CardTitle>
          <CardDescription>
            Join webinars available for your business values level
            {profile && (
              <Badge variant="outline" className="ml-2 text-xs">
                {profile.business_tier === 'basic' ? 'Basic Values' : 
                 profile.business_tier === 'premium' ? 'Premium Values' : 
                 'Enterprise Values'}
              </Badge>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {webinars.length === 0 ? (
            <div className="text-center py-8">
              <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {!user ? 'Please log in to view webinars' : 
                 `No webinars available for your ${profile?.business_tier === 'basic' ? 'Basic Values' : 
                 profile?.business_tier === 'premium' ? 'Premium Values' : 'Enterprise Values'} level`}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {webinars.map((webinar) => (
                <Card key={webinar.id} className="border-2 hover:border-primary/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-lg">{webinar.title}</h3>
                        {webinar.scheduled_at && (
                          <Badge 
                            variant={
                              isLive(webinar.scheduled_at, webinar.duration_minutes) 
                                ? "destructive" 
                                : isUpcoming(webinar.scheduled_at) 
                                ? "default" 
                                : "secondary"
                            }
                            className="text-xs"
                          >
                            {isLive(webinar.scheduled_at, webinar.duration_minutes) 
                              ? "LIVE" 
                              : isUpcoming(webinar.scheduled_at) 
                              ? "Upcoming" 
                              : "Available"}
                          </Badge>
                        )}
                      </div>
                      
                      {webinar.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {webinar.description}
                        </p>
                      )}
                      
                      <div className="space-y-2 text-xs text-muted-foreground">
                        {webinar.scheduled_at && (
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-3 w-3" />
                            <span>{new Date(webinar.scheduled_at).toLocaleDateString()}</span>
                            <Clock className="h-3 w-3 ml-2" />
                            <span>{new Date(webinar.scheduled_at).toLocaleTimeString()}</span>
                          </div>
                        )}
                        
                        <div className="flex items-center space-x-2">
                          <Clock className="h-3 w-3" />
                          <span>{webinar.duration_minutes} minutes</span>
                          <Users className="h-3 w-3 ml-2" />
                          <span>Max {webinar.max_participants}</span>
                        </div>
                        
                        {webinar.meeting_id && (
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">ID:</span>
                            <span>{webinar.meeting_id}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(webinar.meeting_id, "Webinar ID")}
                              className="p-0 h-auto ml-1"
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        )}
                        
                        {webinar.passcode && (
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">Passcode:</span>
                            <span>{webinar.passcode}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(webinar.passcode, "Passcode")}
                              className="p-0 h-auto ml-1"
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex space-x-2 pt-2">
                        <Button
                          onClick={() => joinMeeting(webinar.meeting_url)}
                          className="flex-1 bg-gradient-primary text-primary-foreground"
                          size="sm"
                        >
                          <ExternalLink className="h-3 w-3 mr-1" />
                          Join Webinar
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(webinar.meeting_url, "Webinar URL")}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default WebinarList;