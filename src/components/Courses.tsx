import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { BookOpen, TrendingUp, DollarSign, Users, Crown, Star, Play, CheckCircle } from "lucide-react";
import CoursePlayer from "./CoursePlayer";

const Courses = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [courses, setCourses] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'list' | 'player'>('list');

  useEffect(() => {
    fetchCourses();
    if (user) {
      fetchEnrollments();
    }
  }, [user]);

  const fetchCourses = async () => {
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .order('tier', { ascending: true });
      
      if (error) throw error;
      setCourses(data || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
      toast({
        title: "Error",
        description: "Failed to load courses",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrollments = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('course_enrollments')
        .select('*')
        .eq('user_id', user.id);
      
      if (error) throw error;
      setEnrollments(data || []);
    } catch (error) {
      console.error('Error fetching enrollments:', error);
    }
  };

  const handleEnrollment = async (courseId: string, courseTier: string) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to enroll in courses",
        variant: "destructive",
      });
      return;
    }

    // Check if user's business tier allows access to this course
    if (courseTier === 'premium' && profile?.business_tier === 'basic') {
      toast({
        title: "Upgrade Required",
        description: "This course requires a premium business tier. Please upgrade your account.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('course_enrollments')
        .insert({
          user_id: user.id,
          course_id: courseId,
        });

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          toast({
            title: "Already Enrolled",
            description: "You are already enrolled in this course",
            variant: "destructive",
          });
        } else {
          throw error;
        }
      } else {
        toast({
          title: "Enrollment Successful",
          description: "You have successfully enrolled in the course!",
        });
        fetchEnrollments(); // Refresh enrollments
      }
    } catch (error) {
      console.error('Error enrolling in course:', error);
      toast({
        title: "Enrollment Failed",
        description: "Failed to enroll in the course. Please try again.",
        variant: "destructive",
      });
    }
  };

  const isEnrolled = (courseId: string) => {
    return enrollments.some(enrollment => enrollment.course_id === courseId);
  };

  const canAccessCourse = (courseTier: string) => {
    if (!user) return false;
    if (courseTier === 'basic') return true;
    return profile?.business_tier === 'premium';
  };

  const handleContinueCourse = (course: any) => {
    const enrollment = enrollments.find(e => e.course_id === course.id);
    setSelectedCourse(course);
    setViewMode('player');
  };

  const handleBackToCourses = () => {
    setViewMode('list');
    setSelectedCourse(null);
    // Refresh enrollments to get updated progress
    if (user) {
      fetchEnrollments();
    }
  };

  if (loading) {
    return <div className="py-12 text-center">Loading courses...</div>;
  }

  const basicCourses = courses.filter(course => course.tier === 'basic');
  const premiumCourses = courses.filter(course => course.tier === 'premium');

  const staticBasicCourses = [
    {
      title: "Foundation Business Skills",
      description: "Essential skills every entrepreneur needs to build a solid business foundation.",
      lessons: 12,
      duration: "4 weeks",
      level: "Beginner",
      topics: ["Business Planning", "Market Research", "Legal Basics", "Team Building"]
    },
    {
      title: "Sales & Marketing for Rapid Growth",
      description: "Proven strategies to accelerate your business growth and customer acquisition.",
      lessons: 15,
      duration: "5 weeks",
      level: "Intermediate",
      topics: ["Digital Marketing", "Sales Funnels", "Customer Retention", "Brand Building"]
    },
    {
      title: "Financial Management & Mindset",
      description: "Master financial planning and develop the entrepreneurial mindset for success.",
      lessons: 10,
      duration: "3 weeks",
      level: "Beginner",
      topics: ["Budgeting", "Cash Flow", "Investment Basics", "Mindset Development"]
    },
    {
      title: "One-on-One Support",
      description: "Personal mentorship sessions tailored to your specific business challenges.",
      lessons: "Unlimited",
      duration: "Ongoing",
      level: "All Levels",
      topics: ["Personal Guidance", "Problem Solving", "Strategy Sessions", "Accountability"]
    }
  ];


  // Show course player if a course is selected
  if (viewMode === 'player' && selectedCourse) {
    const enrollment = enrollments.find(e => e.course_id === selectedCourse.id);
    return (
      <CoursePlayer
        course={selectedCourse}
        enrollment={enrollment}
        onBack={handleBackToCourses}
      />
    );
  }

  return (
    <section id="courses" className="py-12 lg:py-20">
      <div className="container mx-auto px-4">
        <div className="text-center space-y-4 mb-12 lg:mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
            <BookOpen className="h-4 w-4 mr-2 text-primary" />
            <span className="text-primary text-sm font-medium">Course Catalog</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
            Learn from <span className="bg-gradient-gold bg-clip-text text-transparent">Global Experts</span>
          </h2>
          <p className="text-lg lg:text-xl text-muted-foreground max-w-3xl mx-auto">
            Comprehensive courses designed to take your business from startup to scale-up, 
            with tier-based access based on your business valuation.
          </p>
        </div>

        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8 max-w-md mx-auto">
            <TabsTrigger value="basic">Basic Tier</TabsTrigger>
            <TabsTrigger value="premium">Premium Tier</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-6">
            <div className="text-center space-y-2 mb-8">
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                <Star className="h-4 w-4 mr-2 text-primary" />
                <span className="text-primary font-medium">Basic Tier</span>
              </div>
              <h3 className="text-xl lg:text-2xl font-bold text-foreground">Free for Businesses ≤ $500</h3>
              <p className="text-muted-foreground">Perfect for early-stage entrepreneurs</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              {basicCourses.map((course) => (
                <Dialog key={course.id}>
                  <DialogTrigger asChild>
                    <Card className="border-border/50 hover:border-primary/30 transition-all duration-300 cursor-pointer group transform hover:scale-105">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                            {course.title}
                          </h4>
                          <div className="flex gap-2">
                            <Badge variant="secondary">Free</Badge>
                            {isEnrolled(course.id) && (
                              <Badge variant="default" className="bg-green-500">
                                Enrolled
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm text-muted-foreground">{course.description}</p>
                        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                          <span>📚 {course.lessons || 'Unlimited'} lessons</span>
                          <span>⏱️ {course.duration}</span>
                          <span>📊 {course.level}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>{course.title}</DialogTitle>
                      <DialogDescription>{course.description}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <div className="font-semibold">{course.lessons || 'Unlimited'}</div>
                          <div className="text-xs text-muted-foreground">Lessons</div>
                        </div>
                        <div>
                          <div className="font-semibold">{course.duration}</div>
                          <div className="text-xs text-muted-foreground">Duration</div>
                        </div>
                        <div>
                          <div className="font-semibold">{course.level}</div>
                          <div className="text-xs text-muted-foreground">Level</div>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Topics Covered:</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {course.topics.map((topic: string, idx: number) => (
                            <div key={idx} className="flex items-center space-x-2 text-sm">
                              <CheckCircle className="h-3 w-3 text-primary" />
                              <span>{topic}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      {isEnrolled(course.id) ? (
                        <Button 
                          className="w-full bg-green-500 hover:bg-green-600 text-white"
                          onClick={() => handleContinueCourse(course)}
                        >
                          <Play className="h-4 w-4 mr-2" />
                          Continue Course
                        </Button>
                      ) : (
                        <Button 
                          className="w-full bg-primary hover:bg-primary-dark text-white"
                          onClick={() => handleEnrollment(course.id, course.tier)}
                          disabled={!canAccessCourse(course.tier)}
                        >
                          {canAccessCourse(course.tier) ? 'Enroll Now' : 'Login to Enroll'}
                        </Button>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              ))}
            </div>

            <div className="text-center">
              <Button className="bg-primary hover:bg-primary-dark text-white">
                Access All Basic Courses
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="premium" className="space-y-6">
            <div className="text-center space-y-2 mb-8">
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-gold/10 border border-gold/20">
                <Crown className="h-4 w-4 mr-2 text-gold" />
                <span className="text-gold font-medium">Premium Tier</span>
              </div>
              <h3 className="text-xl lg:text-2xl font-bold text-foreground">For Businesses &gt; $500</h3>
              <p className="text-muted-foreground">Advanced strategies for scaling businesses</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {premiumCourses.map((course) => (
                <Dialog key={course.id}>
                  <DialogTrigger asChild>
                    <Card className="border-gold/20 hover:border-gold/40 transition-all duration-300 hover:shadow-gold/20 hover:shadow-lg cursor-pointer group transform hover:scale-105">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <h4 className="font-semibold text-foreground group-hover:text-gold transition-colors">
                            {course.title}
                          </h4>
                          <div className="flex gap-2">
                            <Badge className="bg-gradient-gold text-foreground">Premium</Badge>
                            {isEnrolled(course.id) && (
                              <Badge variant="default" className="bg-green-500">
                                Enrolled
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm text-muted-foreground">{course.description}</p>
                        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                          <span>📚 {course.lessons} lessons</span>
                          <span>⏱️ {course.duration}</span>
                          <span>📊 {course.level}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle className="flex items-center space-x-2">
                        <span>{course.title}</span>
                        <Crown className="h-4 w-4 text-gold" />
                      </DialogTitle>
                      <DialogDescription>{course.description}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <div className="font-semibold">{course.lessons}</div>
                          <div className="text-xs text-muted-foreground">Lessons</div>
                        </div>
                        <div>
                          <div className="font-semibold">{course.duration}</div>
                          <div className="text-xs text-muted-foreground">Duration</div>
                        </div>
                        <div>
                          <div className="font-semibold">{course.level}</div>
                          <div className="text-xs text-muted-foreground">Level</div>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Topics Covered:</h4>
                        <div className="grid grid-cols-1 gap-2">
                          {course.topics.map((topic: string, idx: number) => (
                            <div key={idx} className="flex items-center space-x-2 text-sm">
                              <CheckCircle className="h-3 w-3 text-gold" />
                              <span>{topic}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      {isEnrolled(course.id) ? (
                        <Button 
                          className="w-full bg-green-500 hover:bg-green-600 text-white"
                          onClick={() => handleContinueCourse(course)}
                        >
                          <Play className="h-4 w-4 mr-2" />
                          Continue Course
                        </Button>
                      ) : (
                        <Button 
                          className="w-full bg-gradient-gold hover:opacity-90 text-foreground shadow-gold"
                          onClick={() => handleEnrollment(course.id, course.tier)}
                          disabled={!canAccessCourse(course.tier)}
                        >
                          {canAccessCourse(course.tier) ? 'Enroll Now' : (user ? 'Upgrade Required' : 'Login to Enroll')}
                        </Button>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              ))}
            </div>

            <div className="text-center">
              <Button className="bg-gradient-gold hover:opacity-90 text-foreground shadow-gold">
                Upgrade to Premium Access
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default Courses;