import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { 
  ArrowLeft, 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  CheckCircle, 
  BookOpen,
  Clock,
  Trophy,
  Star
} from "lucide-react";

interface CoursePlayerProps {
  course: any;
  enrollment: any;
  onBack: () => void;
}

const CoursePlayer = ({ course, enrollment, onBack }: CoursePlayerProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentLesson, setCurrentLesson] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(enrollment?.progress || 0);

  // Generate lesson content based on course topics
  const generateLessons = () => {
    if (!course.topics || course.topics.length === 0) return [];
    
    const lessons = [];
    const topicsPerLesson = Math.ceil(course.topics.length / (course.lessons || course.topics.length));
    
    for (let i = 0; i < (course.lessons || course.topics.length); i++) {
      const lessonTopics = course.topics.slice(i * topicsPerLesson, (i + 1) * topicsPerLesson);
      lessons.push({
        id: i + 1,
        title: `Lesson ${i + 1}: ${lessonTopics[0] || 'Course Content'}`,
        duration: "15-20 min",
        topics: lessonTopics,
        description: `Learn about ${lessonTopics.join(", ").toLowerCase()} and apply these concepts to your business.`,
        completed: i + 1 <= Math.floor(progress / 100 * (course.lessons || course.topics.length))
      });
    }
    return lessons;
  };

  const lessons = generateLessons();
  const totalLessons = lessons.length;
  const completedLessons = lessons.filter(lesson => lesson.completed).length;
  const progressPercentage = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

  const updateProgress = async (newProgress: number) => {
    if (!user || !enrollment) return;

    try {
      const { error } = await supabase
        .from('course_enrollments')
        .update({ progress: newProgress })
        .eq('id', enrollment.id);

      if (error) throw error;
      
      setProgress(newProgress);
      
      if (newProgress === 100) {
        await supabase
          .from('course_enrollments')
          .update({ completed_at: new Date().toISOString() })
          .eq('id', enrollment.id);
        
        toast({
          title: "Course Completed! 🎉",
          description: "Congratulations on completing the course!",
        });
      }
    } catch (error) {
      console.error('Error updating progress:', error);
      toast({
        title: "Error",
        description: "Failed to update progress",
        variant: "destructive",
      });
    }
  };

  const markLessonComplete = () => {
    if (currentLesson <= totalLessons) {
      const newProgress = Math.floor((currentLesson / totalLessons) * 100);
      updateProgress(newProgress);
      
      toast({
        title: "Lesson Completed",
        description: `Lesson ${currentLesson} marked as complete!`,
      });
    }
  };

  const nextLesson = () => {
    if (currentLesson < totalLessons) {
      setCurrentLesson(currentLesson + 1);
      setIsPlaying(false);
    }
  };

  const previousLesson = () => {
    if (currentLesson > 1) {
      setCurrentLesson(currentLesson - 1);
      setIsPlaying(false);
    }
  };

  const currentLessonData = lessons[currentLesson - 1];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button 
            variant="outline" 
            onClick={onBack}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Courses</span>
          </Button>
          
          <div className="flex items-center space-x-4">
            <Badge variant="secondary" className="flex items-center space-x-1">
              <Trophy className="h-3 w-3" />
              <span>{course.level}</span>
            </Badge>
            <Badge variant="outline" className="flex items-center space-x-1">
              <BookOpen className="h-3 w-3" />
              <span>{completedLessons}/{totalLessons} Lessons</span>
            </Badge>
          </div>
        </div>

        {/* Course Info */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">{course.title}</h1>
          <p className="text-muted-foreground mb-4">{course.description}</p>
          
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <span className="flex items-center space-x-1">
                <Clock className="h-4 w-4" />
                <span>{course.duration}</span>
              </span>
              <span className="flex items-center space-x-1">
                <Star className="h-4 w-4" />
                <span>{course.tier === 'premium' ? 'Premium' : 'Basic'} Tier</span>
              </span>
            </div>
            <div className="text-sm font-medium">
              {Math.round(progressPercentage)}% Complete
            </div>
          </div>
          
          <Progress value={progressPercentage} className="h-2" />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{currentLessonData?.title}</span>
                  <Badge variant={currentLessonData?.completed ? "default" : "secondary"}>
                    {currentLessonData?.completed ? "Completed" : "In Progress"}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Video Player Placeholder */}
                <div className="aspect-video bg-muted rounded-lg flex items-center justify-center relative">
                  <div className="text-center space-y-4">
                    <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto">
                      {isPlaying ? (
                        <Pause className="h-8 w-8 text-primary" />
                      ) : (
                        <Play className="h-8 w-8 text-primary" />
                      )}
                    </div>
                    <div>
                      <p className="text-lg font-medium">{currentLessonData?.title}</p>
                      <p className="text-sm text-muted-foreground">{currentLessonData?.duration}</p>
                    </div>
                  </div>
                  
                  <Button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="absolute inset-0 w-full h-full bg-transparent hover:bg-black/10 text-transparent"
                    variant="ghost"
                  >
                    Play
                  </Button>
                </div>

                {/* Lesson Controls */}
                <div className="flex items-center justify-between">
                  <Button
                    variant="outline"
                    onClick={previousLesson}
                    disabled={currentLesson === 1}
                    className="flex items-center space-x-2"
                  >
                    <SkipBack className="h-4 w-4" />
                    <span>Previous</span>
                  </Button>

                  <Button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="flex items-center space-x-2"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-4 w-4" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" />
                        <span>Play</span>
                      </>
                    )}
                  </Button>

                  <Button
                    variant="outline"
                    onClick={nextLesson}
                    disabled={currentLesson === totalLessons}
                    className="flex items-center space-x-2"
                  >
                    <span>Next</span>
                    <SkipForward className="h-4 w-4" />
                  </Button>
                </div>

                {/* Lesson Content */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Lesson Overview</h3>
                  <p className="text-muted-foreground">{currentLessonData?.description}</p>
                  
                  <div>
                    <h4 className="font-medium mb-2">Topics Covered:</h4>
                    <div className="grid gap-2">
                      {currentLessonData?.topics.map((topic: string, idx: number) => (
                        <div key={idx} className="flex items-center space-x-2 text-sm">
                          <CheckCircle className="h-3 w-3 text-primary" />
                          <span>{topic}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {!currentLessonData?.completed && (
                    <Button
                      onClick={markLessonComplete}
                      className="w-full bg-green-500 hover:bg-green-600 text-white"
                    >
                      Mark Lesson Complete
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - Lesson List */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Course Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {Math.round(progressPercentage)}%
                    </div>
                    <p className="text-sm text-muted-foreground">Complete</p>
                  </div>
                  <Progress value={progressPercentage} className="h-2" />
                  <p className="text-sm text-center text-muted-foreground">
                    {completedLessons} of {totalLessons} lessons completed
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Lessons</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {lessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      currentLesson === lesson.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => setCurrentLesson(lesson.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                          lesson.completed 
                            ? 'bg-green-500 text-white' 
                            : currentLesson === lesson.id
                            ? 'bg-primary text-white'
                            : 'bg-muted text-muted-foreground'
                        }`}>
                          {lesson.completed ? (
                            <CheckCircle className="h-3 w-3" />
                          ) : (
                            lesson.id
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{lesson.title}</p>
                          <p className="text-xs text-muted-foreground">{lesson.duration}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoursePlayer;