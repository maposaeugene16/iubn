import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, UserCheck, MessageSquare, Building2, Plus, Edit, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface BusinessClub {
  id: string;
  name: string;
  description: string;
  industry: string;
  max_members: number;
  is_active: boolean;
  created_at: string;
}

interface Mentor {
  id: string;
  user_id: string;
  expertise: string[];
  experience_years: number;
  industry: string;
  bio: string;
  is_verified: boolean;
  hourly_rate: number;
  availability: string;
}

interface MentorshipRequest {
  id: string;
  mentee_id: string;
  mentor_id: string;
  status: string;
  message: string;
  created_at: string;
}

const MentorshipManagement = () => {
  const { toast } = useToast();
  const [clubs, setClubs] = useState<BusinessClub[]>([]);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [requests, setRequests] = useState<MentorshipRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClub, setEditingClub] = useState<BusinessClub | null>(null);

  const [clubForm, setClubForm] = useState({
    name: '',
    description: '',
    industry: '',
    max_members: 50
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [clubsRes, mentorsRes, requestsRes] = await Promise.all([
        supabase.from('business_clubs').select('*').order('created_at', { ascending: false }),
        supabase.from('mentors').select('*').order('created_at', { ascending: false }),
        supabase.from('mentorship_requests').select('*').order('created_at', { ascending: false })
      ]);

      if (clubsRes.data) setClubs(clubsRes.data);
      if (mentorsRes.data) setMentors(mentorsRes.data);
      if (requestsRes.data) setRequests(requestsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch mentorship data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveClub = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const clubData = {
        ...clubForm,
        created_by: user.id,
        updated_at: new Date().toISOString()
      };

      if (editingClub) {
        const { error } = await supabase
          .from('business_clubs')
          .update(clubData)
          .eq('id', editingClub.id);
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Business club updated successfully"
        });
      } else {
        const { error } = await supabase
          .from('business_clubs')
          .insert([clubData]);
        
        if (error) throw error;
        toast({
          title: "Success",
          description: "Business club created successfully"
        });
      }

      setIsDialogOpen(false);
      setEditingClub(null);
      setClubForm({ name: '', description: '', industry: '', max_members: 50 });
      fetchData();
    } catch (error) {
      console.error('Error saving club:', error);
      toast({
        title: "Error",
        description: "Failed to save business club",
        variant: "destructive"
      });
    }
  };

  const handleVerifyMentor = async (mentorId: string, verified: boolean) => {
    try {
      const { error } = await supabase
        .from('mentors')
        .update({ is_verified: verified })
        .eq('id', mentorId);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: `Mentor ${verified ? 'verified' : 'unverified'} successfully`
      });
      fetchData();
    } catch (error) {
      console.error('Error updating mentor verification:', error);
      toast({
        title: "Error",
        description: "Failed to update mentor verification",
        variant: "destructive"
      });
    }
  };

  const handleRequestStatus = async (requestId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('mentorship_requests')
        .update({ status })
        .eq('id', requestId);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: `Request ${status} successfully`
      });
      fetchData();
    } catch (error) {
      console.error('Error updating request status:', error);
      toast({
        title: "Error",
        description: "Failed to update request status",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Mentorship & Club Management</h2>
          <p className="text-muted-foreground">Manage business clubs, mentors, and mentorship requests</p>
        </div>
      </div>

      <Tabs defaultValue="clubs" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="clubs">Business Clubs</TabsTrigger>
          <TabsTrigger value="mentors">Mentors</TabsTrigger>
          <TabsTrigger value="requests">Requests</TabsTrigger>
        </TabsList>

        <TabsContent value="clubs">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    Business Clubs ({clubs.length})
                  </CardTitle>
                  <CardDescription>Manage exclusive business clubs for networking</CardDescription>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={() => setEditingClub(null)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Club
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{editingClub ? 'Edit' : 'Create'} Business Club</DialogTitle>
                      <DialogDescription>
                        {editingClub ? 'Update' : 'Create a new'} business club for industry networking
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4">
                      <div>
                        <Label htmlFor="name">Club Name</Label>
                        <Input
                          id="name"
                          value={clubForm.name}
                          onChange={(e) => setClubForm({...clubForm, name: e.target.value})}
                          placeholder="Enter club name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="industry">Industry</Label>
                        <Input
                          id="industry"
                          value={clubForm.industry}
                          onChange={(e) => setClubForm({...clubForm, industry: e.target.value})}
                          placeholder="e.g., Technology, Finance, Healthcare"
                        />
                      </div>
                      <div>
                        <Label htmlFor="max_members">Maximum Members</Label>
                        <Input
                          id="max_members"
                          type="number"
                          value={clubForm.max_members}
                          onChange={(e) => setClubForm({...clubForm, max_members: parseInt(e.target.value)})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          value={clubForm.description}
                          onChange={(e) => setClubForm({...clubForm, description: e.target.value})}
                          placeholder="Describe the club's purpose and goals"
                        />
                      </div>
                      <Button onClick={handleSaveClub}>
                        {editingClub ? 'Update' : 'Create'} Club
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Industry</TableHead>
                    <TableHead>Max Members</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {clubs.map((club) => (
                    <TableRow key={club.id}>
                      <TableCell className="font-medium">{club.name}</TableCell>
                      <TableCell>{club.industry}</TableCell>
                      <TableCell>{club.max_members}</TableCell>
                      <TableCell>
                        <Badge variant={club.is_active ? "default" : "secondary"}>
                          {club.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingClub(club);
                            setClubForm({
                              name: club.name,
                              description: club.description || '',
                              industry: club.industry || '',
                              max_members: club.max_members
                            });
                            setIsDialogOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mentors">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="h-5 w-5" />
                Mentors ({mentors.length})
              </CardTitle>
              <CardDescription>Review and verify mentor applications</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Industry</TableHead>
                    <TableHead>Experience</TableHead>
                    <TableHead>Rate/Hour</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mentors.map((mentor) => (
                    <TableRow key={mentor.id}>
                      <TableCell>{mentor.industry}</TableCell>
                      <TableCell>{mentor.experience_years} years</TableCell>
                      <TableCell>${mentor.hourly_rate}</TableCell>
                      <TableCell>
                        <Badge variant={mentor.is_verified ? "default" : "secondary"}>
                          {mentor.is_verified ? "Verified" : "Pending"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant={mentor.is_verified ? "outline" : "default"}
                          size="sm"
                          onClick={() => handleVerifyMentor(mentor.id, !mentor.is_verified)}
                        >
                          {mentor.is_verified ? "Unverify" : "Verify"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Mentorship Requests ({requests.length})
              </CardTitle>
              <CardDescription>Manage mentorship matching requests</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mentee ID</TableHead>
                    <TableHead>Mentor ID</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>{request.mentee_id.slice(0, 8)}...</TableCell>
                      <TableCell>{request.mentor_id.slice(0, 8)}...</TableCell>
                      <TableCell>
                        <Badge variant={
                          request.status === 'approved' ? "default" :
                          request.status === 'rejected' ? "destructive" : "secondary"
                        }>
                          {request.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(request.created_at).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRequestStatus(request.id, 'approved')}
                            disabled={request.status === 'approved'}
                          >
                            Approve
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRequestStatus(request.id, 'rejected')}
                            disabled={request.status === 'rejected'}
                          >
                            Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MentorshipManagement;