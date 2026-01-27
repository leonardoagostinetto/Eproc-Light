import { format, isToday, isYesterday } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Reply, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/api";

interface MessageBubbleProps {
  message: ChatMessage;
  isOwnMessage: boolean;
  senderName?: string;
  senderAvatar?: string;
  onReply?: (message: ChatMessage) => void;
  onEdit?: (message: ChatMessage) => void;
  onDelete?: (message: ChatMessage) => void;
  replyToMessage?: ChatMessage | null;
  replyToSenderName?: string;
}

function formatTimestamp(dateString: string): string {
  const date = new Date(dateString);
  return format(date, "dd/MM HH:mm", { locale: ptBR });
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function MessageBubble({
  message,
  isOwnMessage,
  senderName = "Usuário",
  senderAvatar,
  onReply,
  onEdit,
  onDelete,
  replyToMessage,
  replyToSenderName,
}: MessageBubbleProps) {
  if (message.isDeleted) {
    return (
      <div
        className={cn(
          "flex items-start gap-3 px-4 py-2",
          isOwnMessage ? "flex-row-reverse" : "flex-row"
        )}
        data-testid={`message-${message.id}`}
      >
        <div className="text-sm text-muted-foreground italic">
          Mensagem excluída
        </div>
      </div>
    );
  }

  if (message.messageType === "system") {
    return (
      <div
        className="flex justify-center py-2"
        data-testid={`message-${message.id}`}
      >
        <div className="text-xs text-muted-foreground bg-muted/50 px-3 py-1 rounded-full">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-start gap-3 px-4 py-2 group hover:bg-muted/30 transition-colors",
        isOwnMessage ? "flex-row-reverse" : "flex-row"
      )}
      data-testid={`message-${message.id}`}
    >
      <Avatar className="h-8 w-8 flex-shrink-0">
        {senderAvatar && <AvatarImage src={senderAvatar} alt={senderName} />}
        <AvatarFallback className="text-xs bg-[#003467] text-white">
          {getInitials(senderName)}
        </AvatarFallback>
      </Avatar>

      <div
        className={cn(
          "flex flex-col max-w-[70%]",
          isOwnMessage ? "items-end" : "items-start"
        )}
      >
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium text-foreground">
            {senderName}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatTimestamp(message.createdAt)}
          </span>
          {message.isEdited && (
            <span className="text-xs text-muted-foreground">(editado)</span>
          )}
        </div>

        {replyToMessage && (
          <div
            className={cn(
              "text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded mb-1 border-l-2",
              isOwnMessage ? "border-[#3DDE59]" : "border-[#003467]"
            )}
          >
            <span className="font-medium">{replyToSenderName}: </span>
            <span className="line-clamp-1">{replyToMessage.content}</span>
          </div>
        )}

        <div
          className={cn(
            "rounded-lg px-3 py-2 text-sm",
            isOwnMessage
              ? "bg-[#003467] text-white"
              : "bg-muted text-foreground"
          )}
        >
          {message.content}

          {message.attachmentUrl && (
            <div className="mt-2">
              <a
                href={message.attachmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "text-xs underline",
                  isOwnMessage ? "text-white/80" : "text-primary"
                )}
              >
                📎 {message.attachmentName || "Anexo"}
              </a>
            </div>
          )}
        </div>

        <div
          className={cn(
            "flex items-center gap-1 mt-1 opacity-0 group-hover:opacity-100 transition-opacity",
            isOwnMessage ? "flex-row-reverse" : "flex-row"
          )}
        >
          {onReply && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onReply(message)}
              data-testid={`reply-button-${message.id}`}
            >
              <Reply className="h-3 w-3" />
            </Button>
          )}

          {(onEdit || onDelete) && isOwnMessage && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  data-testid={`message-menu-${message.id}`}
                >
                  <MoreVertical className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align={isOwnMessage ? "end" : "start"}>
                {onEdit && (
                  <DropdownMenuItem onClick={() => onEdit(message)}>
                    Editar
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem
                    onClick={() => onDelete(message)}
                    className="text-destructive"
                  >
                    Excluir
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </div>
  );
}

export function DateSeparator({ date }: { date: string }) {
  const dateObj = new Date(date);

  let label: string;
  if (isToday(dateObj)) {
    label = "Hoje";
  } else if (isYesterday(dateObj)) {
    label = "Ontem";
  } else {
    label = format(dateObj, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  }

  return (
    <div className="flex items-center gap-4 py-3 px-4">
      <div className="flex-1 h-px bg-border" />
      <span className="text-xs text-muted-foreground font-medium">{label}</span>
      <div className="flex-1 h-px bg-border" />
    </div>
  );
}

export default MessageBubble;
