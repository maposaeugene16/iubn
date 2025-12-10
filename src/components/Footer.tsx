import { Button } from "@/components/ui/button";
import { Linkedin, Twitter, Facebook } from "lucide-react";
import { useState } from "react";
import LoginModal from "./LoginModal";
import PremiumUpgradeModal from "./PremiumUpgradeModal";
import iubnLogo from "@/assets/iubn-logo-official.png";

const Footer = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);

  const handleNavClick = (href: string) => {
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };
  return (
    <footer className="bg-gradient-to-r from-[#0B1220] via-[#0D1424] to-[#0B1220] border-t border-white/10">
      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-4 col-span-full sm:col-span-2 lg:col-span-1">
            <div className="flex items-center space-x-3">
              <img 
                src={iubnLogo}
                alt="IUBN International Universities Business Network" 
                className="h-12 w-auto object-contain"
              />
              <div>
                <h3 className="text-lg lg:text-xl font-bold text-foreground">IUBN</h3>
                <p className="text-xs text-muted-foreground">Universities Business Network</p>
              </div>
            </div>
            <p className="text-sm lg:text-base text-muted-foreground">
            Promoting Global Relevance to Businesses Through Tech and comprehensive support.</p>
            <div className="flex space-x-2">
              <Button variant="outline" size="icon" className="hover:bg-primary/10" aria-label="LinkedIn">
                <Linkedin className="h-5 w-5 text-[#0A66C2]" />
              </Button>
              <Button variant="outline" size="icon" className="hover:bg-primary/10" aria-label="Twitter">
                <Twitter className="h-5 w-5 text-[#1DA1F2]" />
              </Button>
              <Button variant="outline" size="icon" className="hover:bg-primary/10" aria-label="Facebook">
                <Facebook className="h-5 w-5 text-[#1877F2]" />
              </Button>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">Services</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><button onClick={() => handleNavClick('#services')} className="hover:text-primary transition-colors text-left">Video Conferencing</button></li>
              <li><button onClick={() => handleNavClick('#services')} className="hover:text-primary transition-colors text-left">Mentorship</button></li>
              <li><button onClick={() => handleNavClick('#services')} className="hover:text-primary transition-colors text-left">International Sourcing</button></li>
              <li><button onClick={() => handleNavClick('#services')} className="hover:text-primary transition-colors text-left">E-commerce Marketplace</button></li>
              <li><button onClick={() => handleNavClick('#services')} className="hover:text-primary transition-colors text-left">Equity Fundraising</button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">Courses</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><button onClick={() => handleNavClick('#courses')} className="hover:text-primary transition-colors text-left">Basic Business Skills</button></li>
              <li><button onClick={() => setShowUpgrade(true)} className="hover:text-primary transition-colors text-left">Investment Courses</button></li>
              <li><button onClick={() => setShowUpgrade(true)} className="hover:text-primary transition-colors text-left">Digital Ventures</button></li>
              <li><button onClick={() => handleNavClick('#courses')} className="hover:text-primary transition-colors text-left">One-on-One Support</button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">Company</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><button onClick={() => handleNavClick('#about')} className="hover:text-primary transition-colors text-left">About Us</button></li>
              <li><button onClick={() => handleNavClick('#contact')} className="hover:text-primary transition-colors text-left">Contact</button></li>
              <li><button onClick={() => setShowLogin(true)} className="hover:text-primary transition-colors text-left">Privacy Policy</button></li>
              <li><button onClick={() => setShowLogin(true)} className="hover:text-primary transition-colors text-left">Terms of Service</button></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
          <p className="text-sm text-muted-foreground text-center sm:text-left">
            &copy; 2024 IUBN. All rights reserved. Proudly serving entrepreneurs in Zimbabwe and worldwide.
          </p>
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <button onClick={() => setShowLogin(true)} className="hover:text-primary transition-colors">Privacy</button>
            <button onClick={() => setShowLogin(true)} className="hover:text-primary transition-colors">Terms</button>
            <button onClick={() => handleNavClick('#contact')} className="hover:text-primary transition-colors">Support</button>
          </div>
        </div>
      </div>
      
      <LoginModal open={showLogin} onOpenChange={setShowLogin} />
      <PremiumUpgradeModal open={showUpgrade} onOpenChange={setShowUpgrade} />
    </footer>
  );
};

export default Footer;