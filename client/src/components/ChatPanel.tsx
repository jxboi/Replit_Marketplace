import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Send, MessageSquare } from "lucide-react";
import type { Message } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useDisplayName } from "@/hooks/useDisplayName";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";

const messageFormSchema = z.object({
  body: z.string().min(1, "Message cannot be empty"),
});

interface ChatPanelProps {
  listingId: string;
}

export default function ChatPanel({ listingId }: ChatPanelProps) {
  const { displayName, setDisplayName } = useDisplayName();
  const { toast } = useToast();
  const [showNamePrompt, setShowNamePrompt] = useState(!displayName);
  const [tempName, setTempName] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: messages = [], isLoading } = useQuery<Message[]>({
    queryKey: ["/api/listings", listingId, "messages"],
  });

  const [optimisticMessages, setOptimisticMessages] = useState<Message[]>([]);

  useEffect(() => {
    setOptimisticMessages([]);
  }, [messages]);

  const allMessages = [...messages, ...optimisticMessages];

  useWebSocket(listingId, (newMessage) => {
    queryClient.invalidateQueries({ queryKey: ["/api/listings", listingId, "messages"] });
  });

  const form = useForm({
    resolver: zodResolver(messageFormSchema),
    defaultValues: {
      body: "",
    },
  });

  const sendMutation = useMutation({
    mutationFn: async (data: { body: string }) => {
      return apiRequest("POST", `/api/listings/${listingId}/messages`, {
        senderDisplayName: displayName,
        body: data.body,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/listings", listingId, "messages"] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send message",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: { body: string }) => {
    if (!displayName) {
      setShowNamePrompt(true);
      return;
    }

    const optimisticMessage: Message = {
      id: `temp-${Date.now()}`,
      listingId,
      senderDisplayName: displayName,
      body: data.body,
      createdAt: new Date(),
    };

    setOptimisticMessages((prev) => [...prev, optimisticMessage]);
    form.reset();

    try {
      await sendMutation.mutateAsync(data);
      setOptimisticMessages((prev) => prev.filter((m) => m.id !== optimisticMessage.id));
    } catch (error) {
      setOptimisticMessages((prev) => prev.filter((m) => m.id !== optimisticMessage.id));
    }
  };

  const handleSetName = () => {
    if (tempName.trim()) {
      setDisplayName(tempName.trim());
      setShowNamePrompt(false);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [allMessages]);

  if (showNamePrompt) {
    return (
      <Card className="overflow-hidden">
        <CardHeader className="bg-primary/5 border-b">
          <CardTitle className="flex items-center gap-2 text-lg">
            <MessageSquare className="h-5 w-5" />
            Chat with Seller
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 p-6">
          <div className="text-center space-y-2">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <MessageSquare className="h-8 w-8 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground">
              Enter your name to start the conversation
            </p>
          </div>
          <Input
            placeholder="Your name"
            value={tempName}
            onChange={(e) => setTempName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSetName()}
            className="h-11 text-base"
            autoFocus
            data-testid="input-display-name"
          />
          <Button
            onClick={handleSetName}
            className="w-full h-11 text-base rounded-full"
            data-testid="button-set-name"
          >
            Start Chatting
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col h-[600px] overflow-hidden">
      <CardHeader className="bg-primary/5 border-b py-3 px-4">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <MessageSquare className="h-4 w-4" />
          Chat with Seller
        </CardTitle>
      </CardHeader>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-muted/20" data-testid="div-messages-list">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-sm text-muted-foreground">Loading messages...</div>
          </div>
        ) : allMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
              <MessageSquare className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              No messages yet
            </p>
            <p className="text-xs text-muted-foreground">
              Say hello to the seller!
            </p>
          </div>
        ) : (
          <>
            {allMessages.map((message, index) => {
              const isOwnMessage = message.senderDisplayName === displayName;
              const showName = index === 0 || allMessages[index - 1].senderDisplayName !== message.senderDisplayName;
              
              return (
                <div
                  key={message.id}
                  className={`flex ${isOwnMessage ? "justify-end" : "justify-start"} mb-1`}
                  data-testid={`message-${message.id}`}
                >
                  <div className={`flex flex-col gap-0.5 max-w-[75%] ${isOwnMessage ? "items-end" : "items-start"}`}>
                    {showName && !isOwnMessage && (
                      <span className="text-xs font-medium text-muted-foreground px-3">
                        {message.senderDisplayName}
                      </span>
                    )}
                    <div
                      className={`rounded-2xl px-3 py-2 ${
                        isOwnMessage
                          ? "bg-primary text-primary-foreground rounded-tr-sm"
                          : "bg-background border rounded-tl-sm"
                      }`}
                    >
                      <p className="text-sm leading-relaxed break-words">{message.body}</p>
                      <p className={`text-[10px] mt-1 ${isOwnMessage ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                        {format(new Date(message.createdAt), "HH:mm")}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <div className="border-t bg-background p-3">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-2">
            <FormField
              control={form.control}
              name="body"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <Input
                      placeholder="Type a message..."
                      {...field}
                      className="h-10 rounded-full bg-muted/50 border-0 focus-visible:ring-1"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          form.handleSubmit(onSubmit)();
                        }
                      }}
                      data-testid="input-message"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <Button
              type="submit"
              size="icon"
              className="rounded-full h-10 w-10 flex-shrink-0"
              disabled={sendMutation.isPending || !form.watch("body")?.trim()}
              data-testid="button-send"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </Form>
      </div>
    </Card>
  );
}
