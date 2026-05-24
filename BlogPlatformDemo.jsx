import { useState, useEffect, useRef } from "react";

// ─── Mock Data ───────────────────────────────────────────────────────────────
const MOCK_USERS = [
  { _id: "u1", username: "alex_writes", bio: "Software engineer & weekend philosopher.", avatar: "" },
  { _id: "u2", username: "sara_dev", bio: "Building things on the internet.", avatar: "" },
];

const MOCK_POSTS = [
  {
    _id: "p1", title: "The Art of Writing Clean Code",
    content: `Clean code is not just about making things work — it's about making things readable, maintainable, and elegant.

When you write code, you're writing for two audiences: the machine that runs it, and the human who reads it next. Often, that human is future you.

Here are the principles I've followed for years:

1. Names should reveal intent. A variable called "d" tells you nothing. "daysSinceLastLogin" tells you everything.

2. Functions should do one thing. If you need the word "and" to describe what a function does, it does too much.

3. Comments should explain WHY, not WHAT. The code shows what's happening. Comments should explain the reasoning behind decisions.

4. Keep it DRY — Don't Repeat Yourself. Every duplicate is a future bug waiting to happen.

Start small, refactor often, and always ask: "Would a stranger understand this in six months?"`,
    excerpt: "Clean code is not just about making things work — it's about making things readable, maintainable, and elegant.",
    tags: ["coding", "bestpractices", "engineering"],
    author: MOCK_USERS[0],
    likes: ["u2"],
    views: 342,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "p2", title: "Why I Switched from REST to GraphQL (and Back)",
    content: `GraphQL promised to solve all my problems. And for a while, it did.

The idea is beautiful: ask for exactly what you need, nothing more. No over-fetching. No under-fetching. A single endpoint that understands your data graph.

I adopted GraphQL for a mid-sized project. The developer experience was fantastic. The schema served as living documentation. Frontend teams loved the flexibility.

Then things got complicated.

N+1 query problems crept in. Caching became non-trivial. Every change to the schema needed careful deprecation planning. And newcomers to the team faced a steep learning curve.

So I went back to REST — but a better REST. With proper versioning, consistent naming, and thoughtful resource design.

The lesson? There's no silver bullet. Pick the tool that fits your team, your scale, and your constraints. Then master it.`,
    excerpt: "GraphQL promised to solve all my problems. And for a while, it did. Here's what changed my mind.",
    tags: ["graphql", "rest", "api", "webdev"],
    author: MOCK_USERS[1],
    likes: ["u1", "u2"],
    views: 891,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "p3", title: "On Burnout, Recovery, and Finding Balance as a Developer",
    content: `Three years ago I hit a wall. Not a creative wall — a complete, total shutdown. I couldn't open my laptop without a wave of dread washing over me.

I'd been coding 12-hour days for almost a year. Side projects, main job, freelance gigs. I thought hustle was the path to success.

Recovery took months. Here's what actually helped:

Strict working hours. When 6pm came, the laptop closed. No exceptions.

Exercise. Not for fitness goals, just movement. Daily walks changed my relationship with my own brain.

Reading non-technical books. My mind needed problems that didn't involve semicolons.

Saying no. To projects, to Slack messages after hours, to the relentless optimisation of every waking minute.

The industry glorifies overwork. But the best code I've ever written came after rest — not despite it.

Take care of the programmer first. The code will follow.`,
    excerpt: "Three years ago I hit a wall. Total shutdown. Here's what recovery actually looked like.",
    tags: ["burnout", "mentalhealth", "developer", "life"],
    author: MOCK_USERS[0],
    likes: [],
    views: 1204,
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    _id: "p4", title: "Tailwind CSS: Love It or Hate It, Here's Why It Won",
    content: `I was a Tailwind skeptic. Utility-first CSS felt like writing inline styles with extra steps. "Just use BEM," I said. "Separation of concerns," I insisted.

Then I used it on a real project for three months.

The thing Tailwind gets right isn't the utilities — it's the constraints. You're not choosing from infinite colors; you're choosing from a curated scale. Not any font size, but a deliberate set of sizes that work together.

Consistency stops being a discipline and starts being the default.

And the co-location of styles with markup? It turns out that's actually nice. You don't hunt through five CSS files to find what makes a button blue. It's right there.

Am I fully converted? Almost. I still reach for custom CSS for complex animations and truly unique components. But for building UIs fast, with a team, Tailwind is hard to beat.

The haters will be using it in two years. Watch.`,
    excerpt: "I was a Tailwind skeptic. Then I used it on a real project for three months. Here's what changed.",
    tags: ["tailwind", "css", "frontend"],
    author: MOCK_USERS[1],
    likes: ["u1"],
    views: 567,
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const MOCK_COMMENTS = {
  p1: [
    { _id: "c1", content: "This is exactly what I needed to read today. Point 2 about functions hit hard — I just refactored a monster function yesterday.", author: MOCK_USERS[1], createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), replies: [
      { _id: "c1r1", content: "Glad it helped! The single-responsibility principle is underrated — once it clicks, you can't unsee bad code.", author: MOCK_USERS[0], createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), replies: [] }
    ]},
    { _id: "c2", content: "I'd add: keep functions short. If it doesn't fit on a screen, it's probably doing too much.", author: { _id: "u3", username: "reader_42", avatar: "" }, createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), replies: [] },
  ],
  p2: [
    { _id: "c3", content: "The N+1 problem is what killed GraphQL adoption at our company too. DataLoader helps but adds cognitive overhead.", author: MOCK_USERS[0], createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), replies: [] },
  ],
  p3: [
    { _id: "c4", content: "Thank you for writing this. I'm in the middle of this right now and it helps to know there's a way through.", author: { _id: "u3", username: "reader_42", avatar: "" }, createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), replies: [] },
  ],
  p4: [],
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
const timeAgo = (date) => {
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
};

