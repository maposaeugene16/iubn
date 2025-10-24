import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { UserCheck, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useMentorStatus } from '@/hooks/useMentorshipStatus';
import ClubChat from './ClubChat';
import ClubMembershipCard from './ClubMembershipCard';
import MentorCard from './MentorCard';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface BusinessClub {
  id: string;
  name: string;
  description: string;
  industry: string;
  max_members: number;
  is_active: boolean;
}

interface ClubMembership {
  id: string;
  club_id: string;
  status: string;
  business_clubs: BusinessClub;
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

const MentorshipPlatform = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { mentorStatus } = useMentorStatus();
  const [clubs, setClubs] = useState<BusinessClub[]>([]);
  const [myClubs, setMyClubs] = useState<ClubMembership[]>([]);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMentorDialogOpen, setIsMentorDialogOpen] = useState(false);
  const [isRequestDialogOpen, setIsRequestDialogOpen] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);

  const [mentorForm, setMentorForm] = useState({
    expertise: '',
    experience_years: 0,
    industry: '',
    bio: '',
    hourly_rate: 0,
    availability: ''
  });

  const [requestForm, setRequestForm] = useState({
    message: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    if (!user) return;

    try {
      const [clubsRes, myClubsRes, mentorsRes] = await Promise.all([
        supabase.from('business_clubs').select('*').eq('is_active', true),
        supabase
          .from('club_memberships')
          .select('id, club_id, status, business_clubs(*)')
          .eq('user_id', user.id)
          .eq('status', 'approved'),
        supabase.from('mentors').select('*').eq('is_verified', true)
      ]);

      if (clubsRes.data) setClubs(clubsRes.data);
      if (myClubsRes.data) setMyClubs(myClubsRes.data as ClubMembership[]);
      if (mentorsRes.data) setMentors(mentorsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch platform data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleJoinClub = async (clubId: string) => {
    if (!user) return;

    try {
      // Check for existing pending request
      const { data: existingRequest } = await supabase
        .from('club_memberships')
        .select('id, status')
        .eq('club_id', clubId)
        .eq('user_id', user.id)
        .eq('status', 'pending')
        .maybeSingle();

      if (existingRequest) {
        toast({
          title: "Already Requested",
          description: "You already have a pending request for this club",
          variant: "destructive"
        });
        return;
      }

      const { error } = await supabase
        .from('club_memberships')
        .insert([{
          club_id: clubId,
          user_id: user.id,
          status: 'pending'
        }]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Club membership request sent successfully"
      });
    } catch (error) {
      console.error('Error joining club:', error);
      toast({
        title: "Error",
        description: "Failed to join club. You may already have a pending request.",
        variant: "destructive"
      });
    }
  };

  const handleBecomeMentor = async () => {
    if (!user) return;

    if (mentorStatus.isApplied) {
      toast({
        title: "Already Applied",
        description: mentorStatus.isVerified 
          ? "You are already a verified mentor" 
          : "Your mentor application is pending review",
        variant: "destructive"
      });
      return;
    }

    try {
      const mentorData = {
        user_id: user.id,
        expertise: mentorForm.expertise.split(',').map(s => s.trim()),
        experience_years: mentorForm.experience_years,
        industry: mentorForm.industry,
        bio: mentorForm.bio,
        hourly_rate: mentorForm.hourly_rate,
        availability: mentorForm.availability,
        is_verified: false
      };

      const { error } = await supabase
        .from('mentors')
        .insert([mentorData]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Mentor application submitted for review"
      });

      setIsMentorDialogOpen(false);
      setMentorForm({
        expertise: '',
        experience_years: 0,
        industry: '',
        bio: '',
        hourly_rate: 0,
        availability: ''
      });
    } catch (error) {
      console.error('Error applying as mentor:', error);
      toast({
        title: "Error",
        description: "You have already applied to become a mentor",
        variant: "destructive"
      });
    }
  };

  const handleRequestMentorship = async () => {
    if (!user || !selectedMentor) return;

    try {
      const { error } = await supabase
        .from('mentorship_requests')
        .insert([{
          mentee_id: user.id,
          mentor_id: selectedMentor.id,
          message: requestForm.message,
          status: 'pending'
        }]);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Mentorship request sent successfully"
      });

      setIsRequestDialogOpen(false);
      setSelectedMentor(null);
      setRequestForm({ message: '' });
    } catch (error) {
      console.error('Error requesting mentorship:', error);
      toast({
        title: "Error",
        description: "Failed to send mentorship request. You may already have a pending request.",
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
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-4">Mentorship & Business Clubs</h2>
        <p className="text-muted-foreground mb-6">
          Join exclusive business clubs and get paired with experienced mentors
        </p>
      </div>

      <Tabs defaultValue="my-clubs" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="my-clubs">My Clubs</TabsTrigger>
          <TabsTrigger value="clubs">Join Clubs</TabsTrigger>
          <TabsTrigger value="mentors">Find Mentors</TabsTrigger>
        </TabsList>

        <TabsContent value="my-clubs">
          {myClubs.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center text-muted-foreground">
                  You haven't joined any clubs yet. Browse available clubs and send join requests!
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {myClubs.map((membership) => (
                <ClubChat
                  key={membership.id}
                  clubId={membership.club_id}
                  clubName={membership.business_clubs.name}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="clubs">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clubs.map((club) => (
              <ClubMembershipCard
                key={club.id}
                club={club}
                onJoinClick={handleJoinClub}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="mentors">
          <div className="mb-6 space-y-4">
            {mentorStatus.isApplied && !mentorStatus.isVerified && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Your mentor application is pending admin review. You'll be notified once it's approved.
                </AlertDescription>
              </Alert>
            )}
            {mentorStatus.isVerified && (
              <Alert className="border-green-500 bg-green-50">
                <AlertCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-900">
                  You are a verified mentor! Users can now request mentorship from you.
                </AlertDescription>
              </Alert>
            )}
            <Dialog open={isMentorDialogOpen} onOpenChange={setIsMentorDialogOpen}>
              <DialogTrigger asChild>
                <Button disabled={mentorStatus.isApplied}>
                  <UserCheck className="h-4 w-4 mr-2" />
                  {mentorStatus.isApplied ? 'Already Applied' : 'Become a Mentor'}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Apply to Become a Mentor</DialogTitle>
                  <DialogDescription>
                    Share your expertise and help others grow their businesses
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="expertise">Expertise Areas (comma-separated)</Label>
                      <Input
                        id="expertise"
                        value={mentorForm.expertise}
                        onChange={(e) => setMentorForm({...mentorForm, expertise: e.target.value})}
                        placeholder="e.g., Marketing, Finance, Strategy"
                      />
                    </div>
                    <div>
                      <Label htmlFor="experience_years">Years of Experience</Label>
                      <Input
                        id="experience_years"
                        type="number"
                        value={mentorForm.experience_years}
                        onChange={(e) => setMentorForm({...mentorForm, experience_years: parseInt(e.target.value)})}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="industry">Industry</Label>
                      <Input
                        id="industry"
                        value={mentorForm.industry}
                        onChange={(e) => setMentorForm({...mentorForm, industry: e.target.value})}
                        placeholder="e.g., Technology, Healthcare"
                      />
                    </div>
                    <div>
                      <Label htmlFor="hourly_rate">Hourly Rate ($)</Label>
                      <Input
                        id="hourly_rate"
                        type="number"
                        value={mentorForm.hourly_rate}
                        onChange={(e) => setMentorForm({...mentorForm, hourly_rate: parseFloat(e.target.value)})}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="availability">Availability</Label>
                    <Input
                      id="availability"
                      value={mentorForm.availability}
                      onChange={(e) => setMentorForm({...mentorForm, availability: e.target.value})}
                      placeholder="e.g., Weekdays 9AM-5PM EST"
                    />
                  </div>
                  <div>
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      value={mentorForm.bio}
                      onChange={(e) => setMentorForm({...mentorForm, bio: e.target.value})}
                      placeholder="Tell us about your background and expertise"
                    />
                  </div>
                  <Button onClick={handleBecomeMentor}>
                    Submit Application
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mentors.map((mentor) => (
              <MentorCard
                key={mentor.id}
                mentor={mentor}
                onRequestClick={(mentor) => {
                  setSelectedMentor(mentor);
                  setIsRequestDialogOpen(true);
                }}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={isRequestDialogOpen} onOpenChange={setIsRequestDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Mentorship</DialogTitle>
            <DialogDescription>
              Send a message to this mentor explaining your goals and what you'd like to learn
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                value={requestForm.message}
                onChange={(e) => setRequestForm({ message: e.target.value })}
                placeholder="Tell the mentor about your business goals and what you hope to achieve..."
                rows={4}
              />
            </div>
            <Button onClick={handleRequestMentorship}>
              Send Request
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MentorshipPlatform;