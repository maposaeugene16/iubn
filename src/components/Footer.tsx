import { Button } from "@/components/ui/button";
import iubnLogo from "@/assets/iubn-logo.png";

const Footer = () => {
  return (
    <footer className="bg-background border-t border-border">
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
                <h3 className="text-lg lg:text-xl font-bold text-foreground">Global Connect</h3>
                <p className="text-xs text-muted-foreground">Universities Business Network</p>
              </div>
            </div>
            <p className="text-sm lg:text-base text-muted-foreground">
              Promoting global relevance to student businesses through innovative technology and comprehensive support.
            </p>
            <div className="flex space-x-2">
              <Button variant="outline" size="icon" className="hover:bg-primary/10">
                <span className="sr-only">LinkedIn</span>
                💼
              </Button>
              <Button variant="outline" size="icon" className="hover:bg-primary/10">
                <span className="sr-only">Twitter</span>
                🐦
              </Button>
              <Button variant="outline" size="icon" className="hover:bg-primary/10">
                <span className="sr-only">Facebook</span>
                📘
              </Button>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">Services</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Video Conferencing</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Mentorship</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">International Sourcing</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">E-commerce Marketplace</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Equity Fundraising</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">Courses</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Basic Business Skills</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Investment Courses</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Digital Ventures</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">One-on-One Support</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">Company</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
          <p className="text-sm text-muted-foreground text-center sm:text-left">
            &copy; 2024 IUBN Global Connect. All rights reserved. Proudly serving entrepreneurs in Zimbabwe and worldwide.
          </p>
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <a href="#" className="hover:text-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms</a>
            <a href="#" className="hover:text-primary transition-colors">Support</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;