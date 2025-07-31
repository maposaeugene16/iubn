import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Crown, Building, Sparkles, LogOut } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Dashboard = () => {
  const { user, profile, signOut, loading } = useAuth();
  const { toast } = useToast();

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      toast({
        title: "Error",
        description: "Failed to sign out. Please try again.",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Signed Out",
        description: "You have been successfully signed out.",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>Please log in to access your dashboard.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'basic':
        return <User className="h-5 w-5" />;
      case 'premium':
        return <Crown className="h-5 w-5" />;
      case 'enterprise':
        return <Building className="h-5 w-5" />;
      default:
        return <User className="h-5 w-5" />;
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'basic':
        return 'bg-blue-100 text-blue-800';
      case 'premium':
        return 'bg-purple-100 text-purple-800';
      case 'enterprise':
        return 'bg-gold-100 text-gold-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTierFeatures = (tier: string) => {
    switch (tier) {
      case 'basic':
        return [
          'Access to basic courses',
          'Community forum access',
          'Monthly newsletter',
          'Basic business tools'
        ];
      case 'premium':
        return [
          'All basic features',
          'Advanced courses and workshops',
          'Priority support',
          'Networking events access',
          'Advanced analytics',
          'Mentorship program'
        ];
      case 'enterprise':
        return [
          'All premium features',
          'Custom solutions',
          'Dedicated account manager',
          'White-label options',
          'API access',
          'Advanced integrations'
        ];
      default:
        return ['Contact support for feature access'];
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20 py-8">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-4">
            <h1 className="text-3xl font-bold text-foreground">
              Welcome back, {profile?.first_name || user.email}!
            </h1>
            <Badge className={`flex items-center space-x-1 ${getTierColor(profile?.business_tier)}`}>
              {getTierIcon(profile?.business_tier)}
              <span>{profile?.business_tier?.toUpperCase() || 'BASIC'} TIER</span>
            </Badge>
          </div>
          <Button 
            variant="outline" 
            onClick={handleSignOut}
            className="flex items-center space-x-2 hover:bg-destructive hover:text-destructive-foreground transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>Profile Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Full Name</p>
                <p className="font-medium">
                  {profile?.first_name && profile?.last_name 
                    ? `${profile.first_name} ${profile.last_name}`
                    : 'Not provided'}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{user.email}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Business Tier</p>
                <Badge className={`${getTierColor(profile?.business_tier)} mt-1`}>
                  {profile?.business_tier?.toUpperCase() || 'BASIC'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Features Card */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Sparkles className="h-5 w-5" />
                <span>Your Tier Features</span>
              </CardTitle>
              <CardDescription>
                Features available with your {profile?.business_tier || 'basic'} tier subscription
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {getTierFeatures(profile?.business_tier).map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="h-2 w-2 bg-primary rounded-full"></div>
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h2 className="text-2xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card 
              className="hover:shadow-lg transition-shadow cursor-pointer hover:border-primary/50"
              onClick={() => {
                const coursesElement = document.getElementById('courses');
                if (coursesElement) {
                  coursesElement.scrollIntoView({ behavior: 'smooth' });
                } else {
                  window.location.hash = 'courses';
                  window.location.reload();
                }
              }}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Explore Courses</CardTitle>
                <CardDescription>Browse available courses for your tier</CardDescription>
              </CardHeader>
            </Card>
            <Card 
              className="hover:shadow-lg transition-shadow cursor-pointer hover:border-primary/50"
              onClick={() => {
                toast({
                  title: "Community Coming Soon",
                  description: "The community feature will be available soon. Join our newsletter for updates!",
                });
              }}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Community</CardTitle>
                <CardDescription>Connect with other entrepreneurs</CardDescription>
              </CardHeader>
            </Card>
            <Card 
              className="hover:shadow-lg transition-shadow cursor-pointer hover:border-primary/50"
              onClick={() => {
                const contactElement = document.getElementById('contact');
                if (contactElement) {
                  contactElement.scrollIntoView({ behavior: 'smooth' });
                } else {
                  window.location.hash = 'contact';
                  window.location.reload();
                }
              }}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Support</CardTitle>
                <CardDescription>Get help when you need it</CardDescription>
              </CardHeader>
            </Card>
            {profile?.business_tier !== 'basic' && (
              <Card 
                className="hover:shadow-lg transition-shadow cursor-pointer border-primary/50 hover:border-primary"
                onClick={() => {
                  toast({
                    title: "Premium Tools",
                    description: `Access to exclusive ${profile?.business_tier} tier tools and analytics coming soon!`,
                  });
                }}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center space-x-2">
                    <Crown className="h-4 w-4 text-primary" />
                    <span>Premium Tools</span>
                  </CardTitle>
                  <CardDescription>Access advanced features</CardDescription>
                </CardHeader>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;