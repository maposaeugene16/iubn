import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Video, Users, ShoppingCart, Briefcase, TrendingUp } from "lucide-react";

const Services = () => {
  const services = [
    {
      icon: Video,
      title: "Video Conferencing",
      description: "Connect with mentors and peers globally through our advanced video platform with real-time collaboration tools.",
      color: "bg-gradient-primary"
    },
    {
      icon: Users,
      title: "Mentorship & Club Formation",
      description: "Join exclusive business clubs and get paired with experienced mentors who understand your industry and goals.",
      color: "bg-gradient-gold"
    },
    {
      icon: ShoppingCart,
      title: "International Sourcing",
      description: "Access global suppliers and manufacturers to source products and materials for your business at competitive rates.",
      color: "bg-gradient-primary"
    },
    {
      icon: Briefcase,
      title: "E-commerce Marketplace",
      description: "Launch your products on our global marketplace and reach customers across 150+ countries worldwide.",
      color: "bg-gradient-gold"
    },
    {
      icon: TrendingUp,
      title: "Equity Fundraising",
      description: "Connect with investors and raise capital through our collaboration platform with built-in pitch tools.",
      color: "bg-gradient-primary"
    }
  ];

  return (
    <section id="services" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
            <span className="text-primary text-sm font-medium">Our Services</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground">
            Everything You Need to <span className="bg-gradient-gold bg-clip-text text-transparent">Scale Globally</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            From ideation to IPO, we provide comprehensive support for student entrepreneurs 
            ready to make their mark on the global stage.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {services.map((service, index) => {
            const IconComponent = service.icon;
            return (
              <Card key={index} className="group hover:shadow-elegant transition-all duration-300 border-border/50 hover:border-primary/30">
                <CardContent className="p-8 space-y-4">
                  <div className={`w-16 h-16 rounded-2xl ${service.color} flex items-center justify-center shadow-premium group-hover:scale-110 transition-transform duration-300`}>
                    <IconComponent className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {service.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center">
          <Button size="lg" className="bg-gradient-primary hover:opacity-90 text-white shadow-premium">
            Explore All Services
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Services;