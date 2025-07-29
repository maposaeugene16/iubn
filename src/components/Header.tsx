import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import iubnLogo from "@/assets/iubn-logo.png";
import LoginModal from "./LoginModal";
import PremiumUpgradeModal from "./PremiumUpgradeModal";

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);

  const navigation = [
    { name: "Services", href: "#services" },
    { name: "Courses", href: "#courses" },
    { name: "About", href: "#about" },
    { name: "Contact", href: "#contact" }
  ];

  const handleNavClick = (href: string) => {
    setIsOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="bg-background/95 backdrop-blur-sm border-b border-border sticky top-0 z-50 transition-all duration-300">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img 
              src={iubnLogo} 
              alt="IUBN International Universities Business Network" 
              className="h-12 w-auto object-contain"
            />
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-foreground">Global Connect</h1>
              <p className="text-xs text-muted-foreground">Universities Business Network</p>
            </div>
          </div>
          
          <nav className="hidden lg:flex items-center space-x-8">
            {navigation.map((item) => (
              <button
                key={item.name}
                onClick={() => handleNavClick(item.href)}
                className="text-foreground hover:text-primary transition-smooth font-medium"
              >
                {item.name}
              </button>
            ))}
          </nav>

          <div className="flex items-center space-x-3">
            <Button 
              variant="ghost" 
              className="hidden md:inline-flex hover:bg-primary/10"
              onClick={() => setShowLogin(true)}
            >
              Login
            </Button>
            <Button 
              className="bg-gradient-gold hover:opacity-90 text-foreground font-medium shadow-gold hidden sm:inline-flex"
              onClick={() => setShowUpgrade(true)}
            >
              Get Started
            </Button>
            
            {/* Mobile Menu */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <div className="flex flex-col space-y-6 mt-8">
                  <div className="flex items-center space-x-3 pb-6 border-b border-border">
                    <img 
                      src={iubnLogo} 
                      alt="IUBN" 
                      className="h-10 w-auto object-contain"
                    />
                    <div>
                      <h2 className="font-bold text-foreground">IUBN</h2>
                      <p className="text-xs text-muted-foreground">Global Connect</p>
                    </div>
                  </div>
                  
                  <nav className="flex flex-col space-y-4">
                    {navigation.map((item) => (
                      <button
                        key={item.name}
                        onClick={() => handleNavClick(item.href)}
                        className="text-left text-foreground hover:text-primary transition-smooth font-medium py-2"
                      >
                        {item.name}
                      </button>
                    ))}
                  </nav>
                  
                  <div className="flex flex-col space-y-3 pt-6 border-t border-border">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => {
                        setIsOpen(false);
                        setShowLogin(true);
                      }}
                    >
                      Login
                    </Button>
                    <Button 
                      className="w-full bg-gradient-gold hover:opacity-90 text-foreground"
                      onClick={() => {
                        setIsOpen(false);
                        setShowUpgrade(true);
                      }}
                    >
                      Get Started
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
      
      <LoginModal open={showLogin} onOpenChange={setShowLogin} />
      <PremiumUpgradeModal open={showUpgrade} onOpenChange={setShowUpgrade} />
    </header>
  );
};

export default Header;