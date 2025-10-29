import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Users, Video, TrendingUp, UserCheck, MessageSquare, Eye, PlayCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { SystemSettingsManagement } from './SystemSettingsManagement';
import { ContactMessagesManagement } from './ContactMessagesManagement';

interface DashboardStats {
  totalCourses: number;
  totalLessons: number;
  totalUsers: number;
  totalEnrollments: number;
  pendingClubRequests: number;
  pendingMentorshipRequests: number;
  pendingMentorApplications: number;
  totalVisitors: number;
  recordedWebinars: number;
}

interface ClubRequest {
  id: string;
  club_id: string;
  user_id: string;
  status: string;
  joined_at: string;
  club_name: string;
  user_name: string;
}

interface MentorshipRequest {
  id: string;
  mentee_id: string;
  mentor_id: string;
  status: string;
  message: string;
  created_at: string;
  mentee_name: string;
  mentor_name: string;
}

interface MentorApplication {
  id: string;
  user_id: string;
  expertise: string[];
  experience_years: number;
  industry: string;
  bio: string;
  hourly_rate: number;
  availability: string;
  is_verified: boolean;
  created_at: string;
  user_name: string;
}

interface RecordedWebinar {
  id: string;
  title: string;
  description: string;
  recording_url: string;
  recorded_at: string;
  is_published: boolean;
}

