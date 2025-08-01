"use client";

import { useState } from "react";

export default function GeminiTestPage() {
  const [input, setInput] = useState("");
  const [response, setResponse] = useState("");

  const handleSend = async () => {
    console.log("Sending message:", input);
    const res = await fetch("/api/ai/gemini", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message: input }),
    });

    const data = await res.json();
    setResponse(data.response || data.error || "No response");
  };

  return (
    <div className="p-6 space-y-4">
      <input
        className="border p-2 w-full"
        placeholder="Ask something..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <button
        className="bg-blue-600 text-white px-4 py-2 rounded"
        onClick={handleSend}
      >
        Send to Gemini
      </button>
      <div className="border p-4 mt-4">
        <strong>Gemini Response:</strong>
        <p>{response}</p>
      </div>
    </div>
  );
}
