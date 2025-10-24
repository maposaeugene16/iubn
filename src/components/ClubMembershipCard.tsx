import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { useMembershipStatus } from '@/hooks/useMembershipStatus';

interface ClubMembershipCardProps {
  club: {
    id: string;
    name: string;
    description: string;
    industry: string;
    max_members: number;
  };
  onJoinClick: (clubId: string) => void;
}

const ClubMembershipCard = ({ club, onJoinClick }: ClubMembershipCardProps) => {
  const { status, loading } = useMembershipStatus(club.id);

  const getStatusBadge = () => {
    if (loading) return null;
    
    switch (status) {
      case 'approved':
        return (
          <Badge className="bg-green-500 hover:bg-green-600">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Member
          </Badge>
        );
      case 'pending':
        return (
          <Badge className="bg-yellow-500 hover:bg-yellow-600">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Rejected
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
        return 'Already a Member';
      case 'pending':
        return 'Request Pending';
      case 'rejected':
        return 'Request Rejected';
      default:
        return 'Join Club';
    }
  };

  const isButtonDisabled = loading || status !== null;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {club.name}
          </CardTitle>
          {getStatusBadge()}
        </div>
        <CardDescription>{club.industry}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">{club.description}</p>
        <div className="flex justify-between items-center">
          <Badge variant="outline">Max {club.max_members} members</Badge>
          <Button 
            onClick={() => onJoinClick(club.id)}
            disabled={isButtonDisabled}
          >
            {getButtonContent()}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ClubMembershipCard;
