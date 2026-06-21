import { useState, useEffect, useRef, useCallback } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  MessageCircle, Send, Loader2, Users, Clock, CheckCircle,
  RefreshCw, Volume2, VolumeX, Search, X
} from "lucide-react";
import { getChatSocket, type ChatMessage, type ChatSession } from "@/lib/chatSocket";
import { playIncomingMessageSound, playNewSessionSound, setChatMuted, isChatMuted } from "@/lib/chatSound";
import { formatDistanceToNow } from "date-fns";

const BASE_API = "/api/admin-chat";

const STATUS_COLORS: Record<string, string> = {
  waiting: "bg-amber-100 text-amber-700 border-amber-200",
  active: "bg-green-100 text-green-700 border-green-200",
  closed: "bg-slate-100 text-slate-500 border-slate-200",
};

export default function AdminChatPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "waiting" | "active" | "closed">("all");
  const [search, setSearch] = useState("");
  const [muted, setMuted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const adminInfo = useRef<{ id: number; name: string } | null>(null);

  const selectedSession = sessions.find((s) => s.id === selectedId) ?? null;

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch(BASE_API + "/sessions", { credentials: "include" });
      if (res.ok) {
        const data: ChatSession[] = await res.json();
        setSessions(data);
      }
    } catch (_) {}
    setLoading(false);
  }, []);

  const fetchMessages = useCallback(async (sessionId: string) => {
    try {
      const res = await fetch(`${BASE_API}/sessions/${sessionId}/messages`, { credentials: "include" });
      if (res.ok) {
        const data: ChatMessage[] = await res.json();
        setMessages(data);
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
      }
    } catch (_) {}
  }, []);

  useEffect(() => {
    fetchSessions();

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
  }, [fetchSessions]);

  const selectSession = (sessionId: string) => {
    setSelectedId(sessionId);
    setMessages([]);
    fetchMessages(sessionId);
    const socket = getChatSocket();
    socket.emit("chat:join_session", sessionId);
  };

  const sendMessage = async () => {
    if (!input.trim() || !selectedSession || selectedSession.status === "closed") return;
    const content = input.trim();
    setInput("");
    setSending(true);

    try {
      const meRes = await fetch("/api/auth/me", { credentials: "include" });
      const me = meRes.ok ? await meRes.json() : { fullName: "Admin" };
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

  const handleMute = () => {
    const next = !muted;
    setMuted(next);
    setChatMuted(next);
  };

  const filtered = sessions.filter((s) => {
    if (filter !== "all" && s.status !== filter) return false;
    if (search && !s.guestName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const waitingCount = sessions.filter((s) => s.status === "waiting").length;

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <MessageCircle className="w-6 h-6 text-primary" />
            Live Chat
            {waitingCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full ml-1 animate-pulse">
                {waitingCount} waiting
              </span>
            )}
          </h1>
          <p className="text-slate-500 text-sm mt-1">Monitor and respond to customer chat sessions</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleMute} className="gap-1.5">
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            {muted ? "Unmute" : "Mute"}
          </Button>
          <Button variant="outline" size="sm" onClick={fetchSessions} className="gap-1.5">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>
      </div>

      <div className="flex gap-4 h-[calc(100vh-220px)] min-h-[400px]">
        {/* Sessions list */}
        <div className="w-72 shrink-0 flex flex-col gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <Input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8 text-sm bg-white h-8" />
          </div>

          {/* Filter tabs */}
          <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
            {(["all", "waiting", "active", "closed"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex-1 text-xs py-1 rounded-md font-medium capitalize transition-colors ${filter === f ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto space-y-2">
            {loading && (
              <div className="flex justify-center py-10">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
              </div>
            )}
            {!loading && filtered.length === 0 && (
              <div className="text-center py-10 text-slate-400 text-sm">
                <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-30" />
                No sessions found
              </div>
            )}
            {filtered.map((s) => (
              <button
                key={s.id}
                onClick={() => selectSession(s.id)}
                className={`w-full text-left p-3 rounded-xl border transition-all hover:shadow-sm ${selectedId === s.id ? "bg-primary/5 border-primary/30" : "bg-white border-slate-100 hover:border-slate-200"}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-slate-900 text-sm truncate">{s.guestName}</span>
                  <Badge className={`text-[10px] border ${STATUS_COLORS[s.status]}`} variant="outline">
                    {s.status}
                  </Badge>
                </div>
                <div className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDistanceToNow(new Date(s.createdAt), { addSuffix: true })}
                </div>
                {s.assignedAgentName && (
                  <div className="text-xs text-slate-400 mt-0.5 truncate">Agent: {s.assignedAgentName}</div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Chat pane */}
        <div className="flex-1 min-w-0 flex flex-col bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          {!selectedSession ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-3">
              <MessageCircle className="w-12 h-12 opacity-20" />
              <p className="text-sm">Select a session to start chatting</p>
            </div>
          ) : (
            <>
              {/* Session header */}
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 bg-slate-50">
                <div>
                  <div className="font-semibold text-slate-900 flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-400" />
                    {selectedSession.guestName}
                    <Badge className={`text-[10px] border ${STATUS_COLORS[selectedSession.status]}`} variant="outline">
                      {selectedSession.status}
                    </Badge>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Started {formatDistanceToNow(new Date(selectedSession.createdAt), { addSuffix: true })}
                    {selectedSession.assignedAgentName && ` • Handled by ${selectedSession.assignedAgentName}`}
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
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
                      <div className={`max-w-[65%] flex flex-col ${isAgent ? "items-end" : "items-start"}`}>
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

              {selectedSession.status === "closed" ? (
                <div className="border-t border-slate-100 px-5 py-3 bg-white flex items-center gap-2 text-sm text-slate-500">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Session ended
                </div>
              ) : (
                <div className="border-t border-slate-100 p-3 bg-white flex gap-2">
                  <Input
                    placeholder="Reply to customer..."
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
    </AdminLayout>
  );
}
