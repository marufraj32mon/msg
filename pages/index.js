import { useEffect, useState, useRef } from "react";
import Link from "next/link";

export default function Home() {
  const [conversations, setConversations] = useState([]);
  const [pages, setPages] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [selected, setSelected] = useState(null); // {senderId, pageId}
  const [thread, setThread] = useState([]);
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const threadEndRef = useRef(null);

  const loadConversations = async () => {
    const res = await fetch("/api/messages");
    const data = await res.json();
    setConversations(data);
    setLoading(false);
  };

  const loadPages = async () => {
    const res = await fetch("/api/pages");
    const data = await res.json();
    setPages(data);
  };

  useEffect(() => {
    loadConversations();
    loadPages();
    const interval = setInterval(loadConversations, 8000); // poll every 8s
    return () => clearInterval(interval);
  }, []);

  const openThread = async (conv) => {
    setSelected(conv);
    const res = await fetch(
      `/api/messages?senderId=${conv.senderId}&pageId=${conv.pageId}`
    );
    const data = await res.json();
    setThread(data);
    setTimeout(() => threadEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    loadConversations();
  };

  const sendReply = async () => {
    if (!replyText.trim() || !selected) return;
    setSending(true);
    const res = await fetch("/api/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pageId: selected.pageId,
        senderId: selected.senderId,
        text: replyText,
      }),
    });
    const data = await res.json();
    setSending(false);
    if (data.success) {
      setReplyText("");
      openThread(selected);
    } else {
      alert("Message pathate problem hoyeche: " + (data.error || "Unknown error"));
    }
  };

  const filtered = conversations.filter(
    (c) => activeFilter === "all" || c.pageId === activeFilter
  );

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <div style={styles.wrapper}>
      {/* Sidebar: Page filter */}
      <div style={styles.pageRail}>
        <div style={styles.logo}>📥</div>
        <button
          onClick={() => setActiveFilter("all")}
          style={{
            ...styles.pageDot,
            background: activeFilter === "all" ? "var(--accent)" : "var(--panel-2)",
          }}
          title="All Pages"
        >
          All
        </button>
        {pages.map((p) => (
          <button
            key={p.pageId}
            onClick={() => setActiveFilter(p.pageId)}
            style={{
              ...styles.pageDot,
              background: activeFilter === p.pageId ? "var(--accent)" : "var(--panel-2)",
            }}
            title={p.pageName}
          >
            {p.pageName.slice(0, 2).toUpperCase()}
          </button>
        ))}
        <Link href="/settings" style={styles.settingsBtn} title="Page Settings">
          ⚙️
        </Link>
      </div>

      {/* Conversation List */}
      <div style={styles.convList}>
        <div style={styles.convHeader}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Inbox</h2>
          {totalUnread > 0 && <span style={styles.unreadBadge}>{totalUnread}</span>}
        </div>
        {loading && <p style={{ color: "var(--text-dim)", padding: 16 }}>Loading...</p>}
        {!loading && filtered.length === 0 && (
          <p style={{ color: "var(--text-dim)", padding: 16 }}>
            Kono message nai. Page connect kore webhook test korun.
          </p>
        )}
        {filtered.map((c) => (
          <div
            key={c.senderId + c.pageId}
            onClick={() => openThread(c)}
            style={{
              ...styles.convItem,
              background:
                selected?.senderId === c.senderId && selected?.pageId === c.pageId
                  ? "var(--panel-2)"
                  : "transparent",
            }}
          >
            <div style={styles.avatar}>{c.contactName?.[0] || "?"}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontWeight: 600, fontSize: 14 }}>{c.contactName}</span>
                {c.unreadCount > 0 && <span style={styles.dot} />}
              </div>
              <div style={styles.convMeta}>
                <span style={styles.pageTag}>{c.pageName}</span>
                <span style={styles.lastMsg}>{c.lastMessage}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Thread View */}
      <div style={styles.threadPanel}>
        {!selected ? (
          <div style={styles.emptyState}>
            <p>Bam dik theke ekta conversation select korun</p>
          </div>
        ) : (
          <>
            <div style={styles.threadHeader}>
              <strong>{conversations.find(c => c.senderId === selected.senderId)?.contactName}</strong>
              <span style={styles.pageTag}>
                {conversations.find((c) => c.senderId === selected.senderId)?.pageName}
              </span>
            </div>
            <div style={styles.threadBody}>
              {thread.map((m, i) => (
                <div
                  key={i}
                  style={{
                    ...styles.bubble,
                    alignSelf: m.direction === "out" ? "flex-end" : "flex-start",
                    background: m.direction === "out" ? "var(--accent)" : "var(--panel-2)",
                  }}
                >
                  {m.text}
                </div>
              ))}
              <div ref={threadEndRef} />
            </div>
            <div style={styles.replyBar}>
              <input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendReply()}
                placeholder="Reply likhun..."
                style={styles.input}
              />
              <button onClick={sendReply} disabled={sending} style={styles.sendBtn}>
                {sending ? "..." : "Send"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  wrapper: { display: "flex", height: "100vh", overflow: "hidden" },
  pageRail: {
    width: 64,
    background: "var(--panel)",
    borderRight: "1px solid var(--border)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "16px 0",
    gap: 10,
  },
  logo: { fontSize: 22, marginBottom: 8 },
  pageDot: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    border: "none",
    color: "#fff",
    fontSize: 12,
    fontWeight: 700,
  },
  settingsBtn: {
    marginTop: "auto",
    fontSize: 18,
    width: 40,
    height: 40,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "50%",
    background: "var(--panel-2)",
  },
  convList: {
    width: 320,
    borderRight: "1px solid var(--border)",
    overflowY: "auto",
    background: "var(--bg)",
  },
  convHeader: {
    padding: "16px",
    display: "flex",
    alignItems: "center",
    gap: 8,
    borderBottom: "1px solid var(--border)",
  },
  unreadBadge: {
    background: "var(--accent)",
    color: "#fff",
    fontSize: 11,
    fontWeight: 700,
    padding: "2px 8px",
    borderRadius: 12,
  },
  convItem: {
    display: "flex",
    gap: 10,
    padding: "12px 16px",
    cursor: "pointer",
    borderBottom: "1px solid var(--border)",
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: "50%",
    background: "var(--panel-2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    flexShrink: 0,
  },
  convMeta: { display: "flex", flexDirection: "column", gap: 2, marginTop: 2 },
  pageTag: {
    fontSize: 10,
    color: "var(--accent-2)",
    background: "rgba(52,211,153,0.1)",
    padding: "1px 6px",
    borderRadius: 4,
    width: "fit-content",
  },
  lastMsg: {
    fontSize: 12,
    color: "var(--text-dim)",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: "var(--accent)",
    display: "inline-block",
  },
  threadPanel: { flex: 1, display: "flex", flexDirection: "column", background: "var(--panel)" },
  emptyState: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "var(--text-dim)",
  },
  threadHeader: {
    padding: "16px 20px",
    borderBottom: "1px solid var(--border)",
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  threadBody: {
    flex: 1,
    overflowY: "auto",
    padding: 20,
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  bubble: {
    maxWidth: "60%",
    padding: "10px 14px",
    borderRadius: 14,
    fontSize: 14,
    lineHeight: 1.4,
  },
  replyBar: {
    display: "flex",
    gap: 10,
    padding: 16,
    borderTop: "1px solid var(--border)",
  },
  input: {
    flex: 1,
    padding: "10px 14px",
    borderRadius: 20,
    border: "1px solid var(--border)",
    background: "var(--panel-2)",
    color: "var(--text)",
    outline: "none",
  },
  sendBtn: {
    padding: "10px 22px",
    borderRadius: 20,
    border: "none",
    background: "var(--accent)",
    color: "#fff",
    fontWeight: 600,
  },
};
