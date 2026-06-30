import { useEffect, useState } from "react";
import Link from "next/link";

export default function Settings() {
  const [pages, setPages] = useState([]);
  const [pageId, setPageId] = useState("");
  const [pageName, setPageName] = useState("");
  const [pageAccessToken, setPageAccessToken] = useState("");
  const [saving, setSaving] = useState(false);

  const loadPages = async () => {
    const res = await fetch("/api/pages");
    setPages(await res.json());
  };

  useEffect(() => {
    loadPages();
  }, []);

  const addPage = async () => {
    if (!pageId || !pageName || !pageAccessToken) {
      alert("Sob field puron korun");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageId, pageName, pageAccessToken }),
    });
    setSaving(false);
    if (res.ok) {
      setPageId("");
      setPageName("");
      setPageAccessToken("");
      loadPages();
    } else {
      alert("Error hoyeche, abar try korun");
    }
  };

  const removePage = async (id) => {
    if (!confirm("Ei page ta delete korte chan?")) return;
    await fetch("/api/pages", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageId: id }),
    });
    loadPages();
  };

  return (
    <div style={styles.wrapper}>
      <Link href="/" style={styles.back}>
        ← Inbox e ফিরে jan
      </Link>
      <h1 style={{ fontSize: 22 }}>Page Settings</h1>
      <p style={{ color: "var(--text-dim)", fontSize: 14 }}>
        Protita Facebook Page-er ID, Name, ar Page Access Token ekhane add korun. Token
        Meta App Dashboard → Messenger → Access Tokens theke pabe.
      </p>

      <div style={styles.form}>
        <input
          placeholder="Page ID (e.g. 123456789012345)"
          value={pageId}
          onChange={(e) => setPageId(e.target.value)}
          style={styles.input}
        />
        <input
          placeholder="Page Name (e.g. Alzeena Kids)"
          value={pageName}
          onChange={(e) => setPageName(e.target.value)}
          style={styles.input}
        />
        <input
          placeholder="Page Access Token"
          value={pageAccessToken}
          onChange={(e) => setPageAccessToken(e.target.value)}
          style={styles.input}
          type="password"
        />
        <button onClick={addPage} disabled={saving} style={styles.btn}>
          {saving ? "Saving..." : "+ Page Add Korun"}
        </button>
      </div>

      <h3 style={{ marginTop: 30, fontSize: 16 }}>Connected Pages ({pages.length})</h3>
      <div style={styles.list}>
        {pages.map((p) => (
          <div key={p.pageId} style={styles.row}>
            <div>
              <strong>{p.pageName}</strong>
              <div style={{ fontSize: 12, color: "var(--text-dim)" }}>{p.pageId}</div>
            </div>
            <button onClick={() => removePage(p.pageId)} style={styles.deleteBtn}>
              Delete
            </button>
          </div>
        ))}
        {pages.length === 0 && (
          <p style={{ color: "var(--text-dim)" }}>Ekhono kono page add kora hoy nai.</p>
        )}
      </div>

      <div style={styles.webhookBox}>
        <h3 style={{ fontSize: 15, marginTop: 0 }}>Webhook Info (Meta App e setup korar jonno)</h3>
        <p style={{ fontSize: 13, color: "var(--text-dim)" }}>
          Callback URL: <code>https://[apnar-domain]/api/webhook</code>
          <br />
          Verify Token: apnar <code>WEBHOOK_VERIFY_TOKEN</code> environment variable e ja diyechen
        </p>
      </div>
    </div>
  );
}

const styles = {
  wrapper: { maxWidth: 600, margin: "0 auto", padding: 30, color: "var(--text)" },
  back: { color: "var(--accent)", fontSize: 14, display: "inline-block", marginBottom: 20 },
  form: { display: "flex", flexDirection: "column", gap: 12, marginTop: 16 },
  input: {
    padding: "12px 14px",
    borderRadius: 8,
    border: "1px solid var(--border)",
    background: "var(--panel-2)",
    color: "var(--text)",
    outline: "none",
  },
  btn: {
    padding: "12px",
    borderRadius: 8,
    border: "none",
    background: "var(--accent)",
    color: "#fff",
    fontWeight: 600,
  },
  list: { display: "flex", flexDirection: "column", gap: 8, marginTop: 10 },
  row: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 14px",
    background: "var(--panel)",
    borderRadius: 8,
    border: "1px solid var(--border)",
  },
  deleteBtn: {
    background: "transparent",
    border: "1px solid var(--danger)",
    color: "var(--danger)",
    padding: "6px 12px",
    borderRadius: 6,
    fontSize: 12,
  },
  webhookBox: {
    marginTop: 30,
    padding: 16,
    background: "var(--panel)",
    borderRadius: 8,
    border: "1px solid var(--border)",
  },
};
