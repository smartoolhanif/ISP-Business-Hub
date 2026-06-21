import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  MessageCircle, Send, Loader2, LogOut, Headphones, Clock,
  Volume2, VolumeX, CheckCircle, RefreshCw, UserCheck,
} from "lucide-react";
import { getChatSocket, type ChatMessage, type ChatSession } from "@/lib/chatSocket";
import { playIncomingMessageSound, playNewSessionSound, setChatMuted, isChatMuted } from "@/lib/chatSound";
import { formatDistanceToNow } from "date-fns";

type AgentProfile = { id: number; fullName: string; username: string; isActive: boolean };

const STATUS_COLORS: Record<string, string> = {
  waiting: "bg-amber-100 text-amber-700 border-amber-200",
  active: "bg-green-100 text-green-700 border-green-200",
  closed: "bg-slate-100 text-slate-500 border-slate-200",
};

export default function ChatAgentDashboard() {
  const [, setLocation] = useLocation();
  const [me, setMe] = useState<AgentProfile | null>(null);
  const [checking, setChecking] = useState(true);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [muted, setMuted] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const selectedSession = sessions.find((s) => s.id === selectedId) ?? null;

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch("/api/chat-agent/sessions", { credentials: "include" });
      if (res.ok) setSessions(await res.json());
    } catch (_) {}
  }, []);

  const fetchMessages = useCallback(async (sessionId: string) => {
    try {
      const res = await fetch(`/api/chat-agent/sessions/${sessionId}/messages`, { credentials: "include" });
      if (res.ok) {
        const data: ChatMessage[] = await res.json();
        setMessages(data);
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
      }
    } catch (_) {}
  }, []);

  useEffect(() => {
    fetch("/api/chat-agent/me", { credentials: "include" })
      .then((r) => {
        if (!r.ok) { setLocation("/chat-agent/login"); return; }
        return r.json();
      })
      .then((d) => { if (d) setMe(d); })
      .finally(() => setChecking(false));

    fetchSessions();
  }, [setLocation, fetchSessions]);

  useEffect(() => {
    if (!me) return;
    const socket = getChatSocket();
    socket.emit("chat:join_admin");

    socket.on("chat:new_session", (session: ChatSession) => {
      setSessions((prev) => {
        if (prev.some((s) => s.id === session.id)) return prev;
        playNewSessionSound();
        return [session, ...prev];
      });
    });

    socket.on("chat:new_message", (msg: ChatMessage) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
      if (msg.senderType === "guest") playIncomingMessageSound();
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    });

    socket.on("chat:session_updated", (updated: ChatSession) => {
      setSessions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    });

    return () => {
      socket.off("chat:new_session");
      socket.off("chat:new_message");
      socket.off("chat:session_updated");
    };
  }, [me]);

  const selectSession = (sessionId: string) => {
    setSelectedId(sessionId);
    setMessages([]);
    fetchMessages(sessionId);
    const socket = getChatSocket();
    socket.emit("chat:join_session", sessionId);
  };

  const claimSession = async () => {
    if (!selectedId || !selectedSession) return;
    setClaiming(true);
    try {
      const res = await fetch(`/api/chat-agent/sessions/${selectedId}/claim`, {
        method: "POST",
        credentials: "include",
      });
      if (res.ok) {
        const updated: ChatSession = await res.json();
        setSessions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        fetchMessages(selectedId);
      }
    } catch (_) {}
    setClaiming(false);
  };

  const closeSession = async () => {
    if (!selectedId) return;
    try {
      await fetch(`/api/chat-agent/sessions/${selectedId}/close`, { method: "POST", credentials: "include" });
      setSessions((prev) => prev.map((s) => s.id === selectedId ? { ...s, status: "closed" } : s));
    } catch (_) {}
  };

  const sendMessage = async () => {
    if (!input.trim() || !selectedSession || selectedSession.status === "closed" || !me) return;
    const content = input.trim();
    setInput("");
    setSending(true);
    try {
      const socket = getChatSocket();
      socket.emit("chat:send_message", {
        sessionId: selectedSession.id,
        content,
        senderType: "agent",
        senderName: me.fullName,
      });
    } catch (_) {}
    setSending(false);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const handleLogout = async () => {
    await fetch("/api/chat-agent/logout", { method: "POST", credentials: "include" });
    setLocation("/chat-agent/login");
  };

  const handleMute = () => {
    const next = !muted;
    setMuted(next);
    setChatMuted(next);
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const waitingCount = sessions.filter((s) => s.status === "waiting").length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top bar */}
      <header className="bg-white border-b border-slate-100 px-5 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-100 rounded-xl flex items-center justify-center">
            <Headphones className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <div className="font-semibold text-slate-900 text-sm">{me?.fullName}</div>
            <div className="text-xs text-green-600 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />Online
            </div>
          </div>
          {waitingCount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full animate-pulse ml-2">
              {waitingCount} waiting
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handleMute} className="gap-1.5 text-xs">
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </Button>
          <Button variant="ghost" size="sm" onClick={fetchSessions} className="gap-1.5 text-xs">
            <RefreshCw className="w-3.5 h-3.5" />
          </Button>
          <Button variant="outline" size="sm" onClick={handleLogout} className="gap-1.5 text-xs">
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </Button>
        </div>
      </header>

      <div className="flex flex-1 gap-0 overflow-hidden">
        {/* Sessions sidebar */}
        <div className="w-72 shrink-0 border-r border-slate-100 bg-white flex flex-col">
          <div className="px-4 py-3 border-b border-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Active Sessions ({sessions.filter((s) => s.status !== "closed").length})
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {sessions.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No chats yet</p>
                <p className="text-xs mt-1">Waiting for customers...</p>
              </div>
            )}
            {sessions.map((s) => (
              <button
                key={s.id}
                onClick={() => selectSession(s.id)}
                className={`w-full text-left p-3 rounded-xl border transition-all hover:shadow-sm ${selectedId === s.id ? "bg-primary/5 border-primary/30" : "bg-white border-slate-100 hover:border-slate-200"}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-slate-900 text-sm truncate">{s.guestName}</span>
                  <Badge className={`text-[10px] border ml-1 ${STATUS_COLORS[s.status]}`} variant="outline">
                    {s.status}
                  </Badge>
                </div>
                <div className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDistanceToNow(new Date(s.createdAt), { addSuffix: true })}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat pane */}
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
          {!selectedSession ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-3">
              <MessageCircle className="w-14 h-14 opacity-20" />
              <p className="text-base font-medium">Select a chat to get started</p>
              <p className="text-sm">Click a session on the left to open it</p>
            </div>
          ) : (
            <>
              {/* Session header */}
              <div className="flex items-center justify-between px-5 py-3 bg-white border-b border-slate-100">
                <div>
                  <div className="font-semibold text-slate-900 flex items-center gap-2">
                    {selectedSession.guestName}
                    <Badge className={`text-[10px] border ${STATUS_COLORS[selectedSession.status]}`} variant="outline">
                      {selectedSession.status}
                    </Badge>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Started {formatDistanceToNow(new Date(selectedSession.createdAt), { addSuffix: true })}
                  </div>
                </div>
                <div className="flex gap-2">
                  {selectedSession.status === "waiting" && (
                    <Button size="sm" onClick={claimSession} disabled={claiming} className="gap-1.5 text-xs">
                      {claiming ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserCheck className="w-3.5 h-3.5" />}
                      Claim Chat
                    </Button>
                  )}
                  {selectedSession.status === "active" && (
                    <Button size="sm" variant="outline" onClick={closeSession} className="text-red-500 hover:text-red-600 hover:bg-red-50 text-xs gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5" />
                      Close Chat
                    </Button>
                  )}
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50">
                {messages.length === 0 && (
                  <div className="text-center py-8 text-slate-400 text-sm">No messages yet. Claim this chat to start helping.</div>
                )}
                {messages.map((msg) => {
                  if (msg.senderType === "system") {
                    return (
                      <div key={msg.id} className="flex items-center gap-2 text-xs text-slate-400 py-1">
                        <div className="flex-1 h-px bg-slate-200" />
                        <span className="shrink-0 px-3">{msg.content}</span>
                        <div className="flex-1 h-px bg-slate-200" />
                      </div>
                    );
                  }
                  const isAgent = msg.senderType === "agent";
                  return (
                    <div key={msg.id} className={`flex gap-2 ${isAgent ? "flex-row-reverse" : "flex-row"}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${isAgent ? "bg-primary text-white" : "bg-slate-200 text-slate-600"}`}>
                        {msg.senderName.charAt(0).toUpperCase()}
                      </div>
                      <div className={`max-w-[60%] flex flex-col ${isAgent ? "items-end" : "items-start"}`}>
                        <span className="text-xs text-slate-400 mb-1 px-1">{msg.senderName}</span>
                        <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${isAgent ? "bg-primary text-white rounded-tr-sm" : "bg-white text-slate-800 border border-slate-100 shadow-sm rounded-tl-sm"}`}>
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

              {selectedSession.status === "waiting" && (
                <div className="border-t border-slate-100 px-5 py-4 bg-amber-50 flex items-center gap-3 text-sm text-amber-700">
                  <Clock className="w-4 h-4" />
                  Click "Claim Chat" above to start responding to this customer.
                </div>
              )}

              {selectedSession.status === "closed" && (
                <div className="border-t border-slate-100 px-5 py-3 bg-white flex items-center gap-2 text-sm text-slate-500">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Session closed
                </div>
              )}

              {selectedSession.status === "active" && (
                <div className="border-t border-slate-100 p-3 bg-white flex gap-2">
                  <Input
                    placeholder="Type your reply..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKey}
                    className="flex-1 text-sm"
                    disabled={sending}
                  />
                  <Button onClick={sendMessage} disabled={!input.trim() || sending} className="shrink-0 gap-1.5">
                    {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    Send
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
