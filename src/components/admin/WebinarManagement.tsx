import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Edit, Trash2, Video, CheckCircle, XCircle, Copy, ExternalLink, Calendar } from 'lucide-react';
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
  created_by: string;
  is_active: boolean;
  max_participants: number;
  created_at: string;
  updated_at: string;
}

const WebinarManagement = () => {
  const [webinars, setWebinars] = useState<Webinar[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingWebinar, setEditingWebinar] = useState<Webinar | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    meeting_url: '',
    meeting_id: '',
    passcode: '',
    scheduled_at: '',
    duration_minutes: 60,
    is_active: true,
    max_participants: 100
  });
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    fetchWebinars();
  }, []);

  const fetchWebinars = async () => {
    try {
      const { data, error } = await supabase
        .from('video_conferences')
        .select('*')
        .order('created_at', { ascending: false });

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.id) {
      toast({
        title: "Error",
        description: "You must be logged in to create webinars",
        variant: "destructive"
      });
      return;
    }
    
    try {
      const webinarData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        meeting_url: formData.meeting_url.trim(),
        meeting_id: formData.meeting_id.trim(),
        passcode: formData.passcode.trim(),
        scheduled_at: formData.scheduled_at ? new Date(formData.scheduled_at).toISOString() : null,
        duration_minutes: formData.duration_minutes,
        created_by: user.id,
        is_active: formData.is_active,
        max_participants: formData.max_participants
      };

      if (editingWebinar) {
        const { error } = await supabase
          .from('video_conferences')
          .update(webinarData)
          .eq('id', editingWebinar.id);

        if (error) {
          console.error('Update error:', error);
          throw error;
        }
        toast({
          title: "Success",
          description: "Webinar updated successfully"
        });
      } else {
        const { data, error } = await supabase
          .from('video_conferences')
          .insert([webinarData])
          .select();

        if (error) {
          console.error('Insert error:', error);
          throw error;
        }
        console.log('Webinar created:', data);
        toast({
          title: "Success",
          description: "Webinar created successfully"
        });
      }

      setDialogOpen(false);
      setEditingWebinar(null);
      resetForm();
      fetchWebinars();
    } catch (error: any) {
      console.error('Error saving conference:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save webinar",
        variant: "destructive"
      });
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      meeting_url: '',
      meeting_id: '',
      passcode: '',
      scheduled_at: '',
      duration_minutes: 60,
      is_active: true,
      max_participants: 100
    });
  };

  const handleEdit = (webinar: Webinar) => {
    setEditingWebinar(webinar);
    setFormData({
      title: webinar.title,
      description: webinar.description || '',
      meeting_url: webinar.meeting_url || '',
      meeting_id: webinar.meeting_id || '',
      passcode: webinar.passcode || '',
      scheduled_at: webinar.scheduled_at ? new Date(webinar.scheduled_at).toISOString().slice(0, 16) : '',
      duration_minutes: webinar.duration_minutes || 60,
      is_active: webinar.is_active,
      max_participants: webinar.max_participants || 100
    });
    setDialogOpen(true);
  };

  const handleDelete = async (webinarId: string) => {
    if (!confirm('Are you sure you want to delete this webinar?')) return;

    try {
      const { error } = await supabase
        .from('video_conferences')
        .delete()
        .eq('id', webinarId);

      if (error) throw error;
      toast({
        title: "Success",
        description: "Webinar deleted successfully"
      });
      fetchWebinars();
    } catch (error) {
      console.error('Error deleting webinar:', error);
      toast({
        title: "Error",
        description: "Failed to delete webinar",
        variant: "destructive"
      });
    }
  };

  const toggleActive = async (webinar: Webinar) => {
    try {
      const { error } = await supabase
        .from('video_conferences')
        .update({ is_active: !webinar.is_active })
        .eq('id', webinar.id);

      if (error) throw error;
      toast({
        title: "Success",
        description: `Webinar ${!webinar.is_active ? 'activated' : 'deactivated'} successfully`
      });
      fetchWebinars();
    } catch (error) {
      console.error('Error updating webinar:', error);
      toast({
        title: "Error",
        description: "Failed to update webinar",
        variant: "destructive"
      });
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: `${label} copied to clipboard`
    });
  };

  const generateZoomLink = () => {
    const meetingId = Math.random().toString().substring(2, 11);
    const passcode = Math.random().toString(36).substring(2, 8);
    setFormData({
      ...formData,
      meeting_url: `https://zoom.us/j/${meetingId}?pwd=${passcode}`,
      meeting_id: meetingId,
      passcode: passcode
    });
  };

  const generateMeetLink = () => {
    const meetingId = Math.random().toString(36).substring(2, 10);
    setFormData({
      ...formData,
      meeting_url: `https://meet.google.com/${meetingId}`,
      meeting_id: meetingId,
      passcode: ''
    });
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-muted rounded"></div>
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
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Video className="h-5 w-5 text-primary" />
                <span>Webinar Management</span>
              </CardTitle>
              <CardDescription>Create and manage webinar links</CardDescription>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  className="bg-gradient-primary text-primary-foreground"
                  onClick={resetForm}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Webinar
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingWebinar ? 'Edit Webinar' : 'Create New Webinar'}
                  </DialogTitle>
                  <DialogDescription>
                    {editingWebinar ? 'Update webinar information' : 'Create a new webinar session'}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="title">Webinar Title</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                      placeholder="Weekly Business Webinar"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                      placeholder="Webinar agenda and details..."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Webinar Platform</Label>
                    <div className="flex space-x-2">
                      <Button type="button" variant="outline" onClick={generateZoomLink}>
                        Generate Zoom Link
                      </Button>
                      <Button type="button" variant="outline" onClick={generateMeetLink}>
                        Generate Google Meet
                      </Button>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="meeting_url">Webinar URL</Label>
                    <Input
                      id="meeting_url"
                      value={formData.meeting_url}
                      onChange={(e) => setFormData({ ...formData, meeting_url: e.target.value })}
                      required
                      placeholder="https://zoom.us/j/... or https://meet.google.com/..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="meeting_id">Webinar ID</Label>
                      <Input
                        id="meeting_id"
                        value={formData.meeting_id}
                        onChange={(e) => setFormData({ ...formData, meeting_id: e.target.value })}
                        placeholder="123-456-789"
                      />
                    </div>
                    <div>
                      <Label htmlFor="passcode">Passcode</Label>
                      <Input
                        id="passcode"
                        value={formData.passcode}
                        onChange={(e) => setFormData({ ...formData, passcode: e.target.value })}
                        placeholder="Optional webinar passcode"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="scheduled_at">Scheduled Date & Time</Label>
                      <Input
                        id="scheduled_at"
                        type="datetime-local"
                        value={formData.scheduled_at}
                        onChange={(e) => setFormData({ ...formData, scheduled_at: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="duration_minutes">Duration (minutes)</Label>
                      <Input
                        id="duration_minutes"
                        type="number"
                        value={formData.duration_minutes}
                        onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) || 60 })}
                        min="15"
                        max="480"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="max_participants">Max Participants</Label>
                    <Input
                      id="max_participants"
                      type="number"
                      value={formData.max_participants}
                      onChange={(e) => setFormData({ ...formData, max_participants: parseInt(e.target.value) || 100 })}
                      min="2"
                      max="1000"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_active"
                      checked={formData.is_active}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                    />
                    <Label htmlFor="is_active">Active Webinar</Label>
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" className="bg-gradient-primary text-primary-foreground">
                      {editingWebinar ? 'Update' : 'Create'} Webinar
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Webinar Info</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Participants</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {webinars.map((webinar) => (
                <TableRow key={webinar.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{webinar.title}</p>
                      {webinar.description && (
                        <p className="text-sm text-muted-foreground truncate max-w-xs">
                          {webinar.description}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(webinar.meeting_url, "Webinar URL")}
                          className="p-0 h-auto"
                        >
                          <Copy className="h-3 w-3 mr-1" />
                          Copy Link
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(webinar.meeting_url, '_blank')}
                          className="p-0 h-auto"
                        >
                          <ExternalLink className="h-3 w-3 mr-1" />
                          Join
                        </Button>
                      </div>
                      {webinar.meeting_id && (
                        <p className="text-xs text-muted-foreground">
                          ID: {webinar.meeting_id}
                        </p>
                      )}
                      {webinar.passcode && (
                        <p className="text-xs text-muted-foreground">
                          Passcode: {webinar.passcode}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {webinar.scheduled_at ? (
                      <div className="text-sm">
                        <p>{new Date(webinar.scheduled_at).toLocaleDateString()}</p>
                        <p className="text-muted-foreground">
                          {new Date(webinar.scheduled_at).toLocaleTimeString()}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {webinar.duration_minutes} min
                        </p>
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-sm">No schedule</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">Max: {webinar.max_participants}</span>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleActive(webinar)}
                      className={webinar.is_active ? 'text-green-600' : 'text-yellow-600'}
                    >
                      {webinar.is_active ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        <XCircle className="h-4 w-4" />
                      )}
                    </Button>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(webinar)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(webinar.id)}
                        className="text-destructive hover:text-destructive-foreground hover:bg-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {webinars.length === 0 && (
            <div className="text-center py-8">
              <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No webinars found. Create your first one!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default WebinarManagement;