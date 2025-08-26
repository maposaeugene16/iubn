import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Edit, Trash2, Video, CheckCircle, XCircle, Upload, Link2, Play, Download } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Lesson {
  id: string;
  course_id: string;
  title: string;
  description: string;
  video_url: string;
  video_file_url: string;
  video_file_name: string;
  video_file_size: number;
  content: string;
  order_index: number;
  duration_minutes: number;
  is_published: boolean;
  created_at: string;
  courses?: {
    title: string;
  };
}

interface Course {
  id: string;
  title: string;
}

const LessonManagement = () => {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    course_id: '',
    title: '',
    description: '',
    video_url: '',
    video_file_url: '',
    video_file_name: '',
    video_file_size: 0,
    content: '',
    order_index: 1,
    duration_minutes: 0,
    is_published: false
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchLessons();
    fetchCourses();
  }, []);

  const fetchLessons = async () => {
    try {
      const { data, error } = await supabase
        .from('lessons')
        .select(`
          *,
          courses (
            title
          )
        `)
        .order('course_id')
        .order('order_index');

      if (error) throw error;
      setLessons(data || []);
    } catch (error) {
      console.error('Error fetching lessons:', error);
      toast({
        title: "Error",
        description: "Failed to fetch lessons",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('id, title')
        .order('title');

      if (error) throw error;
      setCourses(data || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const lessonData = {
        course_id: formData.course_id,
        title: formData.title,
        description: formData.description,
        video_url: formData.video_url,
        video_file_url: formData.video_file_url,
        video_file_name: formData.video_file_name,
        video_file_size: formData.video_file_size,
        content: formData.content,
        order_index: formData.order_index,
        duration_minutes: formData.duration_minutes,
        is_published: formData.is_published
      };

      if (editingLesson) {
        const { error } = await supabase
          .from('lessons')
          .update(lessonData)
          .eq('id', editingLesson.id);

        if (error) throw error;
        toast({
          title: "Success",
          description: "Lesson updated successfully"
        });
      } else {
        const { error } = await supabase
          .from('lessons')
          .insert([lessonData]);

        if (error) throw error;
        toast({
          title: "Success",
          description: "Lesson created successfully"
        });
      }

      setDialogOpen(false);
      setEditingLesson(null);
      resetForm();
      fetchLessons();
    } catch (error) {
      console.error('Error saving lesson:', error);
      toast({
        title: "Error",
        description: "Failed to save lesson",
        variant: "destructive"
      });
    }
  };

  const resetForm = () => {
    setFormData({
      course_id: '',
      title: '',
      description: '',
      video_url: '',
      video_file_url: '',
      video_file_name: '',
      video_file_size: 0,
      content: '',
      order_index: 1,
      duration_minutes: 0,
      is_published: false
    });
  };

  const handleEdit = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setFormData({
      course_id: lesson.course_id,
      title: lesson.title,
      description: lesson.description || '',
      video_url: lesson.video_url || '',
      video_file_url: lesson.video_file_url || '',
      video_file_name: lesson.video_file_name || '',
      video_file_size: lesson.video_file_size || 0,
      content: lesson.content || '',
      order_index: lesson.order_index,
      duration_minutes: lesson.duration_minutes || 0,
      is_published: lesson.is_published
    });
    setDialogOpen(true);
  };

  const handleDelete = async (lessonId: string) => {
    if (!confirm('Are you sure you want to delete this lesson?')) return;

    try {
      const { error } = await supabase
        .from('lessons')
        .delete()
        .eq('id', lessonId);

      if (error) throw error;
      toast({
        title: "Success",
        description: "Lesson deleted successfully"
      });
      fetchLessons();
    } catch (error) {
      console.error('Error deleting lesson:', error);
      toast({
        title: "Error",
        description: "Failed to delete lesson",
        variant: "destructive"
      });
    }
  };

  const togglePublished = async (lesson: Lesson) => {
    try {
      const { error } = await supabase
        .from('lessons')
        .update({ is_published: !lesson.is_published })
        .eq('id', lesson.id);

      if (error) throw error;
      toast({
        title: "Success",
        description: `Lesson ${!lesson.is_published ? 'published' : 'unpublished'} successfully`
      });
      fetchLessons();
    } catch (error) {
      console.error('Error updating lesson:', error);
      toast({
        title: "Error",
        description: "Failed to update lesson",
        variant: "destructive"
      });
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/mov', 'video/avi'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload a video file (MP4, WebM, OGG, MOV, AVI)",
        variant: "destructive"
      });
      return;
    }

    // Validate file size (100MB limit)
    const maxSize = 100 * 1024 * 1024; // 100MB
    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Please upload a video smaller than 100MB",
        variant: "destructive"
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `lesson-videos/${fileName}`;

      // Upload file to Supabase Storage
      const { data, error } = await supabase.storage
        .from('lesson-videos')
        .upload(filePath, file);

      if (error) throw error;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('lesson-videos')
        .getPublicUrl(filePath);

      setFormData({
        ...formData,
        video_file_url: publicUrl,
        video_file_name: file.name,
        video_file_size: file.size
      });

      toast({
        title: "Upload successful",
        description: "Video uploaded successfully"
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: "Failed to upload video. Please try again.",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const removeUploadedVideo = async () => {
    if (formData.video_file_url) {
      try {
        // Extract file path from URL
        const url = new URL(formData.video_file_url);
        const pathParts = url.pathname.split('/');
        const filePath = pathParts.slice(-2).join('/'); // Get 'lesson-videos/filename'

        await supabase.storage.from('lesson-videos').remove([filePath]);
        
        setFormData({
          ...formData,
          video_file_url: '',
          video_file_name: '',
          video_file_size: 0
        });

        toast({
          title: "Video removed",
          description: "Uploaded video has been removed"
        });
      } catch (error) {
        console.error('Error removing video:', error);
      }
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-muted rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-elegant">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Video className="h-5 w-5 text-primary" />
                <span>Lesson Management</span>
              </CardTitle>
              <CardDescription>Create and manage course lessons</CardDescription>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  className="bg-gradient-primary text-primary-foreground"
                  onClick={resetForm}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Lesson
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingLesson ? 'Edit Lesson' : 'Create New Lesson'}
                  </DialogTitle>
                  <DialogDescription>
                    {editingLesson ? 'Update lesson information' : 'Add a new lesson to a course'}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="course_id">Course</Label>
                      <Select value={formData.course_id} onValueChange={(value) => setFormData({ ...formData, course_id: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select course" />
                        </SelectTrigger>
                        <SelectContent>
                          {courses.map((course) => (
                            <SelectItem key={course.id} value={course.id}>
                              {course.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="title">Lesson Title</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label>Video Source</Label>
                    <Tabs defaultValue="url" className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="url" className="flex items-center space-x-2">
                          <Link2 className="h-4 w-4" />
                          <span>Video URL</span>
                        </TabsTrigger>
                        <TabsTrigger value="upload" className="flex items-center space-x-2">
                          <Upload className="h-4 w-4" />
                          <span>Upload Video</span>
                        </TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="url" className="space-y-2">
                        <Input
                          placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                          value={formData.video_url}
                          onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                        />
                        <p className="text-sm text-muted-foreground">
                          Supports YouTube, Vimeo, and direct video links
                        </p>
                      </TabsContent>
                      
                      <TabsContent value="upload" className="space-y-4">
                        <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
                          {!formData.video_file_url ? (
                            <div className="text-center">
                              <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                              <p className="text-sm text-muted-foreground mb-4">
                                Upload a video file (MP4, WebM, OGG, MOV, AVI)
                              </p>
                              <p className="text-xs text-muted-foreground mb-4">
                                Maximum file size: 100MB
                              </p>
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploading}
                              >
                                {uploading ? 'Uploading...' : 'Choose Video File'}
                              </Button>
                              <input
                                ref={fileInputRef}
                                type="file"
                                accept="video/*"
                                onChange={handleFileUpload}
                                className="hidden"
                              />
                              {uploading && (
                                <div className="mt-4">
                                  <div className="w-full bg-muted rounded-full h-2">
                                    <div 
                                      className="bg-primary h-2 rounded-full transition-all duration-300"
                                      style={{ width: `${uploadProgress}%` }}
                                    ></div>
                                  </div>
                                  <p className="text-sm text-muted-foreground mt-2">
                                    {Math.round(uploadProgress)}% uploaded
                                  </p>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="text-center">
                              <Video className="h-12 w-12 text-primary mx-auto mb-4" />
                              <p className="font-medium mb-2">{formData.video_file_name}</p>
                              <p className="text-sm text-muted-foreground mb-4">
                                {formatFileSize(formData.video_file_size)}
                              </p>
                              <div className="flex justify-center space-x-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => window.open(formData.video_file_url, '_blank')}
                                >
                                  <Play className="h-4 w-4 mr-2" />
                                  Preview
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={removeUploadedVideo}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Remove
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>

                  <div>
                    <Label htmlFor="content">Lesson Content</Label>
                    <Textarea
                      id="content"
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      rows={5}
                      placeholder="Detailed lesson content, notes, and materials..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="order_index">Order Index</Label>
                      <Input
                        id="order_index"
                        type="number"
                        value={formData.order_index}
                        onChange={(e) => setFormData({ ...formData, order_index: parseInt(e.target.value) || 1 })}
                        min="1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="duration_minutes">Duration (minutes)</Label>
                      <Input
                        id="duration_minutes"
                        type="number"
                        value={formData.duration_minutes}
                        onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) || 0 })}
                        min="0"
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is_published"
                      checked={formData.is_published}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
                    />
                    <Label htmlFor="is_published">Published</Label>
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" className="bg-gradient-primary text-primary-foreground">
                      {editingLesson ? 'Update' : 'Create'} Lesson
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Video Source</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lessons.map((lesson) => (
                <TableRow key={lesson.id}>
                  <TableCell className="font-medium">{lesson.title}</TableCell>
                  <TableCell>{lesson.courses?.title}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {lesson.video_file_url && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-primary/10 text-primary">
                          <Upload className="h-3 w-3 mr-1" />
                          Uploaded
                        </span>
                      )}
                      {lesson.video_url && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-secondary/10 text-secondary-foreground">
                          <Link2 className="h-3 w-3 mr-1" />
                          External
                        </span>
                      )}
                      {!lesson.video_url && !lesson.video_file_url && (
                        <span className="text-muted-foreground text-xs">No video</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{lesson.order_index}</TableCell>
                  <TableCell>{lesson.duration_minutes} min</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => togglePublished(lesson)}
                      className={lesson.is_published ? 'text-green-600' : 'text-yellow-600'}
                    >
                      {lesson.is_published ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        <XCircle className="h-4 w-4" />
                      )}
                    </Button>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(lesson)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(lesson.id)}
                        className="text-destructive hover:text-destructive-foreground hover:bg-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {lessons.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No lessons found. Create your first lesson!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default LessonManagement;