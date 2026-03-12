import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Crown, Star, Globe, TrendingUp, Rocket } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PremiumUpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PremiumUpgradeModal = ({ open, onOpenChange }: PremiumUpgradeModalProps) => {
  const { toast } = useToast();

  const handleUpgrade = (plan: string) => {
    toast({
      title: "Upgrade Initiated!",
      description: `Redirecting to ${plan} payment portal...`,
    });
    setTimeout(() => {
      onOpenChange(false);
    }, 2000);
  };

  const freeFeatures = [
    "Foundation Business Skills",
    "Sales and Marketing Basics",
    "Financial Management Basics",
    "Community Access",
    "Basic Video Conferencing"
  ];

  const premiumFeatures = [
    "All Free Features",
    "Investment 101 Course",
    "Stock Market Investing",
    "Agriculture Investment",
    "Technology Investment",
    "Digital & Online Ventures",
    "Content Creation Training",
    "E-commerce & Reselling",
    "Priority Mentorship",
    "Global Marketplace Access"
  ];

  const enterpriseFeatures = [
    "All Premium Features",
    "Service-Based Business",
    "Skill-Based Workshops",
    "One-on-One Support",
    "International Sourcing",
    "Equity Fundraising Support",
    "Dedicated Account Manager",
    "Custom Training Programs",
    "Priority Support 24/7"
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl">
            Choose Your <span className="bg-gradient-gold bg-clip-text text-transparent">Plan</span>
          </DialogTitle>
          <DialogDescription className="text-center">
            Unlock powerful features and accelerate your business growth
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid md:grid-cols-3 gap-4 mt-6">
          {/* Free Plan */}
          <Card className="relative border-border/50">
            <CardHeader className="text-center pb-4">
              <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-6 w-6 text-muted-foreground" />
              </div>
              <CardTitle className="text-lg">Basic</CardTitle>
              <div className="text-3xl font-bold">$0</div>
              <p className="text-sm text-muted-foreground">Get started for free</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {freeFeatures.map((feature, index) => (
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
                Popular
              </Badge>
            </div>
            <CardHeader className="text-center pb-4">
              <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <Crown className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-lg">Premium</CardTitle>
              <div className="text-3xl font-bold">$20<span className="text-lg font-normal">/mo</span></div>
              <p className="text-sm text-muted-foreground">For growing businesses</p>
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
                onClick={() => handleUpgrade('Premium')}
              >
                Upgrade to Premium
              </Button>
            </CardContent>
          </Card>

          {/* Enterprise Plan */}
          <Card className="relative border-border/50 bg-muted/20">
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <Badge variant="secondary" className="px-4 py-1">
                Best Value
              </Badge>
            </div>
            <CardHeader className="text-center pb-4">
              <div className="w-12 h-12 bg-gradient-gold rounded-full flex items-center justify-center mx-auto mb-4">
                <Rocket className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-lg">Enterprise</CardTitle>
              <div className="text-3xl font-bold">$50<span className="text-lg font-normal">/mo</span></div>
              <p className="text-sm text-muted-foreground">Full access to everything</p>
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
                onClick={() => handleUpgrade('Enterprise')}
              >
                Upgrade to Enterprise
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 p-6 bg-muted/30 rounded-lg">
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold">🚀 Special Launch Offer</h3>
            <p className="text-muted-foreground">
              Get 30% off your first 3 months. Use code: <code className="bg-primary/10 px-2 py-1 rounded text-primary">LAUNCH30</code>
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