const Avatar = ({ user, size = 32 }) => (
  <div style={{
    width: size, height: size, borderRadius: "50%",
    background: "#0a0a0f", color: "#f7f4ef",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: size * 0.35, fontWeight: 700, flexShrink: 0,
    fontFamily: "'Playfair Display', serif", border: "2px solid #c9a84c"
  }}>
    {user?.username?.[0]?.toUpperCase() || "?"}
  </div>
);

// ─── Styles ───────────────────────────────────────────────────────────────────
const S = {
  app: { fontFamily: "'DM Sans', sans-serif", background: "#f7f4ef", minHeight: "100vh", color: "#1a1a2e" },

  // Navbar
  nav: { position: "sticky", top: 0, zIndex: 100, background: "rgba(247,244,239,0.94)", backdropFilter: "blur(12px)", borderBottom: "1px solid #e2ddd5", padding: "0 24px" },
  navInner: { maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 },
  logo: { display: "flex", alignItems: "center", gap: 8, fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", fontWeight: 700, color: "#0a0a0f", cursor: "pointer" },
  logoIcon: { color: "#c9a84c", fontSize: "1.2rem" },
  navActions: { display: "flex", alignItems: "center", gap: 10 },

  // Buttons
  btnGold: { padding: "7px 16px", background: "#c9a84c", color: "#0a0a0f", border: "none", borderRadius: 4, fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" },
  btnGhost: { padding: "7px 16px", background: "transparent", color: "#4a4a6a", border: "1px solid #e2ddd5", borderRadius: 4, fontWeight: 500, fontSize: "0.875rem", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" },
  btnInk: { padding: "9px 18px", background: "#0a0a0f", color: "#f7f4ef", border: "none", borderRadius: 4, fontWeight: 500, fontSize: "0.9rem", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" },
  btnDanger: { padding: "6px 12px", background: "#fee2e2", color: "#b91c1c", border: "1px solid #fca5a5", borderRadius: 4, fontSize: "0.8rem", fontWeight: 500, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" },

  // Hero
  hero: { background: "#0a0a0f", color: "#f7f4ef", padding: "60px 24px 52px", position: "relative", overflow: "hidden" },
  heroInner: { maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" },
  heroEyebrow: { fontSize: "0.75rem", letterSpacing: "0.15em", textTransform: "uppercase", color: "#c9a84c", fontWeight: 500, marginBottom: 12 },
  heroTitle: { fontFamily: "'Playfair Display', serif", fontSize: "clamp(2.4rem,5vw,3.8rem)", fontWeight: 700, lineHeight: 1.1, marginBottom: 14, letterSpacing: "-0.02em" },
  heroSub: { fontSize: "0.95rem", color: "rgba(247,244,239,0.6)", maxWidth: 380, lineHeight: 1.7 },
  heroQuill: { fontSize: "7rem", opacity: 0.07, transform: "rotate(-20deg)", userSelect: "none" },

  // Cards
  card: { background: "white", border: "1px solid #e2ddd5", borderRadius: 8, padding: 24, transition: "all 0.2s", cursor: "pointer" },
  cardMeta: { display: "flex", alignItems: "center", gap: 8, marginBottom: 12 },
  cardTitle: { fontFamily: "'Playfair Display', serif", fontSize: "1.25rem", fontWeight: 700, lineHeight: 1.3, color: "#1a1a2e", marginBottom: 8, transition: "color 0.15s" },
  cardExcerpt: { fontSize: "0.875rem", color: "#4a4a6a", lineHeight: 1.65, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" },
  cardFooter: { display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14, paddingTop: 12, borderTop: "1px solid #e2ddd5" },
  tag: { fontSize: "0.72rem", fontWeight: 500, color: "#8888aa", background: "#ede9e1", padding: "3px 8px", borderRadius: 20, border: "1px solid #e2ddd5" },
  stats: { display: "flex", gap: 10, fontSize: "0.78rem", color: "#8888aa" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 22 },

  // Form
  formGroup: { display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 },
  label: { fontSize: "0.82rem", fontWeight: 600, color: "#4a4a6a" },
  input: { padding: "10px 14px", border: "1px solid #e2ddd5", borderRadius: 4, fontSize: "0.95rem", background: "#f7f4ef", color: "#1a1a2e", fontFamily: "'DM Sans', sans-serif", outline: "none", transition: "border-color 0.2s" },
  textarea: { padding: "10px 14px", border: "1px solid #e2ddd5", borderRadius: 4, fontSize: "0.95rem", background: "#f7f4ef", color: "#1a1a2e", fontFamily: "'DM Sans', sans-serif", resize: "vertical", outline: "none", lineHeight: 1.65 },

  // Toast
  toast: { position: "fixed", bottom: 24, right: 24, background: "#0a0a0f", color: "#f7f4ef", padding: "12px 20px", borderRadius: 6, fontSize: "0.875rem", fontWeight: 500, boxShadow: "0 8px 32px rgba(0,0,0,0.2)", zIndex: 9999, display: "flex", alignItems: "center", gap: 8, animation: "slideUp 0.3s ease" },
};

// ─── Toast ────────────────────────────────────────────────────────────────────
const Toast = ({ msg, onDone }) => {
  useEffect(() => { const t = setTimeout(onDone, 2400); return () => clearTimeout(t); }, [onDone]);
  return <div style={S.toast}>✦ {msg}</div>;
};

// ─── PostCard ─────────────────────────────────────────────────────────────────
const PostCard = ({ post, onClick }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      style={{ ...S.card, transform: hovered ? "translateY(-3px)" : "none", boxShadow: hovered ? "0 8px 32px rgba(0,0,0,0.13)" : "none", borderColor: hovered ? "#c9a84c" : "#e2ddd5" }}
      onClick={() => onClick(post)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={S.cardMeta}>
        <Avatar user={post.author} size={26} />
        <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "#4a4a6a" }}>{post.author.username}</span>
        <span style={{ color: "#c8c3ba", fontSize: "1rem" }}>·</span>
        <span style={{ fontSize: "0.78rem", color: "#8888aa" }}>{timeAgo(post.createdAt)}</span>
      </div>
      <div style={{ ...S.cardTitle, color: hovered ? "#c9a84c" : "#1a1a2e" }}>{post.title}</div>
      <div style={S.cardExcerpt}>{post.excerpt}</div>
      <div style={S.cardFooter}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {post.tags.slice(0, 3).map(t => <span key={t} style={S.tag}>#{t}</span>)}
        </div>
        <div style={S.stats}>
          <span>♥ {post.likes.length}</span>
          <span>💬 {(MOCK_COMMENTS[post._id] || []).length}</span>
          <span>👁 {post.views}</span>
        </div>
      </div>
    </div>
  );
};

// ─── Comment ──────────────────────────────────────────────────────────────────
const CommentItem = ({ comment, onReply, depth = 0 }) => (
  <div style={{ display: "flex", gap: 10, padding: "14px 0", borderBottom: depth === 0 ? "1px solid #e2ddd5" : "none", marginLeft: depth > 0 ? 36 : 0, borderLeft: depth > 0 ? "2px solid #e2ddd5" : "none", paddingLeft: depth > 0 ? 14 : 0 }}>
    <Avatar user={comment.author} size={30} />
    <div style={{ flex: 1 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "baseline", marginBottom: 5 }}>
        <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>{comment.author.username}</span>
        <span style={{ fontSize: "0.75rem", color: "#8888aa" }}>{timeAgo(comment.createdAt)}</span>
      </div>
      <p style={{ fontSize: "0.9rem", color: "#4a4a6a", lineHeight: 1.65, margin: 0 }}>{comment.content}</p>
      {depth === 0 && (
        <button onClick={() => onReply(comment._id)} style={{ marginTop: 6, fontSize: "0.75rem", color: "#8888aa", background: "none", border: "none", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", padding: 0 }}>
          ↩ Reply
        </button>
      )}
      {comment.replies?.map(r => <CommentItem key={r._id} comment={r} onReply={() => {}} depth={1} />)}
    </div>
  </div>
);

// ─── PostDetail View ──────────────────────────────────────────────────────────
const PostDetail = ({ post, currentUser, onBack, onToast, onLike }) => {
  const [comments, setComments] = useState(MOCK_COMMENTS[post._id] || []);
  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const liked = currentUser && post.likes.includes(currentUser._id);

  const handleComment = () => {
    if (!currentUser) { onToast("Sign in to comment"); return; }
    if (!newComment.trim()) return;
    const c = { _id: `c${Date.now()}`, content: newComment, author: currentUser, createdAt: new Date().toISOString(), replies: [] };
    setComments(prev => [c, ...prev]);
    setNewComment("");
    onToast("Comment posted!");
  };

  const handleReply = (commentId) => {
    if (!currentUser) { onToast("Sign in to reply"); return; }
    if (!replyText.trim()) return;
    const reply = { _id: `r${Date.now()}`, content: replyText, author: currentUser, createdAt: new Date().toISOString(), replies: [] };
    setComments(prev => prev.map(c => c._id === commentId ? { ...c, replies: [...(c.replies || []), reply] } : c));
    setReplyText("");
    setReplyingTo(null);
    onToast("Reply posted!");
  };

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", padding: "40px 24px 80px" }}>
      <button onClick={onBack} style={{ ...S.btnGhost, marginBottom: 28, display: "flex", alignItems: "center", gap: 6 }}>
        ← Back
      </button>

      <article style={{ background: "white", border: "1px solid #e2ddd5", borderRadius: 8, overflow: "hidden", marginBottom: 28, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
        <div style={{ padding: "36px 40px 24px", borderBottom: "1px solid #e2ddd5" }}>
          <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
            {post.tags.map(t => <span key={t} style={S.tag}>#{t}</span>)}
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.8rem,4vw,2.5rem)", fontWeight: 700, lineHeight: 1.2, color: "#1a1a2e", marginBottom: 20, letterSpacing: "-0.02em" }}>
            {post.title}
          </h1>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Avatar user={post.author} size={38} />
              <div>
                <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>{post.author.username}</div>
                <div style={{ fontSize: "0.78rem", color: "#8888aa" }}>{timeAgo(post.createdAt)} · {post.views} views</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: "32px 40px", fontSize: "1.05rem", lineHeight: 1.85, color: "#1a1a2e" }}>
          {post.content.split("\n\n").map((para, i) => para.trim() ? <p key={i} style={{ marginBottom: "1.4em" }}>{para}</p> : null)}
        </div>

        <div style={{ padding: "16px 40px", borderTop: "1px solid #e2ddd5", background: "#f7f4ef", display: "flex", alignItems: "center", gap: 18 }}>
          <button
            onClick={() => onLike(post._id)}
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", border: `1px solid ${liked ? "#c0522a" : "#e2ddd5"}`, borderRadius: 20, fontSize: "0.88rem", fontWeight: 500, color: liked ? "#c0522a" : "#4a4a6a", background: liked ? "#fff5f5" : "white", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s" }}
          >
            {liked ? "♥" : "♡"} {post.likes.length} {post.likes.length === 1 ? "Like" : "Likes"}
          </button>
          <span style={{ fontSize: "0.88rem", color: "#8888aa" }}>💬 {comments.length} comments</span>
        </div>
      </article>

      {/* Comments */}
      <section style={{ background: "white", border: "1px solid #e2ddd5", borderRadius: 8, padding: "28px 36px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.25rem", fontWeight: 700, marginBottom: 22, display: "flex", alignItems: "center", gap: 10 }}>
          Discussion
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "0.82rem", fontWeight: 500, color: "#8888aa", background: "#ede9e1", padding: "2px 10px", borderRadius: 20, border: "1px solid #e2ddd5" }}>
            {comments.length}
          </span>
        </h2>

        {currentUser ? (
          <div style={{ display: "flex", gap: 12, marginBottom: 24, paddingBottom: 24, borderBottom: "1px solid #e2ddd5" }}>
            <Avatar user={currentUser} size={34} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
              <textarea
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                placeholder="Share your thoughts…"
                rows={3}
                style={S.textarea}
                onFocus={e => e.target.style.borderColor = "#c9a84c"}
                onBlur={e => e.target.style.borderColor = "#e2ddd5"}
              />
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button onClick={handleComment} style={S.btnInk}>Post Comment</button>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ marginBottom: 24, padding: "16px", background: "#f7f4ef", borderRadius: 6, fontSize: "0.9rem", color: "#4a4a6a", border: "1px solid #e2ddd5" }}>
            Sign in to join the discussion.
          </div>
        )}

        {comments.length === 0 ? (
          <p style={{ color: "#8888aa", fontSize: "0.9rem", padding: "12px 0" }}>No comments yet — be the first!</p>
        ) : (
          comments.map(c => (
            <div key={c._id}>
              <CommentItem comment={c} onReply={(id) => setReplyingTo(replyingTo === id ? null : id)} />
              {replyingTo === c._id && (
                <div style={{ marginLeft: 42, marginTop: -8, marginBottom: 8, display: "flex", flexDirection: "column", gap: 8 }}>
                  <textarea value={replyText} onChange={e => setReplyText(e.target.value)} placeholder={`Reply to ${c.author.username}…`} rows={2} style={{ ...S.textarea, fontSize: "0.85rem" }} />
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => handleReply(c._id)} style={{ ...S.btnInk, padding: "6px 14px", fontSize: "0.82rem" }}>Reply</button>
                    <button onClick={() => setReplyingTo(null)} style={{ ...S.btnGhost, padding: "6px 14px", fontSize: "0.82rem" }}>Cancel</button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </section>
    </div>
  );
};

// ─── Auth Modal ───────────────────────────────────────────────────────────────
const AuthModal = ({ mode, onClose, onAuth }) => {
  const [tab, setTab] = useState(mode);
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = () => {
    setError("");
    if (tab === "login") {
      const found = MOCK_USERS.find(u => u.username === form.email || u.username + "@demo.com" === form.email);
      if (!found || form.password.length < 3) { setError("Invalid credentials. Try: alex_writes / any password"); return; }
      onAuth(found);
    } else {
      if (!form.username || !form.email || form.password.length < 6) { setError("Please fill all fields (password min 6 chars)"); return; }
      onAuth({ _id: `u${Date.now()}`, username: form.username, bio: "", avatar: "" });
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(10,10,15,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: 20 }} onClick={onClose}>
      <div style={{ background: "white", borderRadius: 10, padding: 36, width: "100%", maxWidth: 400, boxShadow: "0 20px 60px rgba(0,0,0,0.25)" }} onClick={e => e.stopPropagation()}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: "1.8rem", color: "#c9a84c", marginBottom: 10 }}>✒</div>
          <div style={{ display: "flex", gap: 0, background: "#f7f4ef", borderRadius: 6, padding: 3, marginBottom: 4 }}>
            {["login", "register"].map(t => (
              <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: "8px", border: "none", borderRadius: 4, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer", transition: "all 0.2s", background: tab === t ? "white" : "transparent", color: tab === t ? "#0a0a0f" : "#8888aa", boxShadow: tab === t ? "0 1px 4px rgba(0,0,0,0.1)" : "none" }}>
                {t === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>
        </div>

        {tab === "register" && (
          <div style={S.formGroup}>
            <label style={S.label}>Username</label>
            <input style={S.input} placeholder="your_username" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} onFocus={e => e.target.style.borderColor = "#c9a84c"} onBlur={e => e.target.style.borderColor = "#e2ddd5"} />
          </div>
        )}
        <div style={S.formGroup}>
          <label style={S.label}>{tab === "login" ? "Username or Email" : "Email"}</label>
          <input style={S.input} placeholder={tab === "login" ? "alex_writes" : "you@example.com"} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} onFocus={e => e.target.style.borderColor = "#c9a84c"} onBlur={e => e.target.style.borderColor = "#e2ddd5"} />
        </div>
        <div style={S.formGroup}>
          <label style={S.label}>Password</label>
          <input type="password" style={S.input} placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} onFocus={e => e.target.style.borderColor = "#c9a84c"} onBlur={e => e.target.style.borderColor = "#e2ddd5"} />
        </div>
        {error && <div style={{ color: "#c0522a", fontSize: "0.82rem", marginBottom: 12, padding: "8px 12px", background: "#fff5f5", borderRadius: 4, border: "1px solid #fca5a5" }}>{error}</div>}
        {tab === "login" && <div style={{ fontSize: "0.78rem", color: "#8888aa", marginBottom: 12 }}>Demo: username <strong>alex_writes</strong>, any password</div>}
        <button onClick={handleSubmit} style={{ ...S.btnInk, width: "100%", padding: 12, fontSize: "0.95rem", fontWeight: 600 }}>
          {tab === "login" ? "Sign In" : "Create Account"}
        </button>
        <button onClick={onClose} style={{ width: "100%", marginTop: 10, padding: "8px", background: "none", border: "none", color: "#8888aa", fontSize: "0.82rem", cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>Cancel</button>
      </div>
    </div>
  );
};

// ─── Write Post Modal ─────────────────────────────────────────────────────────
const WriteModal = ({ user, onClose, onPublish }) => {
  const [form, setForm] = useState({ title: "", content: "", tags: "" });
  const [error, setError] = useState("");

  const handlePublish = () => {
    if (!form.title.trim() || !form.content.trim()) { setError("Title and content are required."); return; }
    const tags = form.tags.split(",").map(t => t.trim()).filter(Boolean);
    const post = {
      _id: `p${Date.now()}`,
      title: form.title,
      content: form.content,
      excerpt: form.content.substring(0, 180) + "…",
      tags,
      author: user,
      likes: [],
      views: 0,
      createdAt: new Date().toISOString(),
    };
    onPublish(post);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(10,10,15,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: 20 }} onClick={onClose}>
      <div style={{ background: "white", borderRadius: 10, padding: 36, width: "100%", maxWidth: 680, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.25)" }} onClick={e => e.stopPropagation()}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", marginBottom: 22 }}>Write a New Post</h2>
        <div style={S.formGroup}>
          <label style={S.label}>Title *</label>
          <input style={{ ...S.input, fontSize: "1.05rem" }} placeholder="An intriguing headline…" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} onFocus={e => e.target.style.borderColor = "#c9a84c"} onBlur={e => e.target.style.borderColor = "#e2ddd5"} />
        </div>
        <div style={S.formGroup}>
          <label style={S.label}>Content *</label>
          <textarea style={{ ...S.textarea, minHeight: 200 }} placeholder="Tell your story…" value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} onFocus={e => e.target.style.borderColor = "#c9a84c"} onBlur={e => e.target.style.borderColor = "#e2ddd5"} />
        </div>
        <div style={S.formGroup}>
          <label style={S.label}>Tags <span style={{ fontWeight: 400, color: "#8888aa" }}>(comma separated)</span></label>
          <input style={S.input} placeholder="tech, design, life…" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} onFocus={e => e.target.style.borderColor = "#c9a84c"} onBlur={e => e.target.style.borderColor = "#e2ddd5"} />
        </div>
        {error && <div style={{ color: "#c0522a", fontSize: "0.82rem", marginBottom: 12, padding: "8px 12px", background: "#fff5f5", borderRadius: 4 }}>{error}</div>}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button onClick={onClose} style={S.btnGhost}>Cancel</button>
          <button onClick={handlePublish} style={S.btnGold}>✦ Publish Post</button>
        </div>
      </div>
    </div>
  );
};

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [posts, setPosts] = useState(MOCK_POSTS);
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView] = useState("home"); // home | detail | profile
  const [selectedPost, setSelectedPost] = useState(null);
  const [profileUser, setProfileUser] = useState(null);
  const [authModal, setAuthModal] = useState(null); // null | "login" | "register"
  const [writeModal, setWriteModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const showToast = (msg) => { setToast(msg); };

  const handleAuth = (user) => { setCurrentUser(user); setAuthModal(null); showToast(`Welcome, ${user.username}!`); };

  const handleLike = (postId) => {
    if (!currentUser) { showToast("Sign in to like posts"); return; }
    setPosts(prev => prev.map(p => {
      if (p._id !== postId) return p;
      const liked = p.likes.includes(currentUser._id);
      return { ...p, likes: liked ? p.likes.filter(id => id !== currentUser._id) : [...p.likes, currentUser._id] };
    }));
    if (selectedPost?._id === postId) {
      setSelectedPost(prev => {
        const liked = prev.likes.includes(currentUser._id);
        return { ...prev, likes: liked ? prev.likes.filter(id => id !== currentUser._id) : [...prev.likes, currentUser._id] };
      });
    }
  };

  const handlePublish = (post) => {
    setPosts(prev => [post, ...prev]);
    MOCK_COMMENTS[post._id] = [];
    setWriteModal(false);
    showToast("Post published! 🎉");
  };

  const handleDeletePost = (postId) => {
    setPosts(prev => prev.filter(p => p._id !== postId));
    setView("home");
    setSelectedPost(null);
    showToast("Post deleted.");
  };

  const filteredPosts = posts.filter(p =>
    !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.excerpt.toLowerCase().includes(search.toLowerCase()) || p.tags.some(t => t.includes(search.toLowerCase()))
  );

  const profilePosts = profileUser ? posts.filter(p => p.author._id === profileUser._id) : [];

  return (
    <div style={S.app}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #f7f4ef; }
        @keyframes slideUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeInUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        .post-enter { animation: fadeInUp 0.4s ease forwards; }
      `}</style>

      {/* Navbar */}
      <nav style={S.nav}>
        <div style={S.navInner}>
          <div style={S.logo} onClick={() => { setView("home"); setSelectedPost(null); }}>
            <span style={S.logoIcon}>✒</span>
            <span>Inkwell</span>
          </div>
          <div style={S.navActions}>
            {currentUser ? (
              <>
                <button style={S.btnGold} onClick={() => setWriteModal(true)}>+ Write</button>
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 12px", border: "1px solid #e2ddd5", borderRadius: 4, background: "white", cursor: "pointer" }}
                  onClick={() => { setProfileUser(currentUser); setView("profile"); }}>
                  <Avatar user={currentUser} size={26} />
                  <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>{currentUser.username}</span>
                  <button onClick={(e) => { e.stopPropagation(); setCurrentUser(null); showToast("Signed out"); }} style={{ fontSize: "0.75rem", color: "#8888aa", background: "none", border: "none", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", marginLeft: 4 }}>✕</button>
                </div>
              </>
            ) : (
              <>
                <button style={S.btnGhost} onClick={() => setAuthModal("login")}>Sign In</button>
                <button style={S.btnGold} onClick={() => setAuthModal("register")}>Get Started</button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Home */}
      {view === "home" && (
        <>
          <section style={S.hero}>
            <div style={{ ...S.heroInner, maxWidth: 1100, margin: "0 auto" }}>
              <div>
                <p style={S.heroEyebrow}>Where ideas take root</p>
                <h1 style={S.heroTitle}>Write. Share.<br /><em style={{ fontStyle: "italic", color: "#c9a84c" }}>Inspire.</em></h1>
                <p style={S.heroSub}>A community of thinkers and storytellers. Publish your ideas, discover new perspectives.</p>
              </div>
              <div style={S.heroQuill}>✒</div>
            </div>
          </section>

          <div style={{ background: "white", borderBottom: "1px solid #e2ddd5", padding: "16px 24px", position: "sticky", top: 60, zIndex: 50 }}>
            <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", gap: 10, maxWidth: 560 }}>
              <input
                style={{ ...S.input, flex: 1 }}
                placeholder="Search stories…"
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && setSearch(searchInput)}
                onFocus={e => e.target.style.borderColor = "#c9a84c"}
                onBlur={e => e.target.style.borderColor = "#e2ddd5"}
              />
              <button style={S.btnInk} onClick={() => setSearch(searchInput)}>Search</button>
              {search && <button style={S.btnGhost} onClick={() => { setSearch(""); setSearchInput(""); }}>Clear</button>}
            </div>
          </div>

          <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px 80px" }}>
            {search && <p style={{ marginBottom: 20, fontSize: "0.9rem", color: "#4a4a6a" }}>Results for "<strong>{search}</strong>" — {filteredPosts.length} found</p>}
            {filteredPosts.length === 0 ? (
              <div style={{ textAlign: "center", padding: "80px 20px", color: "#8888aa" }}>
                <div style={{ fontSize: "3rem", marginBottom: 14 }}>📜</div>
                <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.4rem", color: "#4a4a6a", marginBottom: 8 }}>No stories found</h3>
                <p>Try a different search term.</p>
              </div>
            ) : (
              <div style={S.grid}>
                {filteredPosts.map((post, i) => (
                  <div key={post._id} className="post-enter" style={{ animationDelay: `${i * 0.06}s` }}>
                    <PostCard post={post} onClick={(p) => { setSelectedPost(p); setView("detail"); }} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Post Detail */}
      {view === "detail" && selectedPost && (
        <PostDetail
          post={posts.find(p => p._id === selectedPost._id) || selectedPost}
          currentUser={currentUser}
          onBack={() => { setView("home"); setSelectedPost(null); }}
          onToast={showToast}
          onLike={handleLike}
        />
      )}

      {/* Profile */}
      {view === "profile" && profileUser && (
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px 80px" }}>
          <button onClick={() => setView("home")} style={{ ...S.btnGhost, marginBottom: 28 }}>← Back</button>
          <div style={{ background: "white", border: "1px solid #e2ddd5", borderRadius: 8, padding: 32, marginBottom: 28, display: "flex", gap: 24, alignItems: "flex-start", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
            <Avatar user={profileUser} size={72} />
            <div>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.7rem", fontWeight: 700, marginBottom: 6 }}>{profileUser.username}</h1>
              {profileUser.bio && <p style={{ fontSize: "0.95rem", color: "#4a4a6a", marginBottom: 6 }}>{profileUser.bio}</p>}
              <p style={{ fontSize: "0.78rem", color: "#8888aa" }}>{profilePosts.length} posts published</p>
            </div>
          </div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.3rem", fontWeight: 700, marginBottom: 20 }}>
            {currentUser?._id === profileUser._id ? "Your Stories" : `Stories by ${profileUser.username}`}
          </h2>
          {profilePosts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#8888aa" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>📝</div>
              <p>No posts yet.</p>
            </div>
          ) : (
            <div style={S.grid}>
              {profilePosts.map(post => (
                <PostCard key={post._id} post={post} onClick={(p) => { setSelectedPost(p); setView("detail"); }} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {authModal && <AuthModal mode={authModal} onClose={() => setAuthModal(null)} onAuth={handleAuth} />}
      {writeModal && currentUser && <WriteModal user={currentUser} onClose={() => setWriteModal(false)} onPublish={handlePublish} />}
      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
