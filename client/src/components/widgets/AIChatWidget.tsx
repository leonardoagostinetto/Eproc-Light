import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, Send, X, Sparkles, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string }[]>([
    { role: 'ai', content: 'Olá! Sou seu assistente de compras Ahlex. Posso ajudar a criar uma RFP, encontrar fornecedores ou analisar propostas. Como posso ajudar hoje?' }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!inputValue.trim() || isTyping) return;
    
    const userMsg = inputValue;
    const newMessages = [...messages, { role: 'user' as const, content: userMsg }];
    setMessages(newMessages);
    setInputValue("");
    setIsTyping(true);

    try {
      const res = await apiRequest("POST", "/api/ai/chat", {
        messages: newMessages,
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'ai', content: data.response }]);
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: 'Desculpe, ocorreu um erro ao processar sua mensagem. Por favor, tente novamente.' 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  if (!isOpen) {
    return (
      <Button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-xl bg-gradient-to-tr from-[#3DDE59] to-emerald-400 hover:scale-105 transition-transform z-50 p-0"
        data-testid="button-ai-chat-open"
      >
        <Bot className="h-7 w-7 text-white" />
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
        </span>
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-6 right-6 w-[380px] h-[500px] shadow-2xl z-50 flex flex-col border-none ring-1 ring-border/50 animate-in slide-in-from-bottom-10 fade-in duration-300">
      <CardHeader className="bg-[#003467] text-white p-4 rounded-t-lg flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-white/10 rounded-md">
            <Sparkles className="h-5 w-5 text-[#3DDE59]" />
          </div>
          <div>
            <CardTitle className="text-base font-bold text-white">Ahlex AI</CardTitle>
            <p className="text-xs text-white/60">Assistente Inteligente</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="text-white hover:bg-white/10 h-8 w-8" data-testid="button-ai-chat-close">
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      
      <CardContent className="flex-1 p-0 overflow-hidden bg-gray-50/50">
        <ScrollArea className="h-full p-4" ref={scrollRef}>
          <div className="space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div 
                  className={`
                    max-w-[80%] rounded-2xl p-3 text-sm whitespace-pre-wrap
                    ${msg.role === 'user' 
                      ? 'bg-[#003467] text-white rounded-tr-none' 
                      : 'bg-white border shadow-sm text-foreground rounded-tl-none'
                    }
                  `}
                  data-testid={`text-ai-message-${i}`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white border shadow-sm rounded-2xl rounded-tl-none p-3 flex items-center gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>

      <CardFooter className="p-3 bg-white border-t">
        <form 
          className="flex w-full gap-2"
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
        >
          <Input 
            placeholder="Digite sua solicitação..." 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="flex-1 border-gray-200 focus-visible:ring-[#3DDE59]"
            disabled={isTyping}
            data-testid="input-ai-chat"
          />
          <Button type="submit" size="icon" disabled={!inputValue.trim() || isTyping} className="bg-[#3DDE59] hover:bg-[#32c94d] text-white" data-testid="button-ai-chat-send">
            {isTyping ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
