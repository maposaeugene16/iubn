import { Button } from "@/components/ui/button";

const Footer = () => {
  return (
    <footer className="bg-background border-t border-border">
      <div className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">I</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground">IUBN</h3>
                <p className="text-xs text-muted-foreground">Global Connect</p>
              </div>
            </div>
            <p className="text-muted-foreground">
              Promoting global relevance to student businesses through innovative technology and comprehensive support.
            </p>
            <div className="flex space-x-2">
              <Button variant="outline" size="icon">
                <span className="sr-only">LinkedIn</span>
                💼
              </Button>
              <Button variant="outline" size="icon">
                <span className="sr-only">Twitter</span>
                🐦
              </Button>
              <Button variant="outline" size="icon">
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

        <div className="border-t border-border mt-12 pt-8 text-center text-muted-foreground">
          <p>&copy; 2024 IUBN Global Connect. All rights reserved. Proudly serving entrepreneurs in Zimbabwe and worldwide.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;