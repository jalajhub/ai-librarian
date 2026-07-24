import { useState } from "react";
import {
  Bot,
  X,
  Send,
  Sparkles,
  BookOpen
} from "lucide-react";

interface ChatBook {
  id: string;
  title: string;
  author: string;
  availabilityStatus: string;
}

interface ChatResponse {
  intent: string;
  answer: string;
  books?: ChatBook[];
  quickActions?: string[];
}

interface Message {
  role: "user" | "assistant";
  content: string;
  books?: ChatBook[];
}

const API_BASE = "http://localhost:4000/api";

export default function LibraryChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "👋 Hi! I'm AI Librarian.\n\nI can help you find books, check availability, generate learning paths, and recommend titles."
    }
  ]);

  async function sendMessage(customMessage?: string) {
    const messageToSend = customMessage || input.trim();

    if (!messageToSend) return;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: messageToSend
      }
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: messageToSend
        })
      });

      const data: ChatResponse = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
          books: data.books
        }
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "❌ Unable to connect to AI service. Make sure backend is running on port 4000."
        }
      ]);
    }

    setLoading(false);
  }

  return (
    <>
      {/* Floating Button */}

      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-[9999] flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-4 text-white shadow-xl transition hover:scale-105"
        >
          <Bot size={20} />
          <span className="font-semibold">Ask AI Librarian</span>
        </button>
      )}

      {/* Chat Window */}

      {isOpen && (
        <div className="fixed bottom-6 right-6 z-[9999] flex h-[700px] w-[420px] max-w-[95vw] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}

          <div className="flex items-center justify-between bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <Bot size={24} />
              <div>
                <h2 className="font-bold">
                Accenture AI Librarian
                </h2>
                <p className="text-xs opacity-90">
                  Discover books intelligently
                </p>
              </div>
            </div>

            <button onClick={() => setIsOpen(false)}>
              <X />
            </button>
          </div>

          {/* Quick Prompts */}

          <div className="border-b bg-slate-50 p-3">
            <div className="grid grid-cols-1 gap-2">
              {[
                "Show books shared by colleagues",
                "Is The Alchemist available?",
                "Recommend books for AI Engineer",
                "Create a learning path for Full Stack Developer"
              ].map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="rounded-xl border bg-white px-3 py-2 text-left text-sm hover:bg-orange-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Chat Area */}

          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-4">
              {messages.map((msg, index) => (
                <div key={index}>
                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3 ${
                      msg.role === "user"
                        ? "ml-auto bg-orange-500 text-white"
                        : "bg-slate-100 text-slate-800"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">
                      {msg.content}
                    </p>
                  </div>

                  {msg.books?.length ? (
                    <div className="mt-3 space-y-2">
                      {msg.books.map((book) => (
                        <div
                          key={book.id}
                          className="rounded-xl border bg-white p-3"
                        >
                          <div className="flex items-start gap-3">
                            <BookOpen className="mt-1 text-orange-500" />

                            <div>
                              <h4 className="font-semibold">
                                {book.title}
                              </h4>

                              <p className="text-sm text-slate-500">
                                {book.author}
                              </p>

                              <span className="mt-1 inline-block rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
                                {book.availabilityStatus}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-slate-500">
                  <Sparkles
                    className="animate-spin"
                    size={18}
                  />
                  Thinking...
                </div>
              )}
            </div>
          </div>

          {/* Input */}

          <div className="border-t p-3">
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    sendMessage();
                  }
                }}
                placeholder="Ask about books..."
                className="flex-1 rounded-xl border px-3 py-2 outline-none focus:border-orange-500"
              />

              <button
                onClick={() => sendMessage()}
                className="rounded-xl bg-orange-500 px-4 text-white hover:bg-orange-600"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}