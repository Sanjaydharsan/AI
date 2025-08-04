"use client";

import { useState } from "react";
import ChatInput from "../components/chat/ChatInput";

export default function Home() {
  const [messages, setMessages] = useState([]);

  const sendMessage = async (message) => {
    const userMsg = { role: "user", content: message };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: message }),
      });

      const data = await res.json();
      const botMsg = {
        role: "bot",
        content: data.answer || data.error || "No response",
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "bot", content: "Error fetching response." },
      ]);
    }
  };

  return (
    <div className="flex min-h-screen bg-black text-black">
      <aside className="w-1/5 min-h-screen bg-black text-white flex flex-col p-8">
        {/* Header */}
        <div className="text-2xl font-semibold mb-6 px-2">Cric AI</div>

        {/* New Chat Button */}
        <button className="w-full bg-[#343541] hover:bg-[#3f4043] text-white py-2 px-4 rounded-md text-sm mb-4 transition">
          + New Chat
        </button>

        {/* History Section */}
        <div className="flex-1 overflow-y-auto space-y-2 text-sm">
          <div className="text-gray-400 uppercase text-xs px-2">History</div>

          {/* Sample history items */}
          {[
            "Welcome Form",
            "Setup Wi-Fi Network",
            "Career Tips",
            "Onboarding AI",
            "Project X",
            "Productivity Hacks",
          ].map((item, i) => (
            <div
              key={i}
              className="px-3 py-2 rounded-md hover:bg-[#2c2c2c] cursor-pointer transition"
            >
              {item}
            </div>
          ))}
        </div>

        {/* Bottom Navigation */}
        <div className="mt-4 space-y-2 text-sm">
          <div className="px-3 py-2 rounded-md hover:bg-[#2c2c2c] cursor-pointer transition">
            Templates
          </div>
          <div className="px-3 py-2 rounded-md hover:bg-[#2c2c2c] cursor-pointer transition">
            My Projects
          </div>
          <div className="px-3 py-2 rounded-md hover:bg-[#2c2c2c] cursor-pointer transition">
            Settings
          </div>
          <div className="px-3 py-2 rounded-md hover:bg-[#2c2c2c] cursor-pointer transition">
            FAQ
          </div>
          <div className="px-3 py-2 rounded-md hover:bg-[#2c2c2c] cursor-pointer transition">
            Log out
          </div>
        </div>
      </aside>

      {/* Chat Area - 80% */}
      <main className="w-4/5 bg-black p-6">
        <div className="bg-white rounded-2xl shadow-xl h-full w-full flex flex-col p-10 min-h-[calc(100vh-48px)]">
          <div className="flex-1 overflow-y-auto space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`px-4 py-2 rounded-lg max-w-[70%] text-sm ${
                    msg.role === "user"
                      ? "bg-orange-600 text-white"
                      : "bg-gray-200 text-black"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <ChatInput onSend={sendMessage} />
          </div>
        </div>
      </main>

      {/* Right Sidebar - 20% */}
    </div>
  );
}
