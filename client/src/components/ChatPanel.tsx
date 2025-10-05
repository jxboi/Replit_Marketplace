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
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Chat with Seller
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Enter your name to start chatting
          </p>
          <Input
            placeholder="Your name"
            value={tempName}
            onChange={(e) => setTempName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSetName()}
            data-testid="input-display-name"
          />
          <Button
            onClick={handleSetName}
            className="w-full"
            data-testid="button-set-name"
          >
            Start Chatting
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col h-[600px]">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <MessageSquare className="h-5 w-5" />
          Chat with Seller
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col flex-1 min-h-0 space-y-4 p-4">
        <div className="flex-1 overflow-y-auto space-y-3 pr-2" data-testid="div-messages-list">
          {isLoading ? (
            <div className="text-sm text-muted-foreground text-center py-8">
              Loading messages...
            </div>
          ) : allMessages.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center py-8">
              No messages yet. Be the first to say hello!
            </div>
          ) : (
            allMessages.map((message) => (
              <div
                key={message.id}
                className={`flex flex-col gap-1 ${
                  message.senderDisplayName === displayName ? "items-end" : "items-start"
                }`}
                data-testid={`message-${message.id}`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    {message.senderDisplayName}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(message.createdAt), "HH:mm")}
                  </span>
                </div>
                <div
                  className={`rounded-2xl px-4 py-2 max-w-[80%] ${
                    message.senderDisplayName === displayName
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  <p className="text-sm">{message.body}</p>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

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
                      data-testid="input-message"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <Button
              type="submit"
              size="icon"
              disabled={sendMutation.isPending}
              data-testid="button-send"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
