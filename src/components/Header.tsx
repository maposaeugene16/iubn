import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, X, User, LogOut, Shield } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import LoginModal from "./LoginModal";
import PremiumUpgradeModal from "./PremiumUpgradeModal";

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const { user, profile, signOut } = useAuth();
  const { isAdmin } = useAdminAuth();

  const navigation = [
    { name: "Home", href: "#home" },
    { name: "Services", href: "#services" },
    { name: "Courses", href: "#courses" },
    { name: "About", href: "#about" },
    { name: "Contact", href: "#contact" }
  ];

  const handleNavClick = (href: string) => {
    setIsOpen(false);
    
    if (user) {
      // For authenticated users, handle dashboard tab navigation
      const tabMap: { [key: string]: string } = {
        '#home': 'overview',
        '#services': 'services',
        '#courses': 'courses',
        '#about': 'about',
        '#contact': 'contact'
      };
      
      const tabValue = tabMap[href];
      if (tabValue) {
        // Reset service tabs when navigating to main tabs
        if (tabValue !== 'services') {
          window.dispatchEvent(new CustomEvent('reset-service-tabs'));
        }
        
        // Find and click the corresponding tab trigger
        const tabTrigger = document.querySelector(`[data-state="inactive"][value="${tabValue}"], [data-state="active"][value="${tabValue}"]`) as HTMLElement;
        if (tabTrigger) {
          tabTrigger.click();
        }
      }
    } else {
      // For non-authenticated users, scroll to sections
      if (href === '#home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header className="bg-background/95 backdrop-blur-sm border-b border-border sticky top-0 z-50 transition-all duration-300">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img 
              src="/Logo%20IUBN.png" 
              alt="IUBN International Universities Business Network" 
              className="h-12 w-auto object-contain"
            />
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-foreground">IUBN</h1>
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
            {user ? (
              <>
                {isAdmin && (
                  <Button 
                    variant="outline" 
                    className="hidden md:inline-flex hover:bg-primary/10"
                    onClick={() => {
                      // Try multiple selectors to find the admin tab
                      const adminTab = document.querySelector('[value="admin"]') as HTMLElement;
                      if (adminTab) {
                        adminTab.click();
                      } else {
                        // Fallback: trigger tab change via custom event
                        window.dispatchEvent(new CustomEvent('admin-tab-request'));
                      }
                    }}
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    Admin
                  </Button>
                )}
                <div className="hidden md:flex items-center space-x-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">
                    {profile?.first_name || user.email?.split('@')[0]}
                  </span>
                </div>
                <Button 
                  variant="ghost" 
                  className="hidden md:inline-flex hover:bg-primary/10"
                  onClick={() => signOut()}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              </>
            ) : (
              <>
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
              </>
            )}
            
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
                      src="/Logo%20IUBN.png" 
                      alt="IUBN" 
                      className="h-10 w-auto object-contain"
                    />
                    <div>
                      <h2 className="font-bold text-foreground">IUBN</h2>
                      <p className="text-xs text-muted-foreground">Universities Business Network</p>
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
                    {user ? (
                      <>
                        <div className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                          <User className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <p className="font-medium text-sm">
                              {profile?.first_name || user.email?.split('@')[0]}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {profile?.business_tier?.toUpperCase() || 'BASIC'} TIER
                            </p>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          className="w-full"
                          onClick={() => {
                            setIsOpen(false);
                            signOut();
                          }}
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          Sign Out
                        </Button>
                      </>
                    ) : (
                      <>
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
                      </>
                    )}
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