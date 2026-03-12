import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, Shield, UserPlus, FileText, Check, X, Download, Crown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';

interface UserProfile {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  business_tier: string;
  created_at: string;
  company_document_url: string | null;
  company_document_name: string | null;
  company_verification_status: string | null;
  company_verification_notes: string | null;
  university: string | null;
  university_other: string | null;
  age: number | null;
  gender: string | null;
  user_roles?: Array<{
    role: string;
  }>;
}

type UserRole = 'super_admin' | 'admin' | 'instructor' | 'user';

const UserManagement = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [verificationDialogOpen, setVerificationDialogOpen] = useState(false);
  const [tierDialogOpen, setTierDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole>('user');
  const [selectedTier, setSelectedTier] = useState<string>('basic');
  const [verificationNotes, setVerificationNotes] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      // First get all profiles
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      // Then get user roles for each profile
      const usersWithRoles = await Promise.all(
        (profilesData || []).map(async (profile) => {
          const { data: rolesData } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', profile.user_id);

          return {
            ...profile,
            user_roles: rolesData || []
          };
        })
      );

      setUsers(usersWithRoles);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Error",
        description: "Failed to fetch users",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async () => {
    if (!selectedUser) return;

    try {
      // First, delete existing roles for this user
      await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', selectedUser.user_id);

      // Then insert the new role
      const { error } = await supabase
        .from('user_roles')
        .insert({
          user_id: selectedUser.user_id,
          role: selectedRole
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "User role updated successfully"
      });

      setDialogOpen(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (error) {
      console.error('Error updating user role:', error);
      toast({
        title: "Error",
        description: "Failed to update user role",
        variant: "destructive"
      });
    }
  };

  const openRoleDialog = (user: UserProfile) => {
    setSelectedUser(user);
    setSelectedRole(user.user_roles?.[0]?.role as UserRole || 'user');
    setDialogOpen(true);
  };

  const openTierDialog = (user: UserProfile) => {
    setSelectedUser(user);
    setSelectedTier(user.business_tier || 'basic');
    setTierDialogOpen(true);
  };

  const handleTierChange = async () => {
    if (!selectedUser) return;
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ business_tier: selectedTier })
        .eq('user_id', selectedUser.user_id);
      if (error) throw error;
      toast({ title: "Success", description: "User plan updated successfully" });
      setTierDialogOpen(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (error) {
      console.error('Error updating tier:', error);
      toast({ title: "Error", description: "Failed to update user plan", variant: "destructive" });
    }
  };

  const getTierLabel = (tier: string) => {
    switch (tier) {
      case 'premium': return 'PREMIUM ($20/mo)';
      case 'enterprise': return 'ENTERPRISE ($50/mo)';
      default: return 'BASIC (Free)';
    }
  };

  const getUserRole = (user: UserProfile): string => {
    return user.user_roles?.[0]?.role || 'user';
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'default';
      case 'admin':
        return 'secondary';
      case 'instructor':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const getVerificationBadgeVariant = (status: string | null) => {
    switch (status) {
      case 'approved':
        return 'default';
      case 'rejected':
        return 'destructive';
      case 'pending':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const openVerificationDialog = (user: UserProfile) => {
    setSelectedUser(user);
    setVerificationNotes(user.company_verification_notes || '');
    setVerificationDialogOpen(true);
  };

  const handleVerification = async (status: 'approved' | 'rejected') => {
    if (!selectedUser) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          company_verification_status: status,
          company_verification_notes: verificationNotes
        })
        .eq('user_id', selectedUser.user_id);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Company verification ${status} successfully`
      });

      setVerificationDialogOpen(false);
      setSelectedUser(null);
      setVerificationNotes('');
      fetchUsers();
    } catch (error) {
      console.error('Error updating verification:', error);
      toast({
        title: "Error",
        description: "Failed to update verification status",
        variant: "destructive"
      });
    }
  };

  const downloadDocument = async (user: UserProfile) => {
    if (!user.company_document_url) return;

    try {
      const response = await fetch(user.company_document_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = user.company_document_name || 'company-document.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading document:', error);
      toast({
        title: "Error",
        description: "Failed to download document",
        variant: "destructive"
      });
    }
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
                <Users className="h-5 w-5 text-primary" />
                <span>User Management</span>
              </CardTitle>
              <CardDescription>Manage user roles and permissions</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>University</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Verification Status</TableHead>
                <TableHead>Company Document</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">
                    {user.first_name} {user.last_name}
                  </TableCell>
                  <TableCell>
                    {user.university === 'other' ? user.university_other : user.university || '-'}
                  </TableCell>
                  <TableCell>
                    {user.age || '-'}
                  </TableCell>
                  <TableCell>
                    {user.gender || '-'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.business_tier === 'enterprise' ? 'default' : user.business_tier === 'premium' ? 'secondary' : 'outline'}>
                      {getTierLabel(user.business_tier)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getRoleBadgeVariant(getUserRole(user))}>
                      {getUserRole(user).replace('_', ' ').toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getVerificationBadgeVariant(user.company_verification_status)}>
                      {user.company_verification_status?.toUpperCase() || 'NOT SET'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {user.company_document_url ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => downloadDocument(user)}
                        className="flex items-center space-x-1"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download</span>
                      </Button>
                    ) : (
                      <span className="text-muted-foreground text-sm">No document</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {new Date(user.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openRoleDialog(user)}
                        className="flex items-center space-x-1"
                      >
                        <Shield className="h-4 w-4" />
                        <span>Role</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openTierDialog(user)}
                        className="flex items-center space-x-1"
                      >
                        <Crown className="h-4 w-4" />
                        <span>Plan</span>
                      </Button>
                      {user.company_document_url && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openVerificationDialog(user)}
                          className="flex items-center space-x-1"
                        >
                          <FileText className="h-4 w-4" />
                          <span>Verify</span>
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {users.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No users found.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change User Role</DialogTitle>
            <DialogDescription>
              Update the role for {selectedUser?.first_name} {selectedUser?.last_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label htmlFor="role" className="text-sm font-medium">
                Select Role
              </label>
              <Select value={selectedRole} onValueChange={(value) => setSelectedRole(value as UserRole)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="instructor">Instructor</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleRoleChange} className="bg-gradient-primary text-primary-foreground">
                Update Role
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={tierDialogOpen} onOpenChange={setTierDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change User Plan</DialogTitle>
            <DialogDescription>
              Update the plan for {selectedUser?.first_name} {selectedUser?.last_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Select Plan</label>
              <Select value={selectedTier} onValueChange={setSelectedTier}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="basic">Basic (Free)</SelectItem>
                  <SelectItem value="premium">Premium ($20/mo)</SelectItem>
                  <SelectItem value="enterprise">Enterprise ($50/mo)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setTierDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleTierChange} className="bg-gradient-primary text-primary-foreground">Update Plan</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={verificationDialogOpen} onOpenChange={setVerificationDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Company Verification</DialogTitle>
            <DialogDescription>
              Review and verify company profile for {selectedUser?.first_name} {selectedUser?.last_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label htmlFor="verificationNotes" className="text-sm font-medium">
                Verification Notes
              </label>
              <Textarea
                id="verificationNotes"
                placeholder="Add notes about the verification decision..."
                value={verificationNotes}
                onChange={(e) => setVerificationNotes(e.target.value)}
                rows={4}
              />
            </div>
            {selectedUser?.company_document_url && (
              <div>
                <Button
                  variant="outline"
                  onClick={() => downloadDocument(selectedUser)}
                  className="flex items-center space-x-2"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Company Document</span>
                </Button>
              </div>
            )}
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setVerificationDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={() => handleVerification('rejected')}
                className="flex items-center space-x-1"
              >
                <X className="h-4 w-4" />
                <span>Reject</span>
              </Button>
              <Button 
                onClick={() => handleVerification('approved')}
                className="bg-gradient-primary text-primary-foreground flex items-center space-x-1"
              >
                <Check className="h-4 w-4" />
                <span>Approve</span>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UserManagement;