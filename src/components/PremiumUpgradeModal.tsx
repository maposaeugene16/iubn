import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Crown, Star, Zap, Globe, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PremiumUpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PremiumUpgradeModal = ({ open, onOpenChange }: PremiumUpgradeModalProps) => {
  const { toast } = useToast();

  const handleUpgrade = (tier: string) => {
    toast({
      title: "Upgrade Initiated!",
      description: `Redirecting to ${tier} payment portal...`,
    });
    // Simulate redirect delay
    setTimeout(() => {
      onOpenChange(false);
    }, 2000);
  };

  const basicFeatures = [
    "Foundation Business Skills",
    "Sales and Marketing for Rapid Growth",
    "Financial Management and Mindset",
    "One-on-One Support",
    "Basic Video Conferencing",
    "Community Access"
  ];

  const premiumFeatures = [
    "All Basic Features",
    "Investment 101 Course",
    "Stock Market Investing",
    "Agriculture Investment",
    "Technology Investment",
    "Digital & Online Ventures",
    "Content Creation Training",
    "E-commerce & Reselling",
    "Service-Based Business",
    "Skill-Based Workshops",
    "Rental/Leasing Assets",
    "Priority Mentorship",
    "Global Marketplace Access",
    "International Sourcing",
    "Equity Fundraising Support"
  ];

  const enterpriseFeatures = [
    "All Premium Features",
    "Dedicated Account Manager",
    "Custom Business Solutions",
    "White-label Services",
    "API Access",
    "Advanced Analytics",
    "Priority Support 24/7",
    "Custom Integrations",
    "Legal Support",
    "Investment Banking Access"
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl">
            Choose Your <span className="bg-gradient-gold bg-clip-text text-transparent">Business Values</span>
          </DialogTitle>
          <DialogDescription className="text-center">
            Unlock powerful features and accelerate your business growth
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid md:grid-cols-3 gap-6 mt-6">
          {/* Basic Plan */}
          <Card className="relative border-border/50">
            <CardHeader className="text-center pb-4">
              <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-6 w-6 text-muted-foreground" />
              </div>
              <CardTitle className="text-xl">Basic Values</CardTitle>
              <div className="text-3xl font-bold">Free</div>
              <p className="text-sm text-muted-foreground">Businesses with sales below $500</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {basicFeatures.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  toast({
                    title: "Already Active!",
                    description: "You're currently on the Basic plan.",
                  });
                }}
              >
                Current Plan
              </Button>
            </CardContent>
          </Card>

          {/* Premium Plan */}
          <Card className="relative border-primary shadow-lg">
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <Badge className="bg-gradient-gold text-foreground px-4 py-1">
                Most Popular
              </Badge>
            </div>
            <CardHeader className="text-center pb-4">
              <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <Crown className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-xl">Premium Values</CardTitle>
              <div className="text-3xl font-bold">$49<span className="text-lg font-normal">/mo</span></div>
              <p className="text-sm text-muted-foreground">Businesses with sales ranging $500 +</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {premiumFeatures.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
              <Button 
                className="w-full bg-gradient-primary hover:opacity-90 text-white"
                onClick={() => handleUpgrade("Premium")}
              >
                Upgrade to Premium
              </Button>
            </CardContent>
          </Card>

          {/* Enterprise Plan */}
          <Card className="relative border-border/50">
            <CardHeader className="text-center pb-4">
              <div className="w-12 h-12 bg-gradient-gold rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="h-6 w-6 text-foreground" />
              </div>
              <CardTitle className="text-xl">Enterprise</CardTitle>
              <div className="text-3xl font-bold">$199<span className="text-lg font-normal">/mo</span></div>
              <p className="text-sm text-muted-foreground">For businesses $10K+</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {enterpriseFeatures.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
              <Button 
                className="w-full bg-gradient-gold hover:opacity-90 text-foreground"
                onClick={() => handleUpgrade("Enterprise")}
              >
                Contact Sales
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 p-6 bg-muted/30 rounded-lg">
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold">🚀 Special Launch Offer</h3>
            <p className="text-muted-foreground">
              Get 30% off your first 3 months on any paid plan. Use code: <code className="bg-primary/10 px-2 py-1 rounded text-primary">LAUNCH30</code>
            </p>
            <div className="flex items-center justify-center space-x-6 text-sm text-muted-foreground mt-4">
              <div className="flex items-center space-x-2">
                <Globe className="h-4 w-4" />
                <span>150+ Countries</span>
              </div>
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4" />
                <span>10K+ Students</span>
              </div>
              <div className="flex items-center space-x-2">
                <Crown className="h-4 w-4" />
                <span>$50M+ Raised</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PremiumUpgradeModal;