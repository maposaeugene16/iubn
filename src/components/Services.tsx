import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Video, Users, ShoppingCart, Briefcase, TrendingUp, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import PremiumUpgradeModal from "./PremiumUpgradeModal";
import iubnLogo from "@/assets/iubn-logo-official.png";

const Services = () => {
  const [showUpgrade, setShowUpgrade] = useState(false);
  const { user } = useAuth();
  
  const services = [
    {
      icon: Video,
      title: "Webinars",
      description: "Connect with mentors and peers globally through our advanced webinar platform with real-time collaboration tools.",
      color: "bg-gradient-primary",
      backgroundImage: iubnLogo,
      features: ["HD Video Quality", "Screen Sharing", "Recording", "Global Connectivity"],
      route: "webinars"
    },
    {
      icon: Users,
      title: "Mentorship & Club Formation",
      description: "Join exclusive business clubs and get paired with experienced mentors who understand your industry and goals.",
      color: "bg-gradient-gold",
      backgroundImage: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
      features: ["AI-Powered Matching", "Industry Experts", "Group Sessions", "Personal Guidance"],
      route: "mentorship"
    },
    {
      icon: ShoppingCart,
      title: "International Sourcing",
      description: "Access global suppliers and manufacturers to source products and materials for your business at competitive rates.",
      color: "bg-gradient-primary",
      backgroundImage: "https://images.unsplash.com/photo-1586953208448-b95a79798f07?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
      features: ["Verified Suppliers", "Quality Assurance", "Competitive Pricing", "Global Network"],
      route: "sourcing"
    },
    {
      icon: Briefcase,
      title: "E-commerce Marketplace",
      description: "Buy and sell products on our global marketplace and reach customers across 150+ countries worldwide.",
      color: "bg-gradient-gold",
      backgroundImage: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
      features: ["Global Reach", "Payment Integration", "Marketing Tools", "Analytics Dashboard"],
      route: "marketplace"
    },
    {
      icon: TrendingUp,
      title: "Equity Fundraising",
      description: "Buy and sell your shares through our collaboration platform with built-in pitch tools.",
      color: "bg-gradient-primary",
      backgroundImage: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
      features: ["Investor Network", "Pitch Deck Builder", "Due Diligence", "Legal Support"],
      route: "equity"
    }
  ];

  return (
    <section id="services" className="py-12 lg:py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-12 lg:mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
            <span className="text-primary text-sm font-medium">Our Services</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
            Everything You Need to <span className="bg-gradient-gold bg-clip-text text-transparent">Scale Globally</span>
          </h2>
          <p className="text-lg lg:text-xl text-muted-foreground max-w-3xl mx-auto">
            From ideation to IPO, we provide comprehensive support for student entrepreneurs 
            ready to make their mark on the global stage.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-12 lg:mb-16">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            return (
              <Dialog key={index}>
                <DialogTrigger asChild>
                  <Card className="group hover:shadow-elegant transition-all duration-300 border-border/50 hover:border-primary/30 cursor-pointer transform hover:scale-105 relative overflow-hidden h-64">
                    <div 
                      className="absolute inset-0 bg-cover bg-center transition-all duration-300"
                      style={{ backgroundImage: `url(${service.backgroundImage})` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20 group-hover:from-black/70 group-hover:via-black/30 group-hover:to-black/10 transition-all duration-300" />
                    <CardContent className="relative p-6 lg:p-8 space-y-4 h-full flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className={`w-12 lg:w-16 h-12 lg:h-16 rounded-2xl ${service.color} flex items-center justify-center shadow-premium group-hover:scale-110 transition-transform duration-300`}>
                          <IconComponent className="h-6 lg:h-8 w-6 lg:w-8 text-white" />
                        </div>
                        <h3 className="text-lg lg:text-xl font-bold text-white group-hover:text-primary transition-colors">
                          {service.title}
                        </h3>
                        <p className="text-sm lg:text-base text-gray-200 leading-relaxed">
                          {service.description}
                        </p>
                      </div>
                      <div className="flex items-center text-primary font-medium text-sm">
                        Learn More <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-xl ${service.color} flex items-center justify-center`}>
                        <IconComponent className="h-5 w-5 text-white" />
                      </div>
                      <span>{service.title}</span>
                    </DialogTitle>
                    <DialogDescription>
                      {service.description}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <h4 className="font-semibold text-foreground">Key Features:</h4>
                    <ul className="space-y-2">
                      {service.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-primary rounded-full"></div>
                          <span className="text-sm text-muted-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Button 
                      className="w-full bg-gradient-primary hover:opacity-90 text-white"
                      onClick={() => {
                        // Services on hold: sourcing, marketplace, equity
                        if (['sourcing', 'marketplace', 'equity'].includes(service.route)) {
                          alert('Service Coming Soon!\n\nThis service is currently under development and will be available soon. Thank you for your patience!');
                          return;
                        }
                        
                        if (user && service.route) {
                          // Navigate to service specific page for authenticated users
                          const event = new CustomEvent('navigate-to-service', { 
                            detail: { route: service.route } 
                          });
                          window.dispatchEvent(event);
                        } else {
                          setShowUpgrade(true);
                        }
                      }}
                    >
                      {['sourcing', 'marketplace', 'equity'].includes(service.route) 
                        ? 'Coming Soon' 
                        : (user ? 'Access Service' : 'Get Started')
                      }
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            );
          })}
        </div>

        <div className="text-center">
          <Button 
            size="lg" 
            className="bg-gradient-primary hover:opacity-90 text-white shadow-premium transform hover:scale-105 transition-all duration-300"
            onClick={() => setShowUpgrade(true)}
          >
            Explore All Services
          </Button>
        </div>
      </div>
      
      <PremiumUpgradeModal open={showUpgrade} onOpenChange={setShowUpgrade} />
    </section>
  );
};

export default Services;