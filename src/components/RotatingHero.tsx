import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowRight, Play, Globe } from "lucide-react";
import { useState, useEffect } from "react";
import heroImage from "@/assets/hero-main.jpg";
import PremiumUpgradeModal from "./PremiumUpgradeModal";

const Hero = () => {
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [currentScreen, setCurrentScreen] = useState(0);

  const handleGetStarted = () => {
    document.querySelector('#courses')?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentScreen((prev) => (prev === 0 ? 1 : 0));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="min-h-screen flex items-center relative overflow-hidden">
      {/* Screen 1 - Original Hero */}
      <div 
        className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
          currentScreen === 0 ? 'opacity-100 z-10' : 'opacity-0 z-0'
        }`}
      >
        <div className="absolute inset-0 bg-gradient-hero opacity-30"></div>
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${heroImage})` }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-black/60"></div>

        <div className="container mx-auto px-4 py-12 lg:py-20 relative z-10">
          <div className="max-w-6xl mx-auto">
            <div className="text-center space-y-8 lg:space-y-12">
              <div className="space-y-6">
                <div className="inline-flex items-center px-8 py-4 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm">
                  <Globe className="h-8 w-8 mr-4 text-white" />
                  <span className="text-white text-lg font-medium">🌍 Global Business Platform</span>
                </div>
                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight">
                  Promoting Global <span className="bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">Relevance</span> to Businesses Through Tech
                </h1>
                <p className="text-xl sm:text-2xl text-white/90 leading-relaxed max-w-4xl mx-auto">
                  Through innovative technology, we connect student entrepreneurs worldwide with mentorship, 
                  investment opportunities, and the tools they need to build successful global businesses.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Button 
                  size="lg" 
                  onClick={handleGetStarted}
                  className="bg-gradient-primary hover:opacity-90 text-white shadow-premium group transform hover:scale-105 transition-all duration-300 text-lg px-8 py-4"
                >
                  Start Your Journey
                  <ArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform" />
                </Button>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button 
                      size="lg" 
                      variant="outline" 
                      className="border-white/30 text-white hover:bg-white hover:text-black group transform hover:scale-105 transition-all duration-300 text-lg px-8 py-4 backdrop-blur-sm bg-white/10"
                      onClick={() => setShowUpgrade(true)}
                    >
                      <Play className="mr-3 h-6 w-6" />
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-12 max-w-3xl mx-auto">
                <div className="text-center">
                  <div className="text-3xl lg:text-4xl font-bold text-white">150+</div>
                  <div className="text-sm lg:text-base text-white/80">Countries Served</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl lg:text-4xl font-bold text-white">10K+</div>
                  <div className="text-sm lg:text-base text-white/80">Students Mentored</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl lg:text-4xl font-bold text-white">$50M+</div>
                  <div className="text-sm lg:text-base text-white/80">Capital Raised</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Screen 2 - Logo and Company Name with footer gradient */}
      <div 
        className={`absolute inset-0 transition-opacity duration-1000 ease-in-out flex items-center justify-center ${
          currentScreen === 1 ? 'opacity-100 z-10' : 'opacity-0 z-0'
        }`}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1220] via-[#0D1424] to-[#0B1220]"></div>

        <div className="relative z-10 text-center space-y-12">
          <div className="space-y-8">
            <img 
              src="/Logo%20IUBN.png" 
              alt="IUBN Logo" 
              className="w-56 h-56 md:w-64 md:h-64 lg:w-80 lg:h-80 mx-auto object-contain drop-shadow-2xl"
            />
            <div className="space-y-4">
              <h1 className="text-7xl sm:text-8xl md:text-9xl lg:text-[10rem] font-bold text-white">
                IUBN
              </h1>
              <p className="text-3xl sm:text-4xl md:text-5xl font-semibold text-white/80">
                Global Connect
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress indicators */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-3 z-20">
        <button
          onClick={() => setCurrentScreen(0)}
          className={`w-3 h-3 rounded-full transition-all duration-300 ${
            currentScreen === 0 ? 'bg-white scale-125' : 'bg-white/50 hover:bg-white/70'
          }`}
        />
        <button
          onClick={() => setCurrentScreen(1)}
          className={`w-3 h-3 rounded-full transition-all duration-300 ${
            currentScreen === 1 ? 'bg-white scale-125' : 'bg-white/50 hover:bg-white/70'
          }`}
        />
      </div>

      <PremiumUpgradeModal open={showUpgrade} onOpenChange={setShowUpgrade} />
    </section>
  );
};

export default Hero;