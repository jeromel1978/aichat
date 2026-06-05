import { OllamaConnection, Message } from "@/types/ollama";

const getBaseUrl = (connection: OllamaConnection): string => {
  const { host, port } = connection;
  const hostname =
    host.startsWith("http://") || host.startsWith("https://")
      ? host
      : `http://${host}`;
  return `${hostname}:${port}/api`;
};

export const testConnection = async (
  connection: OllamaConnection,
): Promise<boolean> => {
  const url = `${getBaseUrl(connection)}/tags`;
  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  return response.ok;
};

export const getAvailableModels = async (
  connection: OllamaConnection,
): Promise<string[]> => {
  const url = `${getBaseUrl(connection)}/tags`;
  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch models");
  }

  const data = (await response.json()) as {
    models: Array<{ name: string }>;
  };
  return data.models.map((model) => model.name);
};
type MessageProps = {
  connection: OllamaConnection;
  messages: Message[];
  model: string;
  files?: File[];
  onChunk: (chunk: string) => void;
};

export const sendMessage = async ({
  connection,
  messages,
  model,
  files,
  onChunk,
}: MessageProps): Promise<string> => {
  const url = `${getBaseUrl(connection)}/generate`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      prompt: messages[messages.length - 1].content,
      system: messages
        .filter((m) => m.role === "system")
        .map((m) => m.content)
        .join("\n"),
      stream: true,
      options: {
        temperature: connection.temperature,
      },
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to send message");
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error("No reader available");
  }

  let fullResponse = "";

  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    const lines = chunk.split("\n").filter((line) => line.trim() !== "");

    for (const line of lines) {
      try {
        const json = JSON.parse(line);
        if (json.response) {
          fullResponse += json.response;
          onChunk(json.response);
        }
      } catch {
        console.error("Failed to parse chunk:", line);
      }
    }
  }

  return fullResponse;
};
// New function for sending messages with files
export async function sendMessageWithFiles(
  connection: OllamaConnection,
  messages: Message[],
  model: string,
  files?: File[],
  onChunk: (chunk: string) => void = () => {},
): Promise<string | null> {
  // Convert files to base64 if provided
  const imageBlobs: string[] = [];

  if (files && files.length > 0) {
    for (const file of files) {
      try {
        const base64Data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        // Extract base64 data from data URL
        const base64Content = base64Data.split(",")[1];
        imageBlobs.push(base64Content);
      } catch (error) {
        console.error("Error reading file:", error);
        throw new Error("Failed to read file");
      }
    }
  }

  // Prepare the request body
  const requestBody: any = {
    model,
    messages,
    stream: true,
  };

  // Add images if provided
  if (imageBlobs.length > 0) {
    requestBody.images = imageBlobs;
  }

  const response = await fetch(
    `${connection.host}:${connection.port}/api/generate`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    },
  );

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  if (!response.body) {
    throw new Error("No response body");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let fullResponse = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split("\n");

      for (const line of lines) {
        if (line.trim() === "") continue;

        try {
          const parsed = JSON.parse(line);
          if (parsed.response) {
            fullResponse += parsed.response;
            onChunk(parsed.response);
          }
        } catch (e) {
          // Ignore invalid JSON lines
        }
      }
    }
  } catch (error) {
    console.error("Error reading stream:", error);
    throw new Error("Failed to read response stream");
  }

  return fullResponse;
}
