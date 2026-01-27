import { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Send,
  Hash,
  Globe,
  Building,
  Lock,
  Users,
  X,
  ChevronUp,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { chatApi, type ChatChannel, type ChatMessage, type ChatParticipant } from "@/lib/api";
import { MessageBubble, DateSeparator } from "./MessageBubble";
import { format, isSameDay } from "date-fns";
import { useWebSocket } from "@/hooks/useWebSocket";

interface ChatPanelProps {
  requestId: string;
  userId: string;
  userRole: string;
  companyId?: string;
}

function getChannelIcon(type: ChatChannel["type"]) {
  switch (type) {
    case "internal":
      return <Hash className="h-4 w-4" />;
    case "external":
      return <Globe className="h-4 w-4" />;
    case "supplier_specific":
      return <Building className="h-4 w-4" />;
    default:
      return <Hash className="h-4 w-4" />;
  }
}

function getChannelTypeLabel(type: ChatChannel["type"]) {
  switch (type) {
    case "internal":
      return "Interno";
    case "external":
      return "Externo";
    case "supplier_specific":
      return "Fornecedor";
    default:
      return type;
  }
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function ChatPanel({
  requestId,
  userId,
  userRole,
  companyId,
}: ChatPanelProps) {
  const [channels, setChannels] = useState<ChatChannel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<ChatChannel | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [participants, setParticipants] = useState<ChatParticipant[]>([]);
  const [showParticipants, setShowParticipants] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const handleChatMessage = useCallback((data: { channelId: number; message: ChatMessage }) => {
    if (data.channelId === selectedChannel?.id) {
      setMessages(prev => {
        const messageExists = prev.some(m => m.id === data.message.id);
        if (messageExists) return prev;
        return [...prev, data.message];
      });
      setTimeout(scrollToBottom, 100);
      chatApi.markAsRead(data.channelId).catch(console.error);
    } else {
      setChannels(prev => prev.map(ch => 
        ch.id === data.channelId 
          ? { ...ch, unreadCount: (ch.unreadCount || 0) + 1 }
          : ch
      ));
    }
  }, [selectedChannel?.id, scrollToBottom]);

  const { lastMessage } = useWebSocket({ 
    enabled: true,
    onChatMessage: handleChatMessage,
  });

  useEffect(() => {
    async function fetchChannels() {
      try {
        setLoading(true);
        const data = await chatApi.getChannels(requestId);
        setChannels(data);
        if (data.length > 0) {
          setSelectedChannel(data[0]);
        }
      } catch (error) {
        console.error("Error fetching channels:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchChannels();
  }, [requestId]);

  useEffect(() => {
    async function fetchMessages() {
      if (!selectedChannel) return;

      try {
        setLoadingMessages(true);
        const [messagesData, participantsData] = await Promise.all([
          chatApi.getMessages(selectedChannel.id, { limit: 50 }),
          chatApi.getParticipants(selectedChannel.id),
        ]);
        setMessages(messagesData);
        setParticipants(participantsData);
        setHasMoreMessages(messagesData.length >= 50);
        
        chatApi.markAsRead(selectedChannel.id).catch(console.error);
        
        setTimeout(scrollToBottom, 100);
      } catch (error) {
        console.error("Error fetching messages:", error);
      } finally {
        setLoadingMessages(false);
      }
    }

    fetchMessages();
  }, [selectedChannel, scrollToBottom]);

  const loadMoreMessages = async () => {
    if (!selectedChannel || !hasMoreMessages || loadingMessages) return;

    try {
      setLoadingMessages(true);
      const oldestMessage = messages[0];
      const olderMessages = await chatApi.getMessages(selectedChannel.id, {
        limit: 50,
        before: oldestMessage?.id,
      });

      if (olderMessages.length < 50) {
        setHasMoreMessages(false);
      }

      setMessages((prev) => [...olderMessages, ...prev]);
    } catch (error) {
      console.error("Error loading more messages:", error);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleSendMessage = async () => {
    if (!selectedChannel || !newMessage.trim() || sendingMessage) return;

    try {
      setSendingMessage(true);
      const sentMessage = await chatApi.sendMessage(selectedChannel.id, {
        content: newMessage.trim(),
        messageType: "text",
        replyToId: replyingTo?.id,
      });

      setMessages((prev) => [...prev, sentMessage]);
      setNewMessage("");
      setReplyingTo(null);
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setSendingMessage(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleReply = (message: ChatMessage) => {
    setReplyingTo(message);
  };

  const handleDeleteMessage = async (message: ChatMessage) => {
    try {
      await chatApi.deleteMessage(message.id);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === message.id ? { ...m, isDeleted: true } : m
        )
      );
    } catch (error) {
      console.error("Error deleting message:", error);
    }
  };

  const handleChannelSelect = (channel: ChatChannel) => {
    setSelectedChannel(channel);
    setMessages([]);
    setReplyingTo(null);
    setHasMoreMessages(true);
  };

  const groupedMessages = messages.reduce<{ date: string; messages: ChatMessage[] }[]>(
    (groups, message) => {
      const messageDate = format(new Date(message.createdAt), "yyyy-MM-dd");
      const existingGroup = groups.find((g) => g.date === messageDate);

      if (existingGroup) {
        existingGroup.messages.push(message);
      } else {
        groups.push({ date: messageDate, messages: [message] });
      }

      return groups;
    },
    []
  );

  const getSenderName = (message: ChatMessage): string => {
    const participant = participants.find(
      (p) => p.userId === message.senderId || p.companyId === message.senderCompanyId
    );
    if (participant?.userId === message.senderId) {
      return `Usuário ${message.senderId?.slice(0, 6)}`;
    }
    if (participant?.companyId) {
      return `Fornecedor ${message.senderCompanyId?.slice(0, 6)}`;
    }
    return "Usuário";
  };

  if (loading) {
    return (
      <Card className="h-[600px] flex items-center justify-center" data-testid="chat-panel">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </Card>
    );
  }

  return (
    <Card className="h-[600px] flex flex-col overflow-hidden" data-testid="chat-panel">
      <div className="flex flex-1 overflow-hidden">
        <div className="w-64 border-r flex flex-col bg-muted/30" data-testid="channel-list">
          <CardHeader className="py-3 px-4 border-b">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Hash className="h-4 w-4 text-[#003467]" />
              Canais
            </CardTitle>
          </CardHeader>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              {channels.length === 0 ? (
                <div className="text-sm text-muted-foreground text-center py-4">
                  Nenhum canal disponível
                </div>
              ) : (
                channels.map((channel) => (
                  <button
                    key={channel.id}
                    onClick={() => handleChannelSelect(channel)}
                    className={cn(
                      "w-full flex items-center gap-2 px-3 py-2 rounded-md text-left transition-colors",
                      selectedChannel?.id === channel.id
                        ? "bg-[#003467] text-white"
                        : "hover:bg-muted"
                    )}
                    data-testid={`channel-item-${channel.id}`}
                  >
                    <span
                      className={cn(
                        selectedChannel?.id === channel.id
                          ? "text-white"
                          : "text-muted-foreground"
                      )}
                    >
                      {getChannelIcon(channel.type)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">
                        {channel.name}
                      </div>
                      <div
                        className={cn(
                          "text-xs",
                          selectedChannel?.id === channel.id
                            ? "text-white/70"
                            : "text-muted-foreground"
                        )}
                      >
                        {getChannelTypeLabel(channel.type)}
                      </div>
                    </div>
                    {channel.unreadCount && channel.unreadCount > 0 && (
                      <Badge
                        className="bg-[#3DDE59] text-white text-xs px-1.5 py-0.5 min-w-[20px] justify-center"
                        data-testid={`unread-count-${channel.id}`}
                      >
                        {channel.unreadCount > 99 ? "99+" : channel.unreadCount}
                      </Badge>
                    )}
                  </button>
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          {selectedChannel ? (
            <>
              <div className="px-4 py-3 border-b flex items-center justify-between bg-background">
                <div className="flex items-center gap-2">
                  {getChannelIcon(selectedChannel.type)}
                  <div>
                    <h3 className="font-medium text-sm">{selectedChannel.name}</h3>
                    {selectedChannel.description && (
                      <p className="text-xs text-muted-foreground">
                        {selectedChannel.description}
                      </p>
                    )}
                  </div>
                  {selectedChannel.type === "internal" && (
                    <Lock className="h-3 w-3 text-muted-foreground" />
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowParticipants(!showParticipants)}
                  className={cn(
                    showParticipants && "bg-muted"
                  )}
                  data-testid="toggle-participants"
                >
                  <Users className="h-4 w-4" />
                </Button>
              </div>

              <ScrollArea
                className="flex-1 p-0"
                ref={scrollAreaRef}
                data-testid="message-list"
              >
                {hasMoreMessages && (
                  <div className="flex justify-center py-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={loadMoreMessages}
                      disabled={loadingMessages}
                      className="text-xs"
                    >
                      {loadingMessages ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-1" />
                      ) : (
                        <ChevronUp className="h-4 w-4 mr-1" />
                      )}
                      Carregar mais
                    </Button>
                  </div>
                )}

                {loadingMessages && messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <Hash className="h-12 w-12 mb-2 opacity-50" />
                    <p className="text-sm">Nenhuma mensagem ainda</p>
                    <p className="text-xs">Seja o primeiro a enviar uma mensagem!</p>
                  </div>
                ) : (
                  groupedMessages.map((group) => (
                    <div key={group.date}>
                      <DateSeparator date={group.date} />
                      {group.messages.map((message) => {
                        const isOwnMessage = message.senderId === userId;
                        const replyTo = message.replyToId
                          ? messages.find((m) => m.id === message.replyToId)
                          : null;

                        return (
                          <MessageBubble
                            key={message.id}
                            message={message}
                            isOwnMessage={isOwnMessage}
                            senderName={getSenderName(message)}
                            onReply={handleReply}
                            onDelete={isOwnMessage ? handleDeleteMessage : undefined}
                            replyToMessage={replyTo}
                            replyToSenderName={replyTo ? getSenderName(replyTo) : undefined}
                          />
                        );
                      })}
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </ScrollArea>

              <div className="border-t p-3 bg-background">
                {replyingTo && (
                  <div className="flex items-center gap-2 mb-2 p-2 bg-muted rounded-md">
                    <div className="flex-1 text-xs">
                      <span className="text-muted-foreground">Respondendo a: </span>
                      <span className="font-medium">{getSenderName(replyingTo)}</span>
                      <p className="text-muted-foreground truncate">
                        {replyingTo.content}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => setReplyingTo(null)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                )}
                <div className="flex gap-2">
                  <Input
                    placeholder="Digite sua mensagem..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={handleKeyPress}
                    disabled={sendingMessage}
                    className="flex-1"
                    data-testid="message-input"
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || sendingMessage}
                    className="bg-[#003467] hover:bg-[#002850]"
                    data-testid="send-button"
                  >
                    {sendingMessage ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Hash className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Selecione um canal para começar</p>
              </div>
            </div>
          )}
        </div>

        {showParticipants && selectedChannel && (
          <div className="w-56 border-l flex flex-col bg-muted/30">
            <CardHeader className="py-3 px-4 border-b">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="h-4 w-4 text-[#003467]" />
                Participantes ({participants.length})
              </CardTitle>
            </CardHeader>
            <ScrollArea className="flex-1">
              <div className="p-2 space-y-1">
                {participants.map((participant) => (
                  <div
                    key={participant.id}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md"
                  >
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs bg-[#003467] text-white">
                        {participant.userId?.slice(0, 2).toUpperCase() || "??"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium truncate">
                        {participant.userId || participant.companyId}
                      </div>
                      <div className="text-xs text-muted-foreground capitalize">
                        {participant.role}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}
      </div>
    </Card>
  );
}
