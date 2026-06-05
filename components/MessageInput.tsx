"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  onSendMessage: (message: string, files?: File[]) => void;
  isLoading: boolean;
}

export default function MessageInput({ onSendMessage, isLoading }: Props) {
  const [message, setMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isLoading) {
      const files = fileInputRef.current?.files
        ? Array.from(fileInputRef.current.files)
        : undefined;
      onSendMessage(message.trim(), files);
      setMessage("");
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    // if (e.target.files && e.target.files.length > 0) {
    //   const files = Array.from(e.target.files);
    //   // For now, we'll just pass the files to the handler
    //   onSendMessage(message.trim(), files);
    //   setMessage("");
    // }
  };

  const handleFileButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-row gap-2">
      <Input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type your message..."
        disabled={isLoading}
      />
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
        multiple
      />
      <Button
        type="button"
        onClick={handleFileButtonClick}
        disabled={isLoading}
      >
        Upload
      </Button>
      <Button type="submit" disabled={isLoading || !message.trim()}>
        Send
      </Button>
    </form>
  );
}
