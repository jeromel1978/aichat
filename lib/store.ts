import type { OllamaConnection } from "@/types/ollama";

export const saveConnection = (connection: OllamaConnection): void => {
  localStorage.setItem("ollama_connection", JSON.stringify(connection));
};

export const getStoredConnection = (): OllamaConnection | null => {
  const stored = localStorage.getItem("ollama_connection");
  return stored ? JSON.parse(stored) : null;
};
