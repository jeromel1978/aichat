"use client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useState } from "react";
import ConnectionForm from "@/components/ConnectionForm";
import ChatWindow from "@/components/ChatWindow";
import { OllamaConnection } from "@/types/ollama";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function Home() {
  const [connection, setConnection] = useState<OllamaConnection | null>(null);
  return (
    <main className="flex flex-col items-center justify-start h-full">
      <div className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between sm:items-start gap-4">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>
              Ollama UI{" "}
              {!!connection?.model
                ? ` - Connected to "${connection.model}"`
                : ""}
            </CardTitle>
            <CardDescription>
              Expand the accordion to configure your Ollama server connection.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="connection-settings">
                <AccordionTrigger className="cursor-pointer">
                  Connection Settings
                </AccordionTrigger>
                <AccordionContent>
                  <ConnectionForm onConnectionSuccess={setConnection} />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>

        <div className="h-full w-full overflow-hidden p-0 m-0">
          {!!connection?.model && <ChatWindow connection={connection} />}
        </div>
      </div>
    </main>
  );
}
