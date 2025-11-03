import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Users, MessageCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface Comment {
  id: string;
  message_id: string;
  user_id: string;
  comment: string;
  created_at: string;
  profiles?: {
    first_name: string;
    last_name: string;
  };
}

interface Message {
  id: string;
  user_id: string;
  message: string;
  created_at: string;
  profiles?: {
    first_name: string;
    last_name: string;
  };
  comments?: Comment[];
  commentCount?: number;
}

interface ClubChatProps {
  clubId: string;
  clubName: string;
}

const ClubChat = ({ clubId, clubName }: ClubChatProps) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [expandedMessages, setExpandedMessages] = useState<Set<string>>(new Set());
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    fetchMessages();
    
    // Subscribe to real-time messages and comments
    const channel = supabase
      .channel(`club-${clubId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'club_messages',
          filter: `club_id=eq.${clubId}`
        },
        (payload) => {
          console.log('New message received:', payload);
          fetchMessages(); // Refetch to get profile data
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'club_message_comments',
          filter: `club_id=eq.${clubId}`
        },
        (payload) => {
          console.log('New comment received:', payload);
          fetchMessages(); // Refetch to get updated comments
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [clubId]);

  useEffect(() => {
    // Scroll to bottom when messages change
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const { data: messagesData, error } = await supabase
        .from('club_messages')
        .select('id, user_id, message, created_at')
        .eq('club_id', clubId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      if (messagesData && messagesData.length > 0) {
        // Fetch comments for all messages
        const messageIds = messagesData.map(m => m.id);
        const { data: commentsData } = await supabase
          .from('club_message_comments')
          .select('id, message_id, user_id, comment, created_at')
          .in('message_id', messageIds)
          .order('created_at', { ascending: true });

        // Fetch profiles for all unique user IDs (messages + comments)
        const messageUserIds = messagesData.map(m => m.user_id);
        const commentUserIds = commentsData?.map(c => c.user_id) || [];
        const userIds = [...new Set([...messageUserIds, ...commentUserIds])];
        
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('user_id, first_name, last_name')
          .in('user_id', userIds);

        // Map comments to messages with profiles
        const messagesWithProfiles = messagesData.map(msg => {
          const msgComments = commentsData?.filter(c => c.message_id === msg.id) || [];
          const commentsWithProfiles = msgComments.map(comment => ({
            ...comment,
            profiles: profilesData?.find(p => p.user_id === comment.user_id)
          }));

          return {
            ...msg,
            profiles: profilesData?.find(p => p.user_id === msg.user_id),
            comments: commentsWithProfiles,
            commentCount: commentsWithProfiles.length
          };
        });

        setMessages(messagesWithProfiles);
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !newMessage.trim()) return;

    try {
      const { error } = await supabase
        .from('club_messages')
        .insert([{
          club_id: clubId,
          user_id: user.id,
          message: newMessage.trim()
        }]);

      if (error) throw error;

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message. Make sure you're an approved member.",
        variant: "destructive"
      });
    }
  };

  const handleSendReply = async (messageId: string) => {
    if (!user || !replyText.trim()) return;

    try {
      const { error } = await supabase
        .from('club_message_comments')
        .insert([{
          message_id: messageId,
          club_id: clubId,
          user_id: user.id,
          comment: replyText.trim()
        }]);

      if (error) throw error;

      setReplyText('');
      setReplyingTo(null);
      toast({
        title: "Success",
        description: "Comment posted successfully"
      });
    } catch (error) {
      console.error('Error posting comment:', error);
      toast({
        title: "Error",
        description: "Failed to post comment",
        variant: "destructive"
      });
    }
  };

  const toggleComments = (messageId: string) => {
    setExpandedMessages(prev => {
      const newSet = new Set(prev);
      if (newSet.has(messageId)) {
        newSet.delete(messageId);
      } else {
        newSet.add(messageId);
      }
      return newSet;
    });
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          {clubName}
        </CardTitle>
        <CardDescription>Chat with approved club members</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-0">
        <ScrollArea className="flex-1 px-4" ref={scrollRef}>
          <div className="space-y-4 py-4">
            {messages.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                No messages yet. Start the conversation!
              </div>
            ) : (
              messages.map((msg, index) => {
                const showDate = index === 0 || 
                  formatDate(messages[index - 1].created_at) !== formatDate(msg.created_at);
                const isOwnMessage = msg.user_id === user?.id;

                return (
                  <div key={msg.id}>
                    {showDate && (
                      <div className="text-center text-xs text-muted-foreground my-2">
                        {formatDate(msg.created_at)}
                      </div>
                    )}
                    <div className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}>
                      <div className={`max-w-[70%] ${isOwnMessage ? 'bg-primary text-primary-foreground' : 'bg-muted'} rounded-lg p-3`}>
                        {!isOwnMessage && (
                          <div className="text-xs font-semibold mb-1">
                            {msg.profiles?.first_name} {msg.profiles?.last_name}
                          </div>
                        )}
                        <div className="text-sm break-words">{msg.message}</div>
                        <div className={`text-xs mt-1 ${isOwnMessage ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                          {formatTime(msg.created_at)}
                        </div>
                      </div>
                      
                      {/* Comments section */}
                      <div className="w-full max-w-[70%] mt-1">
                        <Collapsible 
                          open={expandedMessages.has(msg.id)}
                          onOpenChange={() => toggleComments(msg.id)}
                        >
                          <CollapsibleTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-6 px-2 text-xs gap-1"
                            >
                              <MessageCircle className="h-3 w-3" />
                              {msg.commentCount || 0} {msg.commentCount === 1 ? 'comment' : 'comments'}
                              {expandedMessages.has(msg.id) ? 
                                <ChevronUp className="h-3 w-3" /> : 
                                <ChevronDown className="h-3 w-3" />
                              }
                            </Button>
                          </CollapsibleTrigger>
                          
                          <CollapsibleContent className="mt-2 space-y-2">
                            {/* Display comments */}
                            {msg.comments && msg.comments.length > 0 && (
                              <div className="space-y-2 pl-4 border-l-2 border-muted">
                                {msg.comments.map((comment) => {
                                  const isOwnComment = comment.user_id === user?.id;
                                  return (
                                    <div key={comment.id} className={`${isOwnComment ? 'bg-primary/10' : 'bg-muted/50'} rounded p-2`}>
                                      <div className="text-xs font-semibold mb-1">
                                        {comment.profiles?.first_name} {comment.profiles?.last_name}
                                      </div>
                                      <div className="text-sm break-words">{comment.comment}</div>
                                      <div className="text-xs text-muted-foreground mt-1">
                                        {formatTime(comment.created_at)}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                            
                            {/* Reply input */}
                            {replyingTo === msg.id ? (
                              <div className="flex gap-2 pl-4">
                                <Input
                                  value={replyText}
                                  onChange={(e) => setReplyText(e.target.value)}
                                  placeholder="Write a comment..."
                                  className="flex-1 h-8 text-sm"
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                      e.preventDefault();
                                      handleSendReply(msg.id);
                                    }
                                  }}
                                />
                                <Button 
                                  size="sm" 
                                  className="h-8"
                                  onClick={() => handleSendReply(msg.id)}
                                  disabled={!replyText.trim()}
                                >
                                  <Send className="h-3 w-3" />
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="ghost"
                                  className="h-8"
                                  onClick={() => {
                                    setReplyingTo(null);
                                    setReplyText('');
                                  }}
                                >
                                  Cancel
                                </Button>
                              </div>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 px-2 text-xs ml-4"
                                onClick={() => setReplyingTo(msg.id)}
                              >
                                <MessageCircle className="h-3 w-3 mr-1" />
                                Reply
                              </Button>
                            )}
                          </CollapsibleContent>
                        </Collapsible>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
        <form onSubmit={handleSendMessage} className="p-4 border-t">
          <div className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1"
            />
            <Button type="submit" size="icon" disabled={!newMessage.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default ClubChat;