import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { UserCheck, Star, DollarSign, Clock, MessageSquare, CheckCircle2, XCircle } from 'lucide-react';
import { useMentorshipRequestStatus } from '@/hooks/useMentorshipStatus';

interface MentorCardProps {
  mentor: {
    id: string;
    user_id: string;
    expertise: string[];
    experience_years: number;
    industry: string;
    bio: string;
    hourly_rate: number;
    availability: string;
  };
  onRequestClick: (mentor: any) => void;
}

const MentorCard = ({ mentor, onRequestClick }: MentorCardProps) => {
  const { status, loading } = useMentorshipRequestStatus(mentor.id);

  const getStatusBadge = () => {
    if (loading) return null;
    
    switch (status) {
      case 'approved':
        return (
          <Badge className="bg-green-500 hover:bg-green-600 ml-2">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Connected
          </Badge>
        );
      case 'pending':
        return (
          <Badge className="bg-yellow-500 hover:bg-yellow-600 ml-2">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="destructive" className="ml-2">
            <XCircle className="h-3 w-3 mr-1" />
            Declined
          </Badge>
        );
      default:
        return null;
    }
  };

  const getButtonContent = () => {
    if (loading) return 'Loading...';
    
    switch (status) {
      case 'approved':
        return 'Already Connected';
      case 'pending':
        return 'Request Pending';
      case 'rejected':
        return 'Request Declined';
      default:
        return (
          <>
            <MessageSquare className="h-4 w-4 mr-2" />
            Request Mentorship
          </>
        );
    }
  };

  const isButtonDisabled = loading || status !== null;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="h-5 w-5" />
            Expert Mentor
            <Badge className="ml-auto">Verified</Badge>
          </CardTitle>
          {getStatusBadge()}
        </div>
        <CardDescription>{mentor.industry}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-yellow-500" />
            <span className="text-sm">{mentor.experience_years} years experience</span>
          </div>
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-green-500" />
            <span className="text-sm">${mentor.hourly_rate}/hour</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-500" />
            <span className="text-sm">{mentor.availability}</span>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-3">{mentor.bio}</p>
          <div className="flex flex-wrap gap-1">
            {mentor.expertise.slice(0, 3).map((skill, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {skill}
              </Badge>
            ))}
          </div>
          <Button 
            className="w-full"
            onClick={() => onRequestClick(mentor)}
            disabled={isButtonDisabled}
          >
            {getButtonContent()}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default MentorCard;
