import { useEffect, useRef, useState } from "react";
import { Send, Trash2, SmilePlus, Reply as ReplyIcon, X, CornerDownRight } from "lucide-react";
import { useAuth } from "../lib/auth";
import { api } from "../lib/store";
import { Card, EmptyState } from "../components/ui";

const EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "👎"];

export default function Discussions() {
  const { user, clearUnread } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState(null); // { questionId, answerId|null, name, preview }
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  function load(scrollAfter) {
    api.getDiscussions().then((m) => {
      setMessages(m);
      setLoading(false);
      if (scrollAfter) setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    });
  }
  useEffect(() => {
    load(true);
    clearUnread();
  }, []);

  async function send(e) {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      if (replyTo) {
        await api.postAnswer(replyTo.questionId, text.trim(), replyTo.answerId);
      } else {
        await api.createDiscussion(text.trim());
      }
      setText("");
      setReplyTo(null);
      load(true);
    } finally {
      setSending(false);
    }
  }

  async function react(type, id, emoji) {
    if (type === "message") await api.reactToDiscussion(id, emoji);
    else await api.reactToAnswer(id, emoji);
    load(false);
  }

  async function removeMessage(id) {
    if (!confirm("Delete this message?")) return;
    await api.deleteDiscussion(id);
    load(false);
  }

  async function removeReply(id) {
    if (!confirm("Delete this reply?")) return;
    await api.deleteAnswer(id);
    load(false);
  }

  return (
    <div className="p-5 sm:p-8 max-w-3xl mx-auto flex flex-col h-[calc(100vh-2rem)]">
      <div className="mb-4 shrink-0">
        <p className="seal text-xs uppercase text-brass">Community</p>
        <h2 className="font-display text-2xl text-ink mt-1">Discussions</h2>
      </div>

      <Card className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <p className="text-sm text-ink-soft/70">Loading...</p>
        ) : messages.length === 0 ? (
          <EmptyState title="No messages yet" hint="Say something to get the conversation started." />
        ) : (
          messages.map((m) => (
            <div key={m.id} className="space-y-2">
              <Bubble
                item={m}
                me={user}
                onReact={(emoji) => react("message", m.id, emoji)}
                onDelete={() => removeMessage(m.id)}
                onReply={() =>
                  setReplyTo({ questionId: m.id, answerId: null, name: m.user?.name, preview: m.body })
                }
              />
              {m.answers?.length > 0 && (
                <div className="ml-8 space-y-2 border-l-2 border-rule pl-4">
                  {m.answers.map((a) => (
                    <Bubble
                      key={a.id}
                      item={a}
                      me={user}
                      small
                      replyPreview={a.reply_to}
                      onReact={(emoji) => react("answer", a.id, emoji)}
                      onDelete={() => removeReply(a.id)}
                      onReply={() =>
                        setReplyTo({ questionId: m.id, answerId: a.id, name: a.user?.name, preview: a.body })
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </Card>

      <form onSubmit={send} className="mt-3 shrink-0">
        {replyTo && (
          <div className="flex items-center justify-between bg-paper-dim rounded-t-md px-3 py-1.5 border border-b-0 border-rule text-xs">
            <span className="text-ink-soft/80 truncate flex items-center gap-1">
              <CornerDownRight size={12} className="shrink-0" />
              Replying to <span className="text-ink font-medium">{replyTo.name}</span>: "{replyTo.preview.slice(0, 60)}"
            </span>
            <button type="button" onClick={() => setReplyTo(null)} className="cursor-pointer text-ink-soft/50 hover:text-crimson shrink-0 ml-2">
              <X size={14} />
            </button>
          </div>
        )}
        <div className="flex items-center gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={replyTo ? "Write a reply..." : "Write a message to the group..."}
            className={`flex-1 border border-rule bg-card px-3 py-2.5 text-sm text-ink placeholder:text-ink-soft/40 focus:outline-none focus:ring-2 focus:ring-brass/50 focus:border-brass ${replyTo ? "rounded-b-md" : "rounded-md"}`}
          />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="cursor-pointer shrink-0 h-10 w-10 rounded-md bg-ink text-paper flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}

function Bubble({ item, me, small, replyPreview, onReact, onDelete, onReply }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const canDelete = me?.role === "admin" || item.user?.id === me?.id;
  const initials = (item.user?.name || "?").split(" ").map((n) => n[0]).slice(0, 2).join("");

  return (
    <div className="flex gap-2.5">
      <div className={`shrink-0 rounded-full bg-ink text-brass-soft flex items-center justify-center font-display ${small ? "h-7 w-7 text-xs" : "h-9 w-9 text-sm"}`}>
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <p className="text-sm font-medium text-ink">{item.user?.name || "Unknown"}</p>
          <p className="text-[11px] text-ink-soft/50">{new Date(item.created_at).toLocaleString()}</p>
        </div>

        {replyPreview && (
          <div className="flex items-center gap-1 text-[11px] text-ink-soft/60 border-l-2 border-brass/40 pl-2 mt-1">
            <CornerDownRight size={11} className="shrink-0" />
            <span className="truncate">
              <span className="text-ink-soft">{replyPreview.user?.name}:</span> {replyPreview.body}
            </span>
          </div>
        )}

        <p className="text-ink mt-0.5 text-sm">{item.body}</p>

        <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
          {Object.entries(item.reactions || {}).map(([emoji, info]) => (
            <div key={emoji} className="relative group">
              <button
                onClick={() => onReact(emoji)}
                className={`cursor-pointer text-xs rounded-full border px-2 py-0.5 flex items-center gap-1 ${
                  item.my_reaction === emoji ? "border-brass bg-brass-soft/40" : "border-rule hover:bg-paper-dim"
                }`}
              >
                <span>{emoji}</span>
                <span className="text-ink-soft/70">{info.count}</span>
              </button>
              <div className="pointer-events-none absolute z-20 bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block whitespace-nowrap bg-ink text-paper text-[11px] rounded-md px-2 py-1 shadow-md">
                {info.users.join(", ")}
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-ink" />
              </div>
            </div>
          ))}

          <div className="relative">
            <button
              onClick={() => setPickerOpen((p) => !p)}
              className="cursor-pointer text-ink-soft/40 hover:text-brass p-1"
              title="Add reaction"
            >
              <SmilePlus size={14} />
            </button>
            {pickerOpen && (
              <div className="absolute z-10 top-full left-0 mt-1 bg-card border border-rule rounded-md shadow-md p-1.5 flex gap-1">
                {EMOJIS.map((e) => (
                  <button
                    key={e}
                    onClick={() => {
                      onReact(e);
                      setPickerOpen(false);
                    }}
                    className="cursor-pointer hover:scale-125 transition-transform text-base"
                  >
                    {e}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button onClick={onReply} className="cursor-pointer text-ink-soft/40 hover:text-brass p-1" title="Reply">
            <ReplyIcon size={14} />
          </button>

          {canDelete && (
            <button onClick={onDelete} className="cursor-pointer text-ink-soft/40 hover:text-crimson p-1" title="Delete">
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}