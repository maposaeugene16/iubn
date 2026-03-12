import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Mail, Lock, Eye, EyeOff, UserPlus, Upload, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

interface LoginModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const LoginModal = ({ open, onOpenChange }: LoginModalProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signupData, setSignupData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    businessTier: "",
    university: "",
    universityOther: "",
    age: "",
    gender: ""
  });
  const [companyDocument, setCompanyDocument] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const { toast } = useToast();
  const { signIn, signUp } = useAuth();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast({
          title: "Invalid File Type",
          description: "Please upload a PDF file only.",
          variant: "destructive"
        });
        return;
      }
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast({
          title: "File Too Large",
          description: "Please upload a file smaller than 10MB.",
          variant: "destructive"
        });
        return;
      }
      setCompanyDocument(file);
    }
  };

  const uploadCompanyDocument = async (userId: string, file: File) => {
    const fileName = `${userId}/${Date.now()}-${file.name}`;
    
    const { error: uploadError } = await supabase.storage
      .from('company-documents')
      .upload(fileName, file);
    
    if (uploadError) {
      throw new Error(`Upload failed: ${uploadError.message}`);
    }
    
    const { data: { publicUrl } } = supabase.storage
      .from('company-documents')
      .getPublicUrl(fileName);
    
    return { url: publicUrl, fileName: file.name };
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
        redirectTo: `${window.location.origin}/`,
      });
      
      if (error) {
        toast({
          title: "Reset Failed",
          description: error.message,
          variant: "destructive"
        });
        return;
      }
      
      toast({
        title: "Check Your Email",
        description: "We've sent you a password reset link. Please check your email.",
      });
      setShowResetPassword(false);
      setResetEmail("");
    } catch (error: any) {
      toast({
        title: "Reset Failed",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const { error } = await signIn(loginEmail, loginPassword);
      
      if (error) {
        toast({
          title: "Login Failed",
          description: error.message || "Invalid email or password.",
          variant: "destructive"
        });
        return;
      }
      
      toast({
        title: "Login Successful!",
        description: "Welcome back to IUBN.",
      });
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setIsUploading(true);
    
    try {
      // First create the user account
      const { error: signupError } = await signUp(signupData.email, signupData.password, {
        first_name: signupData.firstName,
        last_name: signupData.lastName,
        business_tier: signupData.businessTier,
        university: signupData.university,
        university_other: signupData.university === 'other' ? signupData.universityOther : null,
        age: signupData.age ? parseInt(signupData.age) : null,
        gender: signupData.gender
      });
      
      if (signupError) {
        toast({
          title: "Signup Failed",
          description: signupError.message || "Unable to create account.",
          variant: "destructive"
        });
        return;
      }

      // Get the current session to get the user ID
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user && companyDocument) {
        try {
          // Upload company document
          const documentData = await uploadCompanyDocument(session.user.id, companyDocument);
          
          // Update profile with document information
          const { error: updateError } = await supabase
            .from('profiles')
            .update({
              company_document_url: documentData.url,
              company_document_name: documentData.fileName,
              company_verification_status: 'pending'
            })
            .eq('user_id', session.user.id);

          if (updateError) {
            console.error('Error updating profile with document:', updateError);
            toast({
              title: "Document Upload Warning",
              description: "Account created but document upload failed. You can upload it later from your profile.",
              variant: "destructive"
            });
          }
        } catch (uploadError: any) {
          console.error('Document upload error:', uploadError);
          toast({
            title: "Document Upload Warning",
            description: "Account created but document upload failed. You can upload it later from your profile.",
            variant: "destructive"
          });
        }
      }
      
      toast({
        title: "Account Created!",
        description: companyDocument 
          ? "Welcome to IUBN. Your company document has been uploaded for verification." 
          : "Welcome to IUBN. Please check your email to verify your account.",
      });
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: "Signup Failed",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">Welcome to IUBN</DialogTitle>
          <DialogDescription className="text-center">
            Join thousands of student entrepreneurs worldwide
          </DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login" className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span>Login</span>
            </TabsTrigger>
            <TabsTrigger value="signup" className="flex items-center space-x-2">
              <UserPlus className="h-4 w-4" />
              <span>Sign Up</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="login">
            <Card className="border-0 shadow-none">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">
                  {showResetPassword ? "Reset Password" : "Sign In"}
                </CardTitle>
                <CardDescription>
                  {showResetPassword 
                    ? "Enter your email to receive a password reset link"
                    : "Access your IUBN dashboard and continue your journey"
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                {showResetPassword ? (
                  <form onSubmit={handleResetPassword} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="resetEmail">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="resetEmail"
                          type="email"
                          placeholder="mapseujers@gmail.com"
                          className="pl-10"
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    
                    <Button 
                      type="submit" 
                      className="w-full bg-gradient-primary hover:opacity-90 text-white"
                      disabled={isLoading}
                    >
                      {isLoading ? "Sending..." : "Send Reset Link"}
                    </Button>
                    
                    <div className="text-center">
                      <button 
                        type="button"
                        onClick={() => setShowResetPassword(false)}
                        className="text-sm text-primary hover:underline"
                      >
                        Back to Sign In
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="mapseujers@gmail.com"
                          className="pl-10"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                         <Input
                           id="password"
                           type={showPassword ? "text" : "password"}
                           placeholder="••••••••"
                           className="pl-10 pr-10"
                           value={loginPassword}
                           onChange={(e) => setLoginPassword(e.target.value)}
                           required
                         />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          )}
                        </button>
                      </div>
                    </div>
                    
                    <Button 
                      type="submit" 
                      className="w-full bg-gradient-primary hover:opacity-90 text-white"
                      disabled={isLoading}
                    >
                      {isLoading ? "Signing In..." : "Sign In"}
                    </Button>
                    
                    <div className="text-center">
                      <button 
                        type="button"
                        onClick={() => setShowResetPassword(true)}
                        className="text-sm text-primary hover:underline"
                      >
                        Forgot your password?
                      </button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="signup">
            <Card className="border-0 shadow-none">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Create Account</CardTitle>
                <CardDescription>
                  Start your global business journey today
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                       <Input
                         id="firstName"
                         placeholder="Eugene"
                         value={signupData.firstName}
                         onChange={(e) => setSignupData({...signupData, firstName: e.target.value})}
                         required
                       />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                       <Input
                         id="lastName"
                         placeholder="Maposa"
                         value={signupData.lastName}
                         onChange={(e) => setSignupData({...signupData, lastName: e.target.value})}
                         required
                       />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signupEmail">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                       <Input
                         id="signupEmail"
                         type="email"
                         placeholder="mapseujers@gmail.com"
                         className="pl-10"
                         value={signupData.email}
                         onChange={(e) => setSignupData({...signupData, email: e.target.value})}
                         required
                       />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signupPassword">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                       <Input
                         id="signupPassword"
                         type={showPassword ? "text" : "password"}
                         placeholder="••••••••"
                         className="pl-10 pr-10"
                         value={signupData.password}
                         onChange={(e) => setSignupData({...signupData, password: e.target.value})}
                         required
                       />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="businessTier">Membership Plan</Label>
                     <select 
                       id="businessTier"
                       className="w-full p-3 border border-border rounded-md focus:border-primary focus:outline-none bg-background"
                       value={signupData.businessTier}
                       onChange={(e) => setSignupData({...signupData, businessTier: e.target.value})}
                       required
                     >
                        <option value="">Select your plan</option>
                        <option value="basic">Basic Plan (Free)</option>
                        <option value="premium">Premium Plan ($50/mo)</option>
                        <option value="enterprise">Enterprise ($10K+)</option>
                    </select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="university">University</Label>
                    <select 
                      id="university"
                      className="w-full p-3 border border-border rounded-md focus:border-primary focus:outline-none bg-background"
                      value={signupData.university}
                      onChange={(e) => setSignupData({...signupData, university: e.target.value})}
                      required
                    >
                      <option value="">Select your university</option>
                      <option value="University of Zimbabwe">University of Zimbabwe</option>
                      <option value="National University of Science and Technology">National University of Science and Technology</option>
                      <option value="Midlands State University">Midlands State University</option>
                      <option value="Great Zimbabwe University">Great Zimbabwe University</option>
                      <option value="Chinhoyi University of Technology">Chinhoyi University of Technology</option>
                      <option value="Lupane State University">Lupane State University</option>
                      <option value="Harare Institute of Technology">Harare Institute of Technology</option>
                      <option value="Women's University in Africa">Women's University in Africa</option>
                      <option value="Zimbabwe Open University">Zimbabwe Open University</option>
                      <option value="Africa University">Africa University</option>
                      <option value="other">Other (specify below)</option>
                    </select>
                  </div>

                  {signupData.university === 'other' && (
                    <div className="space-y-2">
                      <Label htmlFor="universityOther">Specify University</Label>
                      <Input
                        id="universityOther"
                        placeholder="Enter your university name"
                        value={signupData.universityOther}
                        onChange={(e) => setSignupData({...signupData, universityOther: e.target.value})}
                        required
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="age">Age</Label>
                      <Input
                        id="age"
                        type="number"
                        min="16"
                        max="100"
                        placeholder="e.g., 21"
                        value={signupData.age}
                        onChange={(e) => setSignupData({...signupData, age: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gender">Gender</Label>
                      <select 
                        id="gender"
                        className="w-full p-3 border border-border rounded-md focus:border-primary focus:outline-none bg-background"
                        value={signupData.gender}
                        onChange={(e) => setSignupData({...signupData, gender: e.target.value})}
                        required
                      >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                        <option value="Prefer not to say">Prefer not to say</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="companyDocument">Company Profile Document</Label>
                    <div className="relative">
                      <input
                        id="companyDocument"
                        type="file"
                        accept=".pdf"
                        onChange={handleFileUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <div className="flex items-center justify-center w-full h-12 border border-border rounded-md bg-background hover:bg-accent/50 transition-colors cursor-pointer">
                        <div className="flex items-center space-x-2 text-muted-foreground">
                          {companyDocument ? (
                            <>
                              <FileText className="h-4 w-4" />
                              <span className="text-sm">{companyDocument.name}</span>
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4" />
                              <span className="text-sm">Upload Company Profile (PDF)</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Upload your company profile document for verification (Optional, PDF only, max 10MB)
                    </p>
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-primary hover:opacity-90 text-white"
                    disabled={isLoading}
                  >
                    {isLoading ? "Creating Account..." : "Create Account"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default LoginModal;