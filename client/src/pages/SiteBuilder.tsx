import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import api from "../api/client";
import Navbar from "../components/layout/Navbar";
import SitePreview from "../components/preview/SitePreview";

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface SiteData {
  id: string;
  name: string;
  content: Record<string, any> | null;
  images: Array<{ id: string; type: string; url: string }>;
  chatMessages: ChatMsg[];
}

export default function SiteBuilder() {
  const { siteId } = useParams<{ siteId: string }>();
  const [site, setSite] = useState<SiteData | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamText, setStreamText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api
      .get(`/sites/${siteId}`)
      .then((data: any) => {
        setSite(data.site);
        setMessages(data.site.chatMessages);
      })
      .catch(console.error);
  }, [siteId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamText]);

  const sendMessage = async () => {
    if (!input.trim() || streaming) return;

    const userMsg: ChatMsg = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: input,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setStreaming(true);
    setStreamText("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ siteId, message: userMsg.content }),
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          fullText += chunk;
          setStreamText(fullText);
        }
      }

      // Add the complete assistant message
      setMessages((prev) => [
        ...prev,
        { id: `msg-${Date.now()}`, role: "assistant", content: fullText },
      ]);
      setStreamText("");

      // Refresh site content
      const siteData: any = await api.get(`/sites/${siteId}`);
      setSite(siteData.site);
    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      setStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Strip <site_update> tags from display text
  const displayContent = (text: string) => {
    return text.replace(/<site_update>[\s\S]*?<\/site_update>/g, "").trim();
  };

  if (!site) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center py-16">
          <div className="text-gray-500">Loading site...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        {/* Chat Panel */}
        <div className="w-1/2 flex flex-col border-r border-gray-200 bg-white">
          <div className="px-4 py-3 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900">{site.name}</h2>
            <p className="text-sm text-gray-500">
              Describe your business and I'll build your website
            </p>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && !streaming && (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-2">
                  Hi! Tell me about your business and I'll start building your
                  website.
                </p>
                <p className="text-sm text-gray-400">
                  Try: "I run a coffee shop called Bean There in downtown
                  Portland"
                </p>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {displayContent(msg.content)}
                </div>
              </div>
            ))}

            {streaming && streamText && (
              <div className="flex justify-start">
                <div className="max-w-[80%] px-4 py-2 rounded-2xl text-sm bg-gray-100 text-gray-800 whitespace-pre-wrap">
                  {displayContent(streamText)}
                </div>
              </div>
            )}

            {streaming && !streamText && (
              <div className="flex justify-start">
                <div className="px-4 py-2 rounded-2xl text-sm bg-gray-100 text-gray-500">
                  Thinking...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Describe your business..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                rows={2}
                disabled={streaming}
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || streaming}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 self-end cursor-pointer"
              >
                Send
              </button>
            </div>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="w-1/2 overflow-y-auto bg-gray-100">
          <SitePreview site={site} />
        </div>
      </div>
    </div>
  );
}
