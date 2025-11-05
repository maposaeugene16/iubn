import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CheckCircle2, XCircle, MessageSquare, Clock, User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useMentorStatus } from '@/hooks/useMentorshipStatus';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface MentorshipRequest {
  id: string;
  mentee_id: string;
  mentor_id: string;
  message: string;
  status: string;
  created_at: string;
  mentee?: {
    first_name: string;
    last_name: string;
  };
}

const MentorDashboard = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { mentorStatus, loading: mentorLoading } = useMentorStatus();
  const [requests, setRequests] = useState<MentorshipRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<MentorshipRequest | null>(null);
  const [messageDialogOpen, setMessageDialogOpen] = useState(false);

  useEffect(() => {
    if (mentorStatus.isVerified && mentorStatus.mentorId) {
      fetchRequests();

      // Subscribe to real-time changes
      const channel = supabase
        .channel(`mentor-requests-${mentorStatus.mentorId}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'mentorship_requests',
            filter: `mentor_id=eq.${mentorStatus.mentorId}`
          },
          () => {
            fetchRequests();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } else {
      setLoading(false);
    }
  }, [mentorStatus.isVerified, mentorStatus.mentorId]);

  const fetchRequests = async () => {
    if (!mentorStatus.mentorId) return;

    try {
      const { data, error } = await supabase
        .from('mentorship_requests')
        .select('id, mentee_id, mentor_id, message, status, created_at')
        .eq('mentor_id', mentorStatus.mentorId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        // Fetch profiles for mentees
        const menteeIds = data.map(r => r.mentee_id);
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('user_id, first_name, last_name')
          .in('user_id', menteeIds);

        const requestsWithProfiles = data.map(request => ({
          ...request,
          mentee: profilesData?.find(p => p.user_id === request.mentee_id)
        }));

        setRequests(requestsWithProfiles);
      } else {
        setRequests([]);
      }
    } catch (error) {
      console.error('Error fetching mentorship requests:', error);
      toast({
        title: "Error",
        description: "Failed to load mentorship requests",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRequestAction = async (requestId: string, action: 'approved' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('mentorship_requests')
        .update({ status: action })
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: "Success",
        description: action === 'approved' 
          ? "Mentorship request approved!" 
          : "Mentorship request declined"
      });

      fetchRequests();
    } catch (error) {
      console.error('Error updating mentorship request:', error);
      toast({
        title: "Error",
        description: "Failed to update request",
        variant: "destructive"
      });
    }
  };

  const viewMessage = (request: MentorshipRequest) => {
    setSelectedRequest(request);
    setMessageDialogOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-500 hover:bg-green-600">Approved</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">Pending</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Declined</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (mentorLoading || loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!mentorStatus.isVerified) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Mentor Dashboard</CardTitle>
          <CardDescription>
            {mentorStatus.isApplied 
              ? "Your mentor application is pending review" 
              : "You need to be a verified mentor to access this dashboard"}
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const approvedRequests = requests.filter(r => r.status === 'approved');
  const declinedRequests = requests.filter(r => r.status === 'rejected');

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingRequests.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Connections</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{approvedRequests.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Declined</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{declinedRequests.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Mentorship Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle>Mentorship Requests</CardTitle>
          <CardDescription>Manage incoming mentorship requests from club members</CardDescription>
        </CardHeader>
        <CardContent>
          {requests.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              No mentorship requests yet
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mentee</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {request.mentee?.first_name} {request.mentee?.last_name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => viewMessage(request)}
                        className="gap-1"
                      >
                        <MessageSquare className="h-3 w-3" />
                        View Message
                      </Button>
                    </TableCell>
                    <TableCell>{getStatusBadge(request.status)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(request.created_at)}
                    </TableCell>
                    <TableCell>
                      {request.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleRequestAction(request.id, 'approved')}
                            className="gap-1"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleRequestAction(request.id, 'rejected')}
                            className="gap-1"
                          >
                            <XCircle className="h-3 w-3" />
                            Decline
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Message Dialog */}
      <Dialog open={messageDialogOpen} onOpenChange={setMessageDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mentorship Request Message</DialogTitle>
            <DialogDescription>
              From {selectedRequest?.mentee?.first_name} {selectedRequest?.mentee?.last_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm whitespace-pre-wrap">{selectedRequest?.message}</p>
            </div>
            <div className="text-xs text-muted-foreground">
              Received: {selectedRequest && formatDate(selectedRequest.created_at)}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MentorDashboard;
