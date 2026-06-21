import { useState, useEffect, useRef, useCallback } from "react";
import { MessageCircle, X, Send, Volume2, VolumeX, Minimize2, Loader2, User, Headphones, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getChatSocket, type ChatMessage, type ChatSession } from "@/lib/chatSocket";
import { playChatOpenSound, playIncomingMessageSound, setChatMuted, isChatMuted } from "@/lib/chatSound";

const BASE_API = "/api";

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [step, setStep] = useState<"form" | "chat">("form");
  const [guestName, setGuestName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [session, setSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const [unread, setUnread] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<ReturnType<typeof getChatSocket> | null>(null);
  const sessionIdRef = useRef<string | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => { if (isOpen) scrollToBottom(); }, [messages, isOpen]);

  const loadMessages = useCallback(async (sessionId: string) => {
    try {
      const res = await fetch(`${BASE_API}/chat/sessions/${sessionId}/messages`);
      if (res.ok) {
        const data: ChatMessage[] = await res.json();
        setMessages(data);
      }
    } catch (_) {}
  }, []);

  const setupSocket = useCallback((sessionId: string) => {
    const socket = getChatSocket();
    socketRef.current = socket;
    sessionIdRef.current = sessionId;

    socket.emit("chat:join_session", sessionId);

    socket.off("chat:new_message");
    socket.off("chat:session_updated");
    socket.off("chat:session_closed");

    socket.on("chat:new_message", (msg: ChatMessage) => {
      if (msg.sessionId !== sessionId) return;
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
      if (msg.senderType !== "guest") {
        playIncomingMessageSound();
        if (!isOpen) setUnread((n) => n + 1);
      }
    });

    socket.on("chat:session_updated", (updated: ChatSession) => {
      if (updated.id === sessionId) setSession(updated);
    });

    socket.on("chat:session_closed", (updated: ChatSession) => {
      if (updated.id === sessionId) {
        setSession((s) => (s ? { ...s, status: "closed" } : s));
      }
    });
  }, [isOpen]);

  const startChat = async () => {
    if (!nameInput.trim()) { setError("Please enter your name"); return; }
    setStarting(true);
    setError("");
    try {
      const res = await fetch(`${BASE_API}/chat/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestName: nameInput.trim() }),
      });
      if (!res.ok) throw new Error("Failed to start chat");
      const s: ChatSession = await res.json();
      setSession(s);
      setGuestName(nameInput.trim());
      setStep("chat");
      await loadMessages(s.id);
      setupSocket(s.id);
    } catch (e) {
      setError("Could not start chat. Please try again.");
    } finally {
      setStarting(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || !session || !guestName) return;
    const content = input.trim();
    setInput("");
    setSending(true);

    const tempMsg: ChatMessage = {
      id: Date.now(),
      sessionId: session.id,
      senderType: "guest",
      senderName: guestName,
      content,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempMsg]);

    try {
      const socket = getChatSocket();
      socket.emit("chat:send_message", {
        sessionId: session.id,
        content,
        senderType: "guest",
        senderName: guestName,
      });
    } catch (_) {}
    setSending(false);
  };

  const handleOpen = () => {
    setIsOpen(true);
    setUnread(0);
    playChatOpenSound();
    if (session) setupSocket(session.id);
  };

  const handleClose = () => setIsOpen(false);

  const handleMute = () => {
    const next = !muted;
    setMuted(next);
    setChatMuted(next);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const handleFormKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") startChat();
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={isOpen ? handleClose : handleOpen}
        className="fixed bottom-28 left-4 z-50 w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-2xl transition-all hover:scale-105 active:scale-95"
        aria-label="Live Chat"
      >
        {isOpen ? <X className="w-7 h-7" /> : <MessageCircle className="w-7 h-7" />}
        {!isOpen && unread > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-44 left-4 z-50 w-[340px] max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 animate-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-4 py-3 flex items-center gap-3">
            <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm">Live Support</div>
              <div className="text-xs text-blue-100 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                {session?.status === "active" && session.assignedAgentName
                  ? `Chatting with ${session.assignedAgentName}`
                  : session?.status === "closed"
                  ? "Session ended"
                  : "Waiting for agent..."}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={handleMute} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button onClick={handleClose} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Guest name form */}
          {step === "form" && (
            <div className="p-5 flex flex-col gap-4">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-3">
                  <User className="w-8 h-8 text-blue-500" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Start a Chat</h3>
                <p className="text-slate-500 text-sm mt-1">Enter your name and we'll connect you with our support team.</p>
              </div>
              <div>
                <Input
                  placeholder="Your name..."
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  onKeyDown={handleFormKey}
                  autoFocus
                  className="text-sm"
                />
                {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
              </div>
              <Button onClick={startChat} disabled={starting} className="w-full gap-2">
                {starting ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageCircle className="w-4 h-4" />}
                Start Chat
              </Button>
              <p className="text-center text-xs text-slate-400">No account needed — chat as a guest</p>
            </div>
          )}

          {/* Chat interface */}
          {step === "chat" && (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[240px] max-h-[320px] bg-slate-50">
                {messages.map((msg) => {
                  if (msg.senderType === "system") {
                    return (
                      <div key={msg.id} className="flex items-center gap-2 text-xs text-slate-400 py-1">
                        <div className="flex-1 h-px bg-slate-200" />
                        <span className="shrink-0 px-2">{msg.content}</span>
                        <div className="flex-1 h-px bg-slate-200" />
                      </div>
                    );
                  }
                  const isMe = msg.senderType === "guest";
                  return (
                    <div key={msg.id} className={`flex gap-2 ${isMe ? "flex-row-reverse" : "flex-row"}`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isMe ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-600"}`}>
                        {msg.senderName.charAt(0).toUpperCase()}
                      </div>
                      <div className={`max-w-[75%] ${isMe ? "items-end" : "items-start"} flex flex-col`}>
                        <div className={`px-3 py-2 rounded-2xl text-sm leading-relaxed ${isMe ? "bg-blue-600 text-white rounded-tr-sm" : "bg-white text-slate-800 border border-slate-100 shadow-sm rounded-tl-sm"}`}>
                          {msg.content}
                        </div>
                        <span className="text-[10px] text-slate-400 mt-0.5 px-1">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Closed banner */}
              {session?.status === "closed" && (
                <div className="bg-slate-100 px-4 py-3 flex items-center gap-2 text-sm text-slate-600">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  This chat session has ended.
                </div>
              )}

              {/* Input */}
              {session?.status !== "closed" && (
                <div className="border-t border-slate-100 p-3 flex gap-2 bg-white">
                  <Input
                    placeholder="Type a message..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKey}
                    className="text-sm flex-1"
                    disabled={sending}
                  />
                  <Button size="sm" onClick={sendMessage} disabled={!input.trim() || sending} className="px-3 shrink-0">
                    {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
}
