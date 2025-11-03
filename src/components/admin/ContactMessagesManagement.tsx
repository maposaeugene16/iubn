import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Mail, MessageSquare, Trash2, Eye, Archive, Send } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface ContactMessage {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  business_tier: string;
  message: string;
  status: 'new' | 'read' | 'replied' | 'archived';
  created_at: string;
}

export const ContactMessagesManagement = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isReplyDialogOpen, setIsReplyDialogOpen] = useState(false);
  const [replyMessage, setReplyMessage] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMessages((data as ContactMessage[]) || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to fetch contact messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('contact_messages_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'contact_messages'
        },
        () => {
          fetchMessages();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const updateMessageStatus = async (id: string, status: ContactMessage['status']) => {
    try {
      const { error } = await supabase
        .from('contact_messages')
        .update({ status })
        .eq('id', id);

      if (error) throw error;
      toast.success(`Message marked as ${status}`);
      fetchMessages();
    } catch (error) {
      console.error('Error updating message:', error);
      toast.error('Failed to update message status');
    }
  };

  const deleteMessage = async (id: string) => {
    if (!confirm('Are you sure you want to delete this message?')) return;

    try {
      const { error } = await supabase
        .from('contact_messages')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Message deleted successfully');
      fetchMessages();
    } catch (error) {
      console.error('Error deleting message:', error);
      toast.error('Failed to delete message');
    }
  };

  const viewMessage = (message: ContactMessage) => {
    setSelectedMessage(message);
    setIsDialogOpen(true);
    if (message.status === 'new') {
      updateMessageStatus(message.id, 'read');
    }
  };

  const openReplyDialog = (message: ContactMessage) => {
    setSelectedMessage(message);
    setReplyMessage('');
    setIsReplyDialogOpen(true);
  };

  const sendReply = async () => {
    if (!selectedMessage || !replyMessage.trim()) {
      toast.error('Please enter a reply message');
      return;
    }

    try {
      setIsSendingReply(true);

      const response = await supabase.functions.invoke('send-reply-email', {
        body: {
          customerEmail: selectedMessage.email,
          customerName: `${selectedMessage.first_name} ${selectedMessage.last_name}`,
          replyMessage: replyMessage.trim(),
          originalMessage: selectedMessage.message,
        },
      });

      if (response.error) throw response.error;

      await updateMessageStatus(selectedMessage.id, 'replied');
      
      toast.success('Reply sent successfully!');
      setIsReplyDialogOpen(false);
      setReplyMessage('');
      setSelectedMessage(null);
    } catch (error) {
      console.error('Error sending reply:', error);
      toast.error('Failed to send reply');
    } finally {
      setIsSendingReply(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusColors = {
      new: 'bg-blue-500',
      read: 'bg-yellow-500',
      replied: 'bg-green-500',
      archived: 'bg-gray-500',
    };
    return (
      <Badge className={statusColors[status as keyof typeof statusColors]}>
        {status}
      </Badge>
    );
  };

  const getTierBadge = (tier: string) => {
    const tierColors = {
      basic: 'bg-slate-500',
      premium: 'bg-purple-500',
      enterprise: 'bg-gold',
    };
    return (
      <Badge className={tierColors[tier as keyof typeof tierColors]}>
        {tier}
      </Badge>
    );
  };

  if (loading) {
    return <div>Loading contact messages...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-6 w-6" />
        <h2 className="text-2xl font-bold">Contact Messages</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Messages ({messages.length})</CardTitle>
          <CardDescription>
            Manage contact form submissions from your website
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Tier</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {messages.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      No contact messages yet
                    </TableCell>
                  </TableRow>
                ) : (
                  messages.map((message) => (
                    <TableRow key={message.id}>
                      <TableCell className="font-medium">
                        {message.first_name} {message.last_name}
                      </TableCell>
                      <TableCell>{message.email}</TableCell>
                      <TableCell>{getTierBadge(message.business_tier)}</TableCell>
                      <TableCell>{getStatusBadge(message.status)}</TableCell>
                      <TableCell>
                        {new Date(message.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => viewMessage(message)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {message.status !== 'replied' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openReplyDialog(message)}
                              title="Reply to message"
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                          )}
                          {message.status !== 'archived' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateMessageStatus(message.id, 'archived')}
                            >
                              <Archive className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => deleteMessage(message.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Message Details</DialogTitle>
            <DialogDescription>
              Contact form submission from {selectedMessage?.first_name} {selectedMessage?.last_name}
            </DialogDescription>
          </DialogHeader>
          {selectedMessage && (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-1">Contact Information</h4>
                <p className="text-sm text-muted-foreground">
                  Name: {selectedMessage.first_name} {selectedMessage.last_name}
                </p>
                <p className="text-sm text-muted-foreground">
                  Email: <a href={`mailto:${selectedMessage.email}`} className="text-primary hover:underline">
                    {selectedMessage.email}
                  </a>
                </p>
                <p className="text-sm text-muted-foreground">
                  Business Tier: {getTierBadge(selectedMessage.business_tier)}
                </p>
                <p className="text-sm text-muted-foreground">
                  Status: {getStatusBadge(selectedMessage.status)}
                </p>
                <p className="text-sm text-muted-foreground">
                  Date: {new Date(selectedMessage.created_at).toLocaleString()}
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Message</h4>
                <div className="p-4 bg-muted rounded-md">
                  <p className="text-sm whitespace-pre-wrap">{selectedMessage.message}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    setIsDialogOpen(false);
                    openReplyDialog(selectedMessage);
                  }}
                >
                  <Send className="h-4 w-4 mr-2" />
                  Reply
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    updateMessageStatus(selectedMessage.id, 'replied');
                    setIsDialogOpen(false);
                  }}
                >
                  Mark as Replied
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    updateMessageStatus(selectedMessage.id, 'archived');
                    setIsDialogOpen(false);
                  }}
                >
                  Archive
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isReplyDialogOpen} onOpenChange={setIsReplyDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Reply to Message</DialogTitle>
            <DialogDescription>
              Compose a reply to {selectedMessage?.first_name} {selectedMessage?.last_name} ({selectedMessage?.email})
            </DialogDescription>
          </DialogHeader>
          {selectedMessage && (
            <div className="space-y-4">
              <div className="p-4 bg-muted rounded-md">
                <h4 className="font-semibold mb-2 text-sm">Original Message:</h4>
                <p className="text-sm whitespace-pre-wrap text-muted-foreground">{selectedMessage.message}</p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="reply">Your Reply</Label>
                <Textarea
                  id="reply"
                  placeholder="Type your reply here..."
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  className="min-h-[200px]"
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsReplyDialogOpen(false);
                    setReplyMessage('');
                  }}
                  disabled={isSendingReply}
                >
                  Cancel
                </Button>
                <Button
                  onClick={sendReply}
                  disabled={isSendingReply || !replyMessage.trim()}
                >
                  <Send className="h-4 w-4 mr-2" />
                  {isSendingReply ? 'Sending...' : 'Send Reply'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