const AdminDashboard = () => {
  const { toast } = useToast();
  const [stats, setStats] = useState<DashboardStats>({
    totalCourses: 0,
    totalLessons: 0,
    totalUsers: 0,
    totalEnrollments: 0,
    pendingClubRequests: 0,
    pendingMentorshipRequests: 0,
    pendingMentorApplications: 0,
    totalVisitors: 0,
    recordedWebinars: 0
  });
  const [loading, setLoading] = useState(true);
  const [clubRequests, setClubRequests] = useState<ClubRequest[]>([]);
  const [mentorshipRequests, setMentorshipRequests] = useState<MentorshipRequest[]>([]);
  const [mentorApplications, setMentorApplications] = useState<MentorApplication[]>([]);
  const [recordedWebinars, setRecordedWebinars] = useState<RecordedWebinar[]>([]);

  const fetchData = async () => {
    try {
      const [
        coursesData, 
        lessonsData, 
        usersData, 
        enrollmentsData,
        clubRequestsData,
        mentorshipRequestsData,
        mentorApplicationsData,
        visitorsData,
        recordedWebinarsData
      ] = await Promise.all([
        supabase.from('courses').select('id', { count: 'exact' }),
        supabase.from('lessons').select('id', { count: 'exact' }),
        supabase.from('profiles').select('id', { count: 'exact' }),
        supabase.from('course_enrollments').select('id', { count: 'exact' }),
        supabase.from('club_memberships').select('id', { count: 'exact' }).eq('status', 'pending'),
        supabase.from('mentorship_requests').select('id', { count: 'exact' }).eq('status', 'pending'),
        supabase.from('mentors').select('id', { count: 'exact' }).eq('is_verified', false),
        supabase.from('page_visitors').select('id', { count: 'exact' }),
        supabase.from('recorded_webinars').select('id', { count: 'exact' })
      ]);

        // Fetch detailed requests - simplified queries to avoid relation issues
        const [clubRequestsDetails, mentorshipRequestsDetails, mentorApplicationsDetails, recordedWebinarsDetails] = await Promise.all([
          supabase.from('club_memberships')
            .select('*')
            .eq('status', 'pending')
            .order('created_at', { ascending: false }),
          supabase.from('mentorship_requests')
            .select('*')
            .eq('status', 'pending')
            .order('created_at', { ascending: false }),
          supabase.from('mentors')
            .select('*')
            .eq('is_verified', false)
            .order('created_at', { ascending: false }),
          supabase.from('recorded_webinars')
            .select('*')
            .order('recorded_at', { ascending: false })
            .limit(10)
        ]);

        // Log errors if any
        if (clubRequestsDetails.error) {
          console.error('Error fetching club requests:', clubRequestsDetails.error);
        }
        if (mentorshipRequestsDetails.error) {
          console.error('Error fetching mentorship requests:', mentorshipRequestsDetails.error);
        }
        if (mentorApplicationsDetails.error) {
          console.error('Error fetching mentor applications:', mentorApplicationsDetails.error);
        }

        setStats({
          totalCourses: coursesData.count || 0,
          totalLessons: lessonsData.count || 0,
          totalUsers: usersData.count || 0,
          totalEnrollments: enrollmentsData.count || 0,
          pendingClubRequests: clubRequestsData.count || 0,
          pendingMentorshipRequests: mentorshipRequestsData.count || 0,
          pendingMentorApplications: mentorApplicationsData.count || 0,
          totalVisitors: visitorsData.count || 0,
          recordedWebinars: recordedWebinarsData.count || 0
        });

        if (clubRequestsDetails.data) {
          // Get club and user details separately
          const clubIds = [...new Set(clubRequestsDetails.data.map(req => req.club_id))];
          const userIds = [...new Set(clubRequestsDetails.data.map(req => req.user_id))];
          
          const [clubDetails, userDetails] = await Promise.all([
            supabase.from('business_clubs').select('id, name').in('id', clubIds),
            supabase.from('profiles').select('user_id, first_name, last_name').in('user_id', userIds)
          ]);

          setClubRequests(clubRequestsDetails.data.map(req => {
            const club = clubDetails.data?.find(c => c.id === req.club_id);
            const user = userDetails.data?.find(u => u.user_id === req.user_id);
            
            return {
              id: req.id,
              club_id: req.club_id,
              user_id: req.user_id,
              status: req.status,
              joined_at: req.joined_at,
              club_name: club?.name || 'Unknown Club',
              user_name: `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'Unknown User'
            };
          }));
        }

        if (mentorshipRequestsDetails.data) {
          // Get user details for mentees
          const menteeIds = [...new Set(mentorshipRequestsDetails.data.map(req => req.mentee_id))];
          const mentorIds = [...new Set(mentorshipRequestsDetails.data.map(req => req.mentor_id))];
          
          const [menteeDetails, mentorDetails] = await Promise.all([
            supabase.from('profiles').select('user_id, first_name, last_name').in('user_id', menteeIds),
            supabase.from('mentors').select('id, user_id').in('id', mentorIds)
          ]);

          // Get mentor user profiles
          const mentorUserIds = mentorDetails.data?.map(m => m.user_id) || [];
          const mentorUserDetails = await supabase
            .from('profiles')
            .select('user_id, first_name, last_name')
            .in('user_id', mentorUserIds);

          setMentorshipRequests(mentorshipRequestsDetails.data.map(req => {
            const mentee = menteeDetails.data?.find(u => u.user_id === req.mentee_id);
            const mentor = mentorDetails.data?.find(m => m.id === req.mentor_id);
            const mentorUser = mentorUserDetails.data?.find(u => u.user_id === mentor?.user_id);
            
            return {
              id: req.id,
              mentee_id: req.mentee_id,
              mentor_id: req.mentor_id,
              status: req.status,
              message: req.message,
              created_at: req.created_at,
              mentee_name: `${mentee?.first_name || ''} ${mentee?.last_name || ''}`.trim() || 'Unknown User',
              mentor_name: `${mentorUser?.first_name || ''} ${mentorUser?.last_name || ''}`.trim() || 'Unknown Mentor'
            };
          }));
        }

        if (mentorApplicationsDetails.data) {
          // Get user details for mentor applicants
          const applicantIds = [...new Set(mentorApplicationsDetails.data.map(app => app.user_id))];
          const userDetails = await supabase
            .from('profiles')
            .select('user_id, first_name, last_name')
            .in('user_id', applicantIds);

          setMentorApplications(mentorApplicationsDetails.data.map(app => {
            const user = userDetails.data?.find(u => u.user_id === app.user_id);
            
            return {
              id: app.id,
              user_id: app.user_id,
              expertise: app.expertise,
              experience_years: app.experience_years,
              industry: app.industry,
              bio: app.bio,
              hourly_rate: app.hourly_rate,
              availability: app.availability,
              is_verified: app.is_verified,
              created_at: app.created_at,
              user_name: `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'Unknown User'
            };
          }));
        }

        if (recordedWebinarsDetails.data) {
          setRecordedWebinars(recordedWebinarsDetails.data);
        }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Subscribe to real-time updates for all membership/request tables
    const channel = supabase
      .channel('admin-dashboard-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'club_memberships'
        },
        () => {
          console.log('Club membership changed, refreshing...');
          fetchData();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'mentorship_requests'
        },
        () => {
          console.log('Mentorship request changed, refreshing...');
          fetchData();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'mentors'
        },
        () => {
          console.log('Mentor application changed, refreshing...');
          fetchData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleClubRequestAction = async (requestId: string, action: 'approved' | 'rejected') => {
    try {
      const updateData: any = { 
        status: action
      };
      
      // If approved, set joined_at timestamp
      if (action === 'approved') {
        updateData.joined_at = new Date().toISOString();
      }

      const { data, error } = await supabase
        .from('club_memberships')
        .update(updateData)
        .eq('id', requestId)
        .select();

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      console.log('Club membership updated:', data);

      toast({
        title: "Success",
        description: action === 'approved' 
          ? "Club request approved - user is now a member!" 
          : "Club request rejected"
      });

      // Refresh data to ensure UI is up to date
      await fetchData();
    } catch (error) {
      console.error('Error updating club request:', error);
      toast({
        title: "Error",
        description: "Failed to update club request",
        variant: "destructive"
      });
    }
  };

  const handleMentorshipRequestAction = async (requestId: string, action: 'approved' | 'rejected') => {
    try {
      const { data, error } = await supabase
        .from('mentorship_requests')
        .update({ status: action })
        .eq('id', requestId)
        .select();

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      console.log('Mentorship request updated:', data);

      toast({
        title: "Success",
        description: `Mentorship request ${action} successfully`
      });

      // Refresh data to ensure UI is up to date
      await fetchData();
    } catch (error) {
      console.error('Error updating mentorship request:', error);
      toast({
        title: "Error",
        description: "Failed to update mentorship request",
        variant: "destructive"
      });
    }
  };

  const handleMentorApplicationAction = async (applicationId: string, action: 'approved' | 'rejected') => {
    try {
      if (action === 'approved') {
        // Approve mentor application by setting is_verified to true
        const { data, error } = await supabase
          .from('mentors')
          .update({ is_verified: true })
          .eq('id', applicationId)
          .select();

        if (error) {
          console.error('Supabase error:', error);
          throw error;
        }

        console.log('Mentor application approved:', data);
      } else {
        // Reject mentor application by deleting the record
        const { error } = await supabase
          .from('mentors')
          .delete()
          .eq('id', applicationId);

        if (error) {
          console.error('Supabase error:', error);
          throw error;
        }
      }

      toast({
        title: "Success",
        description: action === 'approved' 
          ? "Mentor application approved - user is now a verified mentor!" 
          : "Mentor application rejected"
      });

      // Refresh data to ensure UI is up to date
      await fetchData();
    } catch (error) {
      console.error('Error updating mentor application:', error);
      toast({
        title: "Error",
        description: "Failed to update mentor application",
        variant: "destructive"
      });
    }
  };

  const handleToggleWebinarPublish = async (webinarId: string, isPublished: boolean) => {
    try {
      const { error } = await supabase
        .from('recorded_webinars')
        .update({ is_published: !isPublished })
        .eq('id', webinarId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Webinar ${!isPublished ? 'published' : 'unpublished'} successfully`
      });

      // Refresh data
      setRecordedWebinars(prev => 
        prev.map(webinar => 
          webinar.id === webinarId 
            ? { ...webinar, is_published: !isPublished }
            : webinar
        )
      );
    } catch (error) {
      console.error('Error updating webinar:', error);
      toast({
        title: "Error",
        description: "Failed to update webinar",
        variant: "destructive"
      });
    }
  };

  const statCards = [
    {
      title: 'Total Courses',
      value: stats.totalCourses,
      icon: BookOpen,
      description: 'Active courses'
    },
    {
      title: 'Total Lessons',
      value: stats.totalLessons,
      icon: Video,
      description: 'Published lessons'
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      description: 'Registered users'
    },
    {
      title: 'Total Enrollments',
      value: stats.totalEnrollments,
      icon: TrendingUp,
      description: 'Course enrollments'
    },
    {
      title: 'Pending Club Requests',
      value: stats.pendingClubRequests,
      icon: UserCheck,
      description: 'Awaiting approval'
    },
    {
      title: 'Mentorship Requests',
      value: stats.pendingMentorshipRequests,
      icon: MessageSquare,
      description: 'Pending review'
    },
    {
      title: 'Mentor Applications',
      value: stats.pendingMentorApplications,
      icon: UserCheck,
      description: 'Awaiting verification'
    },
    {
      title: 'Page Visitors',
      value: stats.totalVisitors,
      icon: Eye,
      description: 'Total visits tracked'
    },
    {
      title: 'Recorded Webinars',
      value: stats.recordedWebinars,
      icon: PlayCircle,
      description: 'Available recordings'
    }
  ];

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(8)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 bg-muted animate-pulse rounded w-24"></div>
              <div className="h-4 w-4 bg-muted animate-pulse rounded"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted animate-pulse rounded w-16 mb-2"></div>
              <div className="h-3 bg-muted animate-pulse rounded w-20"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, index) => (
          <Card key={index} className="shadow-elegant">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Club Membership Requests */}
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>Pending Club Requests</CardTitle>
            <CardDescription>Club membership requests awaiting approval</CardDescription>
          </CardHeader>
          <CardContent>
            {clubRequests.length > 0 ? (
              <div className="space-y-4">
                {clubRequests.slice(0, 5).map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{request.user_name}</p>
                      <p className="text-sm text-muted-foreground">wants to join {request.club_name}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        onClick={() => handleClubRequestAction(request.id, 'approved')}
                      >
                        Approve
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleClubRequestAction(request.id, 'rejected')}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">
                No pending club requests
              </p>
            )}
          </CardContent>
        </Card>

        {/* Mentor Applications */}
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>Mentor Applications</CardTitle>
            <CardDescription>New mentor applications awaiting verification</CardDescription>
          </CardHeader>
          <CardContent>
            {mentorApplications.length > 0 ? (
              <div className="space-y-4">
                {mentorApplications.slice(0, 5).map((application) => (
                  <div key={application.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{application.user_name}</p>
                      <p className="text-sm text-muted-foreground">{application.industry} • {application.experience_years} years</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {application.expertise.slice(0, 3).map((skill, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">${application.hourly_rate}/hr • {application.availability}</p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button 
                        size="sm"
                        onClick={() => handleMentorApplicationAction(application.id, 'approved')}
                      >
                        Approve
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleMentorApplicationAction(application.id, 'rejected')}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">
                No pending mentor applications
              </p>
            )}
          </CardContent>
        </Card>

        {/* Mentorship Requests */}
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>Mentorship Requests</CardTitle>
            <CardDescription>Mentorship requests awaiting approval</CardDescription>
          </CardHeader>
          <CardContent>
            {mentorshipRequests.length > 0 ? (
              <div className="space-y-4">
                {mentorshipRequests.slice(0, 5).map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{request.mentee_name}</p>
                      <p className="text-sm text-muted-foreground line-clamp-2">{request.message}</p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button 
                        size="sm"
                        onClick={() => handleMentorshipRequestAction(request.id, 'approved')}
                      >
                        Approve
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleMentorshipRequestAction(request.id, 'rejected')}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">
                No pending mentorship requests
              </p>
            )}
          </CardContent>
        </Card>

        {/* Recorded Webinars */}
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>Recorded Webinars</CardTitle>
            <CardDescription>Manage webinar recordings</CardDescription>
          </CardHeader>
          <CardContent>
            {recordedWebinars.length > 0 ? (
              <div className="space-y-4">
                {recordedWebinars.slice(0, 5).map((webinar) => (
                  <div key={webinar.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{webinar.title}</p>
                      <p className="text-sm text-muted-foreground">{webinar.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant={webinar.is_published ? "default" : "secondary"}>
                          {webinar.is_published ? "Published" : "Draft"}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button 
                        size="sm"
                        variant="outline"
                        onClick={() => window.open(webinar.recording_url, '_blank')}
                      >
                        View
                      </Button>
                      <Button 
                        size="sm"
                        onClick={() => handleToggleWebinarPublish(webinar.id, webinar.is_published)}
                      >
                        {webinar.is_published ? "Unpublish" : "Publish"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">
                No recorded webinars available
              </p>
            )}
          </CardContent>
        </Card>

        {/* System Status */}
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>System Status</CardTitle>
            <CardDescription>Current system health</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Database</span>
                <span className="text-sm text-green-600 font-medium">Online</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Authentication</span>
                <span className="text-sm text-green-600 font-medium">Active</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Storage</span>
                <span className="text-sm text-green-600 font-medium">Available</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Visitor Tracking</span>
                <span className="text-sm text-green-600 font-medium">Active</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contact Messages Management */}
      <ContactMessagesManagement />
    </div>
  );
};

export default AdminDashboard;