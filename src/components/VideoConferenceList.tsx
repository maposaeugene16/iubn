import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Video, Calendar, Clock, Users, ExternalLink, Copy } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface VideoConference {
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

const VideoConferenceList = () => {
  const [conferences, setConferences] = useState<VideoConference[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchActiveConferences();
  }, []);

  const fetchActiveConferences = async () => {
    try {
      const { data, error } = await supabase
        .from('video_conferences')
        .select('*')
        .eq('is_active', true)
        .order('scheduled_at', { ascending: true });

      if (error) throw error;
      setConferences(data || []);
    } catch (error) {
      console.error('Error fetching conferences:', error);
      toast({
        title: "Error",
        description: "Failed to fetch video conferences",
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
            <span>Live Video Conferences</span>
          </CardTitle>
          <CardDescription>Join upcoming and live video conference sessions</CardDescription>
        </CardHeader>
        <CardContent>
          {conferences.length === 0 ? (
            <div className="text-center py-8">
              <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No active video conferences scheduled</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {conferences.map((conference) => (
                <Card key={conference.id} className="border-2 hover:border-primary/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-lg">{conference.title}</h3>
                        {conference.scheduled_at && (
                          <Badge 
                            variant={
                              isLive(conference.scheduled_at, conference.duration_minutes) 
                                ? "destructive" 
                                : isUpcoming(conference.scheduled_at) 
                                ? "default" 
                                : "secondary"
                            }
                            className="text-xs"
                          >
                            {isLive(conference.scheduled_at, conference.duration_minutes) 
                              ? "LIVE" 
                              : isUpcoming(conference.scheduled_at) 
                              ? "Upcoming" 
                              : "Available"}
                          </Badge>
                        )}
                      </div>
                      
                      {conference.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {conference.description}
                        </p>
                      )}
                      
                      <div className="space-y-2 text-xs text-muted-foreground">
                        {conference.scheduled_at && (
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-3 w-3" />
                            <span>{new Date(conference.scheduled_at).toLocaleDateString()}</span>
                            <Clock className="h-3 w-3 ml-2" />
                            <span>{new Date(conference.scheduled_at).toLocaleTimeString()}</span>
                          </div>
                        )}
                        
                        <div className="flex items-center space-x-2">
                          <Clock className="h-3 w-3" />
                          <span>{conference.duration_minutes} minutes</span>
                          <Users className="h-3 w-3 ml-2" />
                          <span>Max {conference.max_participants}</span>
                        </div>
                        
                        {conference.meeting_id && (
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">ID:</span>
                            <span>{conference.meeting_id}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(conference.meeting_id, "Meeting ID")}
                              className="p-0 h-auto ml-1"
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        )}
                        
                        {conference.passcode && (
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">Passcode:</span>
                            <span>{conference.passcode}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(conference.passcode, "Passcode")}
                              className="p-0 h-auto ml-1"
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex space-x-2 pt-2">
                        <Button
                          onClick={() => joinMeeting(conference.meeting_url)}
                          className="flex-1 bg-gradient-primary text-primary-foreground"
                          size="sm"
                        >
                          <ExternalLink className="h-3 w-3 mr-1" />
                          Join Meeting
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(conference.meeting_url, "Meeting URL")}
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

export default VideoConferenceList;