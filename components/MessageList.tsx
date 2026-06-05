import { Message } from "@/types/ollama";
import { Card, CardContent } from "@/components/ui/card";

interface Props {
  messages: Message[];
}

export default function MessageList({ messages }: Props) {
  return (
    <div className="space-y-4">
      {messages.map((message, index) => (
        <div
          key={index}
          className={`flex ${
            message.role === "user" ? "justify-end" : "justify-start"
          }`}
        >
          <Card
            className={`max-w-[80%] rounded-3xl border shadow-sm shadow-black/10 ${
              message.role === "user"
                ? "bg-sky-600 border-sky-400 text-white"
                : "bg-slate-950 border-slate-700 text-slate-100"
            }`}
          >
            <CardContent className="px-4 py-4">
              <p className="whitespace-pre-wrap break-words">
                {message.content}
              </p>
            </CardContent>
          </Card>
        </div>
      ))}
    </div>
  );
}
