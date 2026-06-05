"use client";

import { useState, useEffect, useRef } from "react";
import { Message } from "@/types/ollama";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import { OllamaConnection } from "@/types/ollama";
import { sendMessage } from "@/lib/ollama";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

interface Props {
  connection: OllamaConnection;
}

export default function ChatWindow({ connection }: Props) {
  const [messages, setMessages] = useState<Message[]>(() => {
    if (typeof window === "undefined") {
      return [];
    }

    const saved = localStorage.getItem("ollama_chat_history");
    return saved ? JSON.parse(saved) : [];
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<Message[]>([]);

  useEffect(() => {
    messagesRef.current = messages;
    localStorage.setItem("ollama_chat_history", JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const updateMessages = (updater: (prev: Message[]) => Message[]) => {
    const nextMessages = updater(messagesRef.current);
    messagesRef.current = nextMessages;
    setMessages(nextMessages);
  };

  const handleSendMessage = async (content: string, files?: File[]) => {
    void files;
    const userMessage: Message = {
      role: "user",
      content,
    };

    const newMessages = [...messagesRef.current, userMessage];
    updateMessages(() => newMessages);
    setIsLoading(true);
    setError(null);

    try {
      const response = await sendMessage({
        connection,
        messages: newMessages,
        model: connection.model,
        onChunk: (chunk: string) => {
          updateMessages((prev) => {
            const updated = [...prev];
            const lastIndex = updated.length - 1;
            if (updated[lastIndex]?.role === "assistant") {
              updated[lastIndex].content += chunk;
            } else {
              updated.push({
                role: "assistant",
                content: chunk,
              });
            }
            return updated;
          });
        },
      });

      if (!response) {
        throw new Error("No response from Ollama");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setIsLoading(false);
    }
  };
  const ClearChat = () => {
    setMessages([]);
    localStorage.removeItem("ollama_chat_history");
  };

  return (
    <div className="flex h-full w-full flex-col p-0 m-0 gap-2">
      <Card className="min-h-[70vh]">
        <CardHeader>
          <CardTitle>Chat</CardTitle>
          <CardDescription>
            <Button onClick={ClearChat} variant="outline" size="sm">
              Clear Chat
            </Button>
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="rounded-md border border-red-700 bg-red-950/60 p-4 text-sm text-red-200">
              {error}
            </div>
          )}
          {messages.length === 0 && (
            <div className="text-center text-slate-400 py-10">
              <p>Start a conversation with your Ollama model.</p>
            </div>
          )}
          <MessageList messages={messages} />
          <div ref={messagesEndRef} />
        </CardContent>
      </Card>
      <MessageInput onSendMessage={handleSendMessage} isLoading={isLoading} />
    </div>
  );
}
