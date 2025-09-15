import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Hero from "@/components/RotatingHero";
import Services from "@/components/Services";
import Courses from "@/components/Courses";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Dashboard from "@/components/Dashboard";
import LoginModal from "@/components/LoginModal";
import usePageTracking from "@/hooks/usePageTracking";

const Index = () => {
  const { user, loading } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  
  // Track page visits for analytics
  usePageTracking();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Show dashboard for authenticated users
  if (user) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <Dashboard />
      </div>
    );
  }

  // Show landing page for non-authenticated users
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Hero />
      {/* Dashboard Link for returning to user dashboard */}
      <div className="py-8 bg-muted/50">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold mb-4">Welcome to IUBN</h2>
          <p className="text-muted-foreground mb-6">
            Join our community of business professionals and entrepreneurs
          </p>
          <Button 
            onClick={() => setShowLogin(true)}
            className="bg-gradient-gold hover:opacity-90 text-foreground font-medium shadow-gold"
          >
            Access Dashboard
          </Button>
        </div>
      </div>
      <Services />
      <Courses />
      <Contact />
      <Footer />
      <LoginModal open={showLogin} onOpenChange={setShowLogin} />
    </div>
  );
};

export default Index;
