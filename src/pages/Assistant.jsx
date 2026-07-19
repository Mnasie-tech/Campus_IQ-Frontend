import { useEffect, useRef, useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { api } from "../lib/store";
import { Card, Button, Input } from "../components/ui";

const SUGGESTIONS = [
  "How do I calculate my GPA?",
  "How do I upload study materials?",
  "How do I report a lost item?",
  "What does ECTS mean?",
];

export default function Assistant() {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hi! I'm the CampusIQ Assistant. Ask me about GPA, uploading materials, announcements, lost & found, clubs, or your schedule." },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  async function send(text) {
    const value = (text ?? input).trim();
    if (!value) return;
    setMessages((m) => [...m, { role: "user", text: value }]);
    setInput("");
    setTyping(true);
    const answer = await api.assistantChat(value);
    setTyping(false);
    setMessages((m) => [...m, { role: "assistant", text: answer }]);
  }

  return (
    <div className="p-5 sm:p-8 max-w-2xl mx-auto flex flex-col h-[calc(100vh-4.5rem)]">
      <Card className="flex-1 flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-rule flex items-center gap-2">
          <div className="h-8 w-8 rounded-md bg-ink text-brass-soft flex items-center justify-center">
            <Sparkles size={15} />
          </div>
          <div>
            <p className="font-display text-base text-ink leading-tight">CampusIQ Assistant</p>
            <p className="text-xs text-ink-soft/60">Answers campus & academic questions</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed rise ${
                m.role === "user" ? "bg-ink text-paper" : "bg-paper-dim text-ink"
              }`}>
                {m.text}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex justify-start">
              <div className="bg-paper-dim rounded-lg px-3.5 py-2.5 text-sm text-ink-soft/60">Typing…</div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {messages.length < 3 && (
          <div className="px-5 pb-2 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)} className="text-xs border border-rule rounded-full px-3 py-1.5 text-ink-soft hover:bg-paper-dim">
                {s}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => { e.preventDefault(); send(); }}
          className="p-3 border-t border-rule flex gap-2"
        >
          <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask CampusIQ Assistant…" />
          <Button type="submit"><Send size={15} /></Button>
        </form>
      </Card>
    </div>
  );
}
