import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, TrendingUp, DollarSign, Users, Crown, Star } from "lucide-react";

const Courses = () => {
  const basicCourses = [
    {
      title: "Foundation Business Skills",
      description: "Essential skills every entrepreneur needs to build a solid business foundation.",
      lessons: 12,
      duration: "4 weeks"
    },
    {
      title: "Sales & Marketing for Rapid Growth",
      description: "Proven strategies to accelerate your business growth and customer acquisition.",
      lessons: 15,
      duration: "5 weeks"
    },
    {
      title: "Financial Management & Mindset",
      description: "Master financial planning and develop the entrepreneurial mindset for success.",
      lessons: 10,
      duration: "3 weeks"
    },
    {
      title: "One-on-One Support",
      description: "Personal mentorship sessions tailored to your specific business challenges.",
      lessons: "Unlimited",
      duration: "Ongoing"
    }
  ];

  const premiumCourses = [
    {
      title: "Investment 101",
      description: "Master the fundamentals of investing and portfolio management.",
      lessons: 20,
      duration: "6 weeks"
    },
    {
      title: "Stock Market Investing",
      description: "Advanced strategies for building wealth through equity investments.",
      lessons: 25,
      duration: "8 weeks"
    },
    {
      title: "Agriculture Investment",
      description: "Explore opportunities in agricultural technology and sustainable farming.",
      lessons: 18,
      duration: "6 weeks"
    },
    {
      title: "Technology Investing",
      description: "Navigate the tech landscape and identify breakthrough investment opportunities.",
      lessons: 22,
      duration: "7 weeks"
    },
    {
      title: "Digital & Online Ventures",
      description: "Content creation, digital products, and online service businesses.",
      lessons: 30,
      duration: "10 weeks"
    },
    {
      title: "E-commerce & Reselling",
      description: "Build profitable online retail and reselling businesses.",
      lessons: 16,
      duration: "5 weeks"
    }
  ];

  return (
    <section id="courses" className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
            <BookOpen className="h-4 w-4 mr-2 text-primary" />
            <span className="text-primary text-sm font-medium">Course Catalog</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground">
            Learn from <span className="bg-gradient-gold bg-clip-text text-transparent">Global Experts</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Comprehensive courses designed to take your business from startup to scale-up, 
            with tier-based access based on your business valuation.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Basic Tier */}
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                <Star className="h-4 w-4 mr-2 text-primary" />
                <span className="text-primary font-medium">Basic Tier</span>
              </div>
              <h3 className="text-2xl font-bold text-foreground">Free for Businesses ≤ $500</h3>
              <p className="text-muted-foreground">Perfect for early-stage entrepreneurs</p>
            </div>

            <div className="space-y-4">
              {basicCourses.map((course, index) => (
                <Card key={index} className="border-border/50 hover:border-primary/30 transition-colors">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <h4 className="font-semibold text-foreground">{course.title}</h4>
                      <Badge variant="secondary" className="ml-2">Free</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground">{course.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                      <span>📚 {course.lessons} lessons</span>
                      <span>⏱️ {course.duration}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Button className="w-full bg-primary hover:bg-primary-dark text-white">
              Access Basic Courses
            </Button>
          </div>

          {/* Premium Tier */}
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-gold/10 border border-gold/20">
                <Crown className="h-4 w-4 mr-2 text-gold" />
                <span className="text-gold font-medium">Premium Tier</span>
              </div>
              <h3 className="text-2xl font-bold text-foreground">For Businesses &gt; $500</h3>
              <p className="text-muted-foreground">Advanced strategies for scaling businesses</p>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {premiumCourses.map((course, index) => (
                <Card key={index} className="border-gold/20 hover:border-gold/40 transition-colors hover:shadow-gold/20 hover:shadow-lg">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <h4 className="font-semibold text-foreground">{course.title}</h4>
                      <Badge className="ml-2 bg-gradient-gold text-foreground">Premium</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground">{course.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                      <span>📚 {course.lessons} lessons</span>
                      <span>⏱️ {course.duration}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Button className="w-full bg-gradient-gold hover:opacity-90 text-foreground shadow-gold">
              Upgrade to Premium
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Courses;