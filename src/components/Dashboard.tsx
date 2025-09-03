import { useAuth } from "@/hooks/useAuth";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Crown, Building, Sparkles, LogOut, BookOpen, GraduationCap, Clock, Star, Shield, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import Courses from "@/components/Courses";
import Services from "@/components/Services";
import Contact from "@/components/Contact";
import AdminPanel from "@/components/AdminPanel";
import WebinarList from "@/components/WebinarList";
import MentorshipPlatform from "@/components/MentorshipPlatform";
import SourcingPlatform from "@/components/SourcingPlatform";
import MarketplacePlatform from "@/components/MarketplacePlatform";
import EquityPlatform from "@/components/EquityPlatform";

const Dashboard = () => {
  const { user, profile, signOut, loading } = useAuth();
  const { isAdmin } = useAdminAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [visibleServiceTab, setVisibleServiceTab] = useState<string | null>(null);

  const handleBackToMain = () => {
    setActiveTab("overview");
    setVisibleServiceTab(null);
  };

  // Listen for admin tab requests from header
  useEffect(() => {
    const handleAdminTabRequest = () => {
      if (isAdmin) {
        setActiveTab("admin");
      }
    };

    window.addEventListener('admin-tab-request', handleAdminTabRequest);
    return () => window.removeEventListener('admin-tab-request', handleAdminTabRequest);
  }, [isAdmin]);

  // Listen for service navigation from services page
  useEffect(() => {
    const handleServiceNavigation = (event: CustomEvent) => {
      const serviceRoute = event.detail.route;
      setActiveTab(serviceRoute);
      setVisibleServiceTab(serviceRoute);
    };

    window.addEventListener('navigate-to-service', handleServiceNavigation as EventListener);
    return () => window.removeEventListener('navigate-to-service', handleServiceNavigation as EventListener);
  }, []);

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

        {/* Dashboard Tabs */}
        <div className="mt-8">
          {visibleServiceTab && (
            <div className="mb-4">
              <Button 
                variant="outline" 
                onClick={handleBackToMain}
                className="flex items-center space-x-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Main</span>
              </Button>
            </div>
          )}
          
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className={`grid w-full ${
              visibleServiceTab ? 
                'grid-cols-2' : 
                (isAdmin ? 'grid-cols-5' : 'grid-cols-4')
            }`}>
              {!visibleServiceTab && (
                <>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="services">Services</TabsTrigger>
                  <TabsTrigger value="about">About</TabsTrigger>
                  <TabsTrigger value="contact">Contact</TabsTrigger>
                  {isAdmin && (
                    <TabsTrigger 
                      value="admin" 
                      className="flex items-center space-x-1 bg-gradient-primary hover:bg-gradient-primary/90 text-primary-foreground data-[state=active]:bg-gradient-primary data-[state=active]:text-primary-foreground"
                    >
                      <Shield className="h-4 w-4" />
                      <span>Admin</span>
                    </TabsTrigger>
                  )}
                </>
              )}
              {visibleServiceTab === 'webinars' && <TabsTrigger value="webinars">Webinars</TabsTrigger>}
              {visibleServiceTab === 'mentorship' && <TabsTrigger value="mentorship">Mentorship</TabsTrigger>}
              {visibleServiceTab === 'sourcing' && <TabsTrigger value="sourcing">Sourcing</TabsTrigger>}
              {visibleServiceTab === 'marketplace' && <TabsTrigger value="marketplace">Marketplace</TabsTrigger>}
              {visibleServiceTab === 'equity' && <TabsTrigger value="equity">Equity</TabsTrigger>}
            </TabsList>
            
            <TabsContent value="overview" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center space-x-2">
                      <BookOpen className="h-5 w-5 text-primary" />
                      <span>Available Courses</span>
                    </CardTitle>
                    <CardDescription>Explore courses for your tier</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-primary">
                      {profile?.business_tier === 'basic' ? '12' : '25+'}
                    </div>
                    <p className="text-sm text-muted-foreground">courses available</p>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center space-x-2">
                      <GraduationCap className="h-5 w-5 text-green-600" />
                      <span>Completed</span>
                    </CardTitle>
                    <CardDescription>Your learning progress</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">0</div>
                    <p className="text-sm text-muted-foreground">courses completed</p>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center space-x-2">
                      <Clock className="h-5 w-5 text-orange-600" />
                      <span>In Progress</span>
                    </CardTitle>
                    <CardDescription>Currently learning</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-orange-600">0</div>
                    <p className="text-sm text-muted-foreground">courses in progress</p>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center space-x-2">
                      <Star className="h-5 w-5 text-yellow-600" />
                      <span>Achievements</span>
                    </CardTitle>
                    <CardDescription>Your accomplishments</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-yellow-600">0</div>
                    <p className="text-sm text-muted-foreground">badges earned</p>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <div className="mt-8">
                <h3 className="text-xl font-semibold mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card 
                    className="hover:shadow-lg transition-shadow cursor-pointer hover:border-primary/50"
                    onClick={() => {
                      toast({
                        title: "Community Coming Soon",
                        description: "The community feature will be available soon!",
                      });
                    }}
                  >
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">Join Community</CardTitle>
                      <CardDescription>Connect with other entrepreneurs</CardDescription>
                    </CardHeader>
                  </Card>
                  
                  <Card 
                    className="hover:shadow-lg transition-shadow cursor-pointer hover:border-primary/50"
                    onClick={() => {
                      toast({
                        title: "Support",
                        description: "Contact our support team for assistance.",
                      });
                    }}
                  >
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">Get Support</CardTitle>
                      <CardDescription>Need help? We're here for you</CardDescription>
                    </CardHeader>
                  </Card>

                  {profile?.business_tier !== 'basic' && (
                    <Card 
                      className="hover:shadow-lg transition-shadow cursor-pointer border-primary/50 hover:border-primary"
                      onClick={() => {
                        toast({
                          title: "Premium Tools",
                          description: `Access to exclusive ${profile?.business_tier} tier tools coming soon!`,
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
            </TabsContent>
            
            <TabsContent value="services" className="mt-6">
              <Services />
            </TabsContent>
            
            <TabsContent value="webinars" className="mt-6">
              <WebinarList />
            </TabsContent>
            
            <TabsContent value="mentorship" className="mt-6">
              <MentorshipPlatform />
            </TabsContent>
            
            <TabsContent value="sourcing" className="mt-6">
              <SourcingPlatform />
            </TabsContent>
            
            <TabsContent value="marketplace" className="mt-6">
              <MarketplacePlatform />
            </TabsContent>
            
            <TabsContent value="equity" className="mt-6">
              <EquityPlatform />
            </TabsContent>
            
            <TabsContent value="about" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>About IUBN Global Connect</CardTitle>
                  <CardDescription>Promoting Global Relevance to Businesses Through Tech</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Our Mission</h3>
                    <p className="text-muted-foreground">
                      IUBN Global Connect is dedicated to empowering businesses worldwide through innovative 
                      technology solutions and educational resources. We bridge the gap between traditional 
                      business practices and modern digital transformation.
                    </p>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">What We Offer</h3>
                    <ul className="space-y-2 text-muted-foreground">
                      <li>• Comprehensive business courses and workshops</li>
                      <li>• Technology integration consulting</li>
                      <li>• Global networking opportunities</li>
                      <li>• Digital transformation guidance</li>
                      <li>• Mentorship programs</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Our Values</h3>
                    <p className="text-muted-foreground">
                      Innovation, Excellence, Global Collaboration, and Sustainable Growth. We believe 
                      every business, regardless of size, deserves access to world-class resources 
                      and opportunities.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="contact" className="mt-6">
              <Contact />
            </TabsContent>
            
            <TabsContent value="community" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Community Hub</CardTitle>
                  <CardDescription>Connect with fellow entrepreneurs and business owners</CardDescription>
                </CardHeader>
                <CardContent className="text-center py-8">
                  <Building className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Community Coming Soon</h3>
                  <p className="text-muted-foreground mb-4">
                    We're building an amazing community platform where you can connect, 
                    share experiences, and grow together with other business owners.
                  </p>
                  <Button onClick={() => {
                    toast({
                      title: "Thanks for your interest!",
                      description: "We'll notify you when the community launches.",
                    });
                  }}>
                    Get Notified
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {isAdmin && (
              <TabsContent value="admin" className="mt-6">
                <AdminPanel />
              </TabsContent>
            )}
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;