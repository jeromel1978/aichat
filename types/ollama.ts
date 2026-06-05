export type MessageRole = "system" | "user" | "assistant";

export interface Message {
  role: MessageRole;
  content: string;
}

export interface OllamaConnection {
  host: string;
  port: number;
  model: string;
  temperature: number;
}

export interface ChatResponse {
  model: string;
  message: {
    role: MessageRole;
    content: string;
  };
  done: boolean;
}

export interface GenerateResponse {
  model: string;
  response: string;
  done: boolean;
}
