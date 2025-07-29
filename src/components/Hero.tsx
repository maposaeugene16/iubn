import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowRight, Play, Globe, Users, TrendingUp, Award } from "lucide-react";
import { useState } from "react";
import heroImage from "@/assets/hero-global.jpg";
import PremiumUpgradeModal from "./PremiumUpgradeModal";

const Hero = () => {
  const [showUpgrade, setShowUpgrade] = useState(false);
  
  const handleGetStarted = () => {
    document.querySelector('#courses')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="min-h-screen flex items-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-hero opacity-10"></div>
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
        style={{ backgroundImage: `url(${heroImage})` }}
      ></div>
      
      <div className="container mx-auto px-4 py-12 lg:py-20 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="space-y-6 lg:space-y-8 text-center lg:text-left">
              <div className="space-y-4">
                <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20 animate-pulse">
                  <Globe className="h-4 w-4 mr-2 text-primary" />
                  <span className="text-primary text-sm font-medium">🌍 Global Business Platform</span>
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                  Promoting Global <span className="bg-gradient-gold bg-clip-text text-transparent">Relevance</span> to Student Businesses
                </h1>
                <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto lg:mx-0">
                  Through innovative technology, we connect student entrepreneurs worldwide with mentorship, 
                  investment opportunities, and the tools they need to build successful global businesses.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Button 
                  size="lg" 
                  onClick={handleGetStarted}
                  className="bg-gradient-primary hover:opacity-90 text-white shadow-premium group transform hover:scale-105 transition-all duration-300"
                >
                  Start Your Journey
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
                
                <Dialog>
                  <DialogTrigger asChild>
                    <Button 
                      size="lg" 
                      variant="outline" 
                      className="border-primary text-primary hover:bg-primary hover:text-white group transform hover:scale-105 transition-all duration-300"
                      onClick={() => setShowUpgrade(true)}
                    >
                      <Play className="mr-2 h-5 w-5" />
                      Get Premium
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>IUBN Global Connect Demo</DialogTitle>
                      <DialogDescription>
                        Discover how our platform transforms student businesses into global enterprises.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                      <div className="text-center space-y-2">
                        <Play className="h-16 w-16 text-primary mx-auto" />
                        <p className="text-muted-foreground">Demo video coming soon</p>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-8 pt-6 lg:pt-8">
                <div className="text-center lg:text-left">
                  <div className="text-2xl lg:text-3xl font-bold text-primary">150+</div>
                  <div className="text-xs lg:text-sm text-muted-foreground">Countries Served</div>
                </div>
                <div className="text-center lg:text-left">
                  <div className="text-2xl lg:text-3xl font-bold text-primary">10K+</div>
                  <div className="text-xs lg:text-sm text-muted-foreground">Students Mentored</div>
                </div>
                <div className="text-center lg:text-left col-span-2 lg:col-span-1">
                  <div className="text-2xl lg:text-3xl font-bold text-primary">$50M+</div>
                  <div className="text-xs lg:text-sm text-muted-foreground">Capital Raised</div>
                </div>
              </div>
            </div>

            <div className="relative order-first lg:order-last">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-primary rounded-3xl blur-3xl opacity-20 transform rotate-6 animate-pulse"></div>
                <div className="relative bg-card rounded-3xl p-6 lg:p-8 shadow-elegant border border-border/50 backdrop-blur-sm">
                  <div className="space-y-4 lg:space-y-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 lg:w-12 h-10 lg:h-12 bg-gradient-gold rounded-xl flex items-center justify-center">
                        <Users className="h-5 lg:h-6 w-5 lg:w-6 text-foreground" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground text-sm lg:text-base">Smart Mentorship</h3>
                        <p className="text-xs lg:text-sm text-muted-foreground">AI-powered matching</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-10 lg:w-12 h-10 lg:h-12 bg-gradient-primary rounded-xl flex items-center justify-center">
                        <TrendingUp className="h-5 lg:h-6 w-5 lg:w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground text-sm lg:text-base">Investment Ready</h3>
                        <p className="text-xs lg:text-sm text-muted-foreground">Fundraising support</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-10 lg:w-12 h-10 lg:h-12 bg-gradient-gold rounded-xl flex items-center justify-center">
                        <Award className="h-5 lg:h-6 w-5 lg:w-6 text-foreground" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground text-sm lg:text-base">Global Marketplace</h3>
                        <p className="text-xs lg:text-sm text-muted-foreground">International sourcing</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <PremiumUpgradeModal open={showUpgrade} onOpenChange={setShowUpgrade} />
    </section>
  );
};

export default Hero;