"use client";

import { useState, useEffect } from "react";
import { testConnection, getAvailableModels } from "@/lib/ollama";
import { saveConnection } from "@/lib/store";
import { OllamaConnection } from "@/types/ollama";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CircleCheck, CircleX } from "lucide-react";

interface Props {
  onConnectionSuccess: (connection: OllamaConnection) => void;
}

export default function ConnectionForm({ onConnectionSuccess }: Props) {
  const [host, setHost] = useState("localhost");
  const [port, setPort] = useState(11434);
  const [model, setModel] = useState("");
  const [temperature, setTemperature] = useState(0.7);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [connection, setConnection] = useState<OllamaConnection | null>(null);

  const handleConnect = async () => {
    const connection: OllamaConnection = {
      host,
      port,
      model,
      temperature,
    };

    setStatus("loading");
    setErrorMessage("");

    try {
      const models = await getAvailableModels(connection);
      setAvailableModels(models);

      if (models.length > 0 && !models.includes(model)) {
        setModel(models[0]);
      }

      setStatus("success");
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Failed to connect");
    }
  };

  const handleTestConnection = async () => {
    const connection: OllamaConnection = {
      host,
      port,
      model,
      temperature,
    };

    setStatus("loading");
    setErrorMessage("");

    try {
      const isConnected = await testConnection(connection);
      if (isConnected) {
        setStatus("success");

        // Fetch available models
        const models = await getAvailableModels(connection);
        setAvailableModels(models);

        if (models.length > 0 && !models.includes(model)) {
          setModel(models[0]);
        }

        saveConnection(connection);
        setConnection(connection);
        onConnectionSuccess(connection);
      } else {
        throw new Error("Connection failed");
      }
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Failed to connect");
    }
  };

  useEffect(() => {
    if (!model) return;
    handleTestConnection();
  }, [model]);

  return (
    <div>
      <div className="flex w-fit gap-4">
        <Input
          id="host"
          type="text"
          value={host}
          onChange={(e) => setHost(e.target.value)}
          placeholder="Hostname or IP"
          className="rounded-full text-foreground"
        />
        <Input
          id="port"
          type="number"
          value={port}
          onChange={(e) => setPort(Number(e.target.value))}
          placeholder="Port (11434)"
          className="rounded-full text-foreground"
        />
        <Button
          type="button"
          onClick={handleConnect}
          disabled={status === "loading"}
          variant="secondary"
          className="rounded-full p-2 w-fit cursor-pointer"
        >
          {status === "loading" ? "Connecting..." : "Connect"}
        </Button>
        {status === "success" && (
          <Select value={model} onValueChange={setModel}>
            <SelectTrigger className="min-w-[180px] text-foreground">
              <SelectValue placeholder="Select Model" />
            </SelectTrigger>
            <SelectContent>
              {availableModels.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {!connection?.model && (
          <Tooltip>
            <TooltipTrigger>
              <CircleX className="text-red-500" size={20} />
            </TooltipTrigger>
            <TooltipContent>
              <p>{errorMessage}</p>
            </TooltipContent>
          </Tooltip>
        )}

        {!!connection?.model && (
          <Tooltip>
            <TooltipTrigger>
              <CircleCheck className="text-emerald-500" size={20} />
            </TooltipTrigger>
            <TooltipContent>
              <p>Connected to {connection?.model}</p>
            </TooltipContent>
          </Tooltip>
        )}
      </div>

      {/* <Button
        type="button"
        onClick={handleTestConnection}
        disabled={status === "loading"}
        className="w-full"
      >
        {status === "loading" ? "Testing..." : "Test Connection"}
      </Button> */}

      <div className="grid p-4">
        <Label htmlFor="temperature">
          Temperature
          <span className="text-sm text-slate-400">{temperature}</span>
        </Label>
        <Input
          id="temperature"
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={temperature}
          onChange={(e) => setTemperature(Number(e.target.value))}
          className="h-10"
        />
      </div>
    </div>
  );
}
