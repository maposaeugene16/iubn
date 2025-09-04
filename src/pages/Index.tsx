import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/Header";
import Hero from "@/components/RotatingHero";
import Services from "@/components/Services";
import Courses from "@/components/Courses";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Dashboard from "@/components/Dashboard";
import usePageTracking from "@/hooks/usePageTracking";

const Index = () => {
  const { user, loading } = useAuth();
  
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
      <Services />
      <Courses />
      <Contact />
      <Footer />
    </div>
  );
};

export default Index;
