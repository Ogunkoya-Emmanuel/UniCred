import React, { useState, useEffect, useCallback, createContext, useContext, useRef } from "react";
import {
  Star, Search, User, LogOut, Plus, X, Mail, MessageCircle, Award,
  Users, Briefcase, Check, ChevronRight, Loader2, AlertCircle,
  Edit2, Trash2, ExternalLink, ShieldCheck, ArrowRight, Inbox
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */

const API_BASE = "http://127.0.0.1:8000";

async function apiFetch(path, { method = "GET", body, token, formUrlEncoded = false } = {}) {
  const headers = {};
  if (!formUrlEncoded) headers["Content-Type"] = "application/json";
  else headers["Content-Type"] = "application/x-www-form-urlencoded";
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? (formUrlEncoded ? body : JSON.stringify(body)) : undefined,
    });
  } catch (e) {
    throw new Error("Couldn't reach the server. Make sure the backend is running and reachable.");
  }

  const text = await res.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch (e) { data = text; }
  }

  if (!res.ok) {
    const msg = data && data.detail
      ? (typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail))
      : `Something went wrong (${res.status}).`;
    throw new Error(msg);
  }
  return data;
}

/* ------------------------------------------------------------------ */
/* App context                                                         */
/* ------------------------------------------------------------------ */

const AppCtx = createContext(null);
const useApp = () => useContext(AppCtx);

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                 */
/* ------------------------------------------------------------------ */

function Seal({ size = 40 }) {
  return (
    <img
      src="/icon.svg"
      width={size}
      height={size}
      alt="UniCred"
      style={{ display: "block", borderRadius: size * 0.18 }}
    />
  );
}

function StarRating({ rating = 0, count, size = 16, showCount = true }) {
  const r = Number(rating) || 0;
  const pct = Math.max(0, Math.min(100, (r / 5) * 100));
  return (
    <span className="star-rating">
      <span className="star-stack">
        <span className="star-row star-row-bg">
          {[...Array(5)].map((_, i) => <Star key={i} size={size} strokeWidth={1.5} />)}
        </span>
        <span className="star-row star-row-fg" style={{ width: `${pct}%` }}>
          {[...Array(5)].map((_, i) => <Star key={i} size={size} strokeWidth={1.5} fill="currentColor" />)}
        </span>
      </span>
      {showCount && <span className="star-count">{r.toFixed(1)} <span className="star-count-muted">({count ?? 0})</span></span>}
    </span>
  );
}

function Loader({ label = "Loading…" }) {
  return (
    <div className="loader-row">
      <Loader2 size={16} className="spin" />
      <span>{label}</span>
    </div>
  );
}

function ErrorBox({ message }) {
  if (!message) return null;
  return (
    <div className="error-box">
      <AlertCircle size={16} />
      <span>{message}</span>
    </div>
  );
}

function EmptyState({ icon: Icon = Inbox, title, subtitle }) {
  return (
    <div className="empty-state">
      <Icon size={22} strokeWidth={1.5} />
      <p className="empty-title">{title}</p>
      {subtitle && <p className="empty-subtitle">{subtitle}</p>}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}

function SkillTag({ name, count, onEndorse, endorsable, active }) {
  return (
    <span className={`skill-tag${active ? " skill-tag-active" : ""}`}>
      {name}
      {typeof count === "number" && <span className="skill-tag-count">{count}</span>}
      {endorsable && (
        <button className="skill-tag-endorse" onClick={onEndorse} title={`Endorse ${name}`}>
          <Plus size={11} strokeWidth={2.5} />
        </button>
      )}
    </span>
  );
}

function timeAgo(dateStr) {
  if (!dateStr) return "never active";
  const d = new Date(dateStr);
  const diffMs = Date.now() - d.getTime();
  const days = Math.floor(diffMs / 86400000);
  if (days <= 0) return "active today";
  if (days === 1) return "active yesterday";
  if (days < 30) return `active ${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `active ${months} mo ago`;
  return `active ${Math.floor(months / 12)} yr ago`;
}

/* ------------------------------------------------------------------ */
/* Navbar                                                              */
/* ------------------------------------------------------------------ */

function Navbar() {
  const { token, me, goTo, logout, view } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const NavLink = ({ target, children }) => (
    <button
      className={`nav-link${view === target ? " nav-link-active" : ""}`}
      onClick={() => { goTo(target); setMenuOpen(false); }}
    >
      {children}
    </button>
  );

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button className="brand" onClick={() => goTo("landing")}>
          <Seal size={28} />
          <span className="brand-word">UniCred</span>
        </button>

        <button className="nav-toggle" onClick={() => setMenuOpen(v => !v)} aria-label="Menu">
          <span /><span /><span />
        </button>

        <nav className={`nav-links${menuOpen ? " nav-links-open" : ""}`}>
          <NavLink target="search">Find talent</NavLink>
          <NavLink target="requests">Requests</NavLink>
          <NavLink target="leaderboard">Leaderboard</NavLink>
          {token ? (
            <>
              <NavLink target="dashboard">My profile</NavLink>
              <button className="nav-link nav-link-logout" onClick={() => { logout(); setMenuOpen(false); }}>
                <LogOut size={14} /> Log out
              </button>
            </>
          ) : (
            <>
              <NavLink target="login">Log in</NavLink>
              <button className="btn btn-primary btn-sm" onClick={() => { goTo("signup"); setMenuOpen(false); }}>
                Sign up
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Landing                                                             */
/* ------------------------------------------------------------------ */

function LandingPage() {
  const { goTo, token } = useApp();
  return (
    <div className="page landing">
      <section className="hero">
        <div className="hero-text">
          <div className="hero-eyebrow"><Seal size={22} /> <span>Verified by your own campus</span></div>
          <h1 className="hero-title">Find verified talent on campus.</h1>
          <p className="hero-sub">
            UniCred turns your coursework, projects and reputation into a skill profile other
            students can actually trust — backed by real reviews, not just a resume line.
          </p>
          <div className="hero-cta">
            <button className="btn btn-primary btn-lg" onClick={() => goTo(token ? "dashboard" : "signup")}>
              {token ? "Go to my profile" : "Create your profile"} <ArrowRight size={16} />
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => goTo("search")}>
              Browse talent
            </button>
          </div>
        </div>
        <div className="hero-card">
          <div className="hero-card-top">
            <div className="hero-card-avatar">AY</div>
            <div>
              <p className="hero-card-name">Amaka Y. <ShieldCheck size={13} className="verified-icon" /></p>
              <p className="hero-card-meta">Computer Science · 300L</p>
            </div>
          </div>
          <StarRating rating={4.8} count={19} size={14} />
          <div className="hero-card-tags">
            <span className="skill-tag">Figma</span>
            <span className="skill-tag">UI Design</span>
            <span className="skill-tag">Python</span>
          </div>
          <p className="hero-card-quote">"Redesigned our department's portal in a week — fast and precise."</p>
        </div>
      </section>

      <section className="how-it-works">
        <h2 className="section-title">How it works</h2>
        <div className="steps-row">
          <div className="step">
            <span className="step-num">01</span>
            <h3>Build your profile</h3>
            <p>List your real skills, link your portfolio, and set your rate or availability.</p>
          </div>
          <div className="step">
            <span className="step-num">02</span>
            <h3>Get discovered</h3>
            <p>Students searching by skill or faculty find you directly — or post a request and get matched.</p>
          </div>
          <div className="step">
            <span className="step-num">03</span>
            <h3>Earn reputation</h3>
            <p>Every finished job becomes a review and an endorsement, building a record that follows you.</p>
          </div>
        </div>
      </section>

      <section className="landing-strip">
        <div className="strip-item"><Users size={18} /><span>Peer-reviewed, not self-declared</span></div>
        <div className="strip-item"><Briefcase size={18} /><span>Real portfolio links, no fluff</span></div>
        <div className="strip-item"><Award size={18} /><span>Endorsements per skill, not just a title</span></div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Auth (login / signup)                                               */
/* ------------------------------------------------------------------ */

function AuthPage({ mode }) {
  const { setToken, goTo, refreshMe } = useApp();
  const isSignup = mode === "signup";
  const [form, setForm] = useState({ email: "", password: "", name: "", faculty: "", department: "", level: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    setError(null);
    if (!form.email || !form.password || (isSignup && !form.name)) {
      setError("Please fill in the required fields.");
      return;
    }
    setLoading(true);
    try {
      let data;
      if (isSignup) {
        data = await apiFetch("/auth/signup", {
          method: "POST",
          body: {
            email: form.email, password: form.password, name: form.name,
            faculty: form.faculty, department: form.department, level: form.level,
          },
        });
      } else {
        data = await apiFetch("/auth/login", {
          method: "POST",
          formUrlEncoded: true,
          body: new URLSearchParams({ username: form.email, password: form.password }).toString(),
        });
      }
      setToken(data.access_token);
      await refreshMe(data.access_token);
      goTo("dashboard");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => { if (e.key === "Enter") submit(); };

  return (
    <div className="page auth-page">
      <div className="auth-card">
        <div className="auth-head">
          <Seal size={32} />
          <h1>{isSignup ? "Create your profile" : "Welcome back"}</h1>
          <p>{isSignup ? "Takes about a minute." : "Log in to manage your profile."}</p>
        </div>

        {isSignup && (
          <Field label="Full name">
            <input value={form.name} onChange={set("name")} onKeyDown={onKeyDown} placeholder="e.g. Chidera Obi" />
          </Field>
        )}
        <Field label="Email">
          <input type="email" value={form.email} onChange={set("email")} onKeyDown={onKeyDown} placeholder="you@university.edu.ng" />
        </Field>
        <Field label="Password">
          <input type="password" value={form.password} onChange={set("password")} onKeyDown={onKeyDown} placeholder="••••••••" />
        </Field>
        {isSignup && (
          <div className="field-grid">
            <Field label="Faculty">
              <input value={form.faculty} onChange={set("faculty")} onKeyDown={onKeyDown} placeholder="Engineering" />
            </Field>
            <Field label="Department">
              <input value={form.department} onChange={set("department")} onKeyDown={onKeyDown} placeholder="Computer Science" />
            </Field>
            <Field label="Level">
              <input value={form.level} onChange={set("level")} onKeyDown={onKeyDown} placeholder="300" />
            </Field>
          </div>
        )}

        <ErrorBox message={error} />

        <button className="btn btn-primary btn-block" onClick={submit} disabled={loading}>
          {loading ? <Loader2 size={16} className="spin" /> : (isSignup ? "Create account" : "Log in")}
        </button>

        <p className="auth-switch">
          {isSignup ? "Already have a profile?" : "New to UniCred?"}{" "}
          <button className="link-btn" onClick={() => goTo(isSignup ? "login" : "signup")}>
            {isSignup ? "Log in" : "Sign up"}
          </button>
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard (own profile, editable)                                   */
/* ------------------------------------------------------------------ */

function Dashboard() {
  const { token, me, refreshMe, goTo } = useApp();
  const [form, setForm] = useState(null);
  const [skillInput, setSkillInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);

  const [pfTitle, setPfTitle] = useState("");
  const [pfDesc, setPfDesc] = useState("");
  const [pfLink, setPfLink] = useState("");
  const [pfError, setPfError] = useState(null);
  const [pfSaving, setPfSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    if (me) {
      setForm({
        bio: me.bio || "",
        faculty: me.faculty || "",
        department: me.department || "",
        level: me.level || "",
        photo_url: me.photo_url || "",
        contact_handle: me.contact_handle || "",
        skill_names: (me.skills || []).map(s => s.name),
      });
    }
  }, [me]);

  if (!me || !form) return <div className="page"><Loader label="Loading your profile…" /></div>;

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const addSkill = () => {
    const v = skillInput.trim();
    if (!v) return;
    if (form.skill_names.some(s => s.toLowerCase() === v.toLowerCase())) { setSkillInput(""); return; }
    setForm(f => ({ ...f, skill_names: [...f.skill_names, v] }));
    setSkillInput("");
  };
  const removeSkill = (name) => setForm(f => ({ ...f, skill_names: f.skill_names.filter(s => s !== name) }));

  const save = async () => {
    setSaving(true); setError(null); setSaved(false);
    try {
      await apiFetch("/profiles/me", { method: "PUT", token, body: form });
      await refreshMe(token);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const addPortfolio = async () => {
    if (!pfTitle.trim()) { setPfError("Give the project a title."); return; }
    setPfSaving(true); setPfError(null);
    try {
      await apiFetch("/profiles/me/portfolio", {
        method: "POST", token,
        body: { title: pfTitle, description: pfDesc, link: pfLink },
      });
      setPfTitle(""); setPfDesc(""); setPfLink("");
      await refreshMe(token);
    } catch (e) {
      setPfError(e.message);
    } finally {
      setPfSaving(false);
    }
  };

  const deletePortfolio = async (id) => {
    try {
      await apiFetch(`/profiles/me/portfolio/${id}`, { method: "DELETE", token });
      await refreshMe(token);
    } catch (e) {
      setError(e.message);
    } finally {
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="page">
      <div className="dash-head">
        <div>
          <h1 className="page-title">My profile</h1>
          <p className="page-sub">This is what other students see when they find you.</p>
        </div>
        <div className="dash-head-right">
          <StarRating rating={me.avg_rating || 0} count={me.review_count || 0} size={16} />
          <button className="link-btn" onClick={() => goTo("profile", { id: me.id })}>
            View public page <ExternalLink size={13} />
          </button>
        </div>
      </div>

      <div className="dash-grid">
        <section className="card">
          <h2 className="card-title">Details</h2>
          <Field label="Bio">
            <textarea rows={4} value={form.bio} onChange={set("bio")} placeholder="What you do, what you're best at, how you work." />
          </Field>
          <div className="field-grid">
            <Field label="Faculty"><input value={form.faculty} onChange={set("faculty")} /></Field>
            <Field label="Department"><input value={form.department} onChange={set("department")} /></Field>
            <Field label="Level"><input value={form.level} onChange={set("level")} /></Field>
          </div>
          <Field label="Photo URL">
            <input value={form.photo_url} onChange={set("photo_url")} placeholder="https://…" />
          </Field>
          <Field label="Contact handle (email or WhatsApp number)">
            <input value={form.contact_handle} onChange={set("contact_handle")} placeholder="you@mail.com or +234…" />
          </Field>

          <h2 className="card-title card-title-spaced">Skills</h2>
          <div className="skill-editor">
            {form.skill_names.map(name => (
              <span key={name} className="skill-tag skill-tag-editable">
                {name}
                <button onClick={() => removeSkill(name)}><X size={11} /></button>
              </span>
            ))}
            {form.skill_names.length === 0 && <span className="muted-text">No skills added yet.</span>}
          </div>
          <div className="skill-add-row">
            <input
              value={skillInput}
              onChange={e => setSkillInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && addSkill()}
              placeholder="Add a skill, press Enter"
            />
            <button className="btn btn-secondary btn-sm" onClick={addSkill}>Add</button>
          </div>

          <ErrorBox message={error} />
          <div className="save-row">
            <button className="btn btn-primary" onClick={save} disabled={saving}>
              {saving ? <Loader2 size={16} className="spin" /> : "Save changes"}
            </button>
            {saved && <span className="save-confirm"><Check size={14} /> Saved</span>}
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">Portfolio</h2>
          {(me.portfolio_items || []).length === 0 && (
            <EmptyState icon={Briefcase} title="No projects yet" subtitle="Add one below to show proof of work." />
          )}
          <div className="portfolio-list">
            {(me.portfolio_items || []).map(item => (
              <div key={item.id} className="portfolio-item">
                <div className="portfolio-item-main">
                  <p className="portfolio-item-title">{item.title}</p>
                  {item.description && <p className="portfolio-item-desc">{item.description}</p>}
                  {item.link && (
                    <a href={item.link} target="_blank" rel="noreferrer" className="link-btn">
                      {item.link} <ExternalLink size={12} />
                    </a>
                  )}
                </div>
                {confirmDeleteId === item.id ? (
                  <div className="confirm-row">
                    <button className="btn btn-danger btn-sm" onClick={() => deletePortfolio(item.id)}>Confirm</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setConfirmDeleteId(null)}>Cancel</button>
                  </div>
                ) : (
                  <button className="icon-btn" onClick={() => setConfirmDeleteId(item.id)} title="Delete">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="portfolio-add">
            <Field label="Project title"><input value={pfTitle} onChange={e => setPfTitle(e.target.value)} placeholder="e.g. Faculty portal redesign" /></Field>
            <Field label="Description"><textarea rows={2} value={pfDesc} onChange={e => setPfDesc(e.target.value)} placeholder="What it was, what you did" /></Field>
            <Field label="Link"><input value={pfLink} onChange={e => setPfLink(e.target.value)} placeholder="https://…" /></Field>
            <ErrorBox message={pfError} />
            <button className="btn btn-secondary" onClick={addPortfolio} disabled={pfSaving}>
              {pfSaving ? <Loader2 size={16} className="spin" /> : <><Plus size={14} /> Add project</>}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Public profile page                                                 */
/* ------------------------------------------------------------------ */

function ProfilePage({ id }) {
  const { token, me, goTo } = useApp();
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [endorsements, setEndorsements] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewError, setReviewError] = useState(null);
  const [reviewSent, setReviewSent] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const [p, r, e] = await Promise.all([
        apiFetch(`/profiles/${id}`),
        apiFetch(`/profiles/${id}/reviews`),
        apiFetch(`/endorsements/${id}/count`),
      ]);
      setProfile(p); setReviews(r || []); setEndorsements(e || {});
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <div className="page"><Loader label="Loading profile…" /></div>;
  if (error) return <div className="page"><ErrorBox message={error} /></div>;
  if (!profile) return null;

  const isOwn = me && me.id === profile.id;

  const endorse = async (skillName) => {
    if (!token) { goTo("login"); return; }
    try {
      await apiFetch(`/endorsements/${id}/${encodeURIComponent(skillName)}`, { method: "POST", token });
      const e = await apiFetch(`/endorsements/${id}/count`);
      setEndorsements(e || {});
    } catch (e) {
      setError(e.message);
    }
  };

  const submitReview = async () => {
    if (!reviewText.trim()) { setReviewError("Say a little about the experience."); return; }
    setReviewSaving(true); setReviewError(null);
    try {
      await apiFetch("/reviews", { method: "POST", token, body: { target_id: id, rating: reviewRating, text: reviewText } });
      setReviewText(""); setReviewRating(5); setReviewSent(true);
      const [p, r] = await Promise.all([apiFetch(`/profiles/${id}`), apiFetch(`/profiles/${id}/reviews`)]);
      setProfile(p); setReviews(r || []);
      setTimeout(() => setReviewSent(false), 2500);
    } catch (e) {
      setReviewError(e.message);
    } finally {
      setReviewSaving(false);
    }
  };

  const contactHref = profile.contact_handle && profile.contact_handle.includes("@")
    ? `mailto:${profile.contact_handle}`
    : null;

  return (
    <div className="page">
      <div className="profile-header card">
        <div className="profile-header-top">
          <div className="profile-avatar">
            {profile.photo_url
              ? <img src={profile.photo_url} alt={profile.name} />
              : <span>{(profile.name || "?").slice(0, 2).toUpperCase()}</span>}
          </div>
          <div className="profile-header-info">
            <h1 className="profile-name">{profile.name} <ShieldCheck size={16} className="verified-icon" title="Verified UniCred profile" /></h1>
            <p className="profile-meta">{[profile.faculty, profile.department, profile.level && `Level ${profile.level}`].filter(Boolean).join(" · ")}</p>
            <StarRating rating={profile.avg_rating || 0} count={profile.review_count || 0} size={17} />
            <p className="profile-active">{timeAgo(profile.last_active)}</p>
          </div>
          {!isOwn && (
            contactHref
              ? <a className="btn btn-primary" href={contactHref}><Mail size={15} /> Contact</a>
              : profile.contact_handle
                ? <a className="btn btn-primary" href={`https://wa.me/${profile.contact_handle.replace(/[^\d]/g, "")}`} target="_blank" rel="noreferrer"><MessageCircle size={15} /> Contact</a>
                : null
          )}
          {isOwn && <button className="btn btn-secondary" onClick={() => goTo("dashboard")}><Edit2 size={14} /> Edit profile</button>}
        </div>
        {profile.bio && <p className="profile-bio">{profile.bio}</p>}
      </div>

      <div className="profile-grid">
        <section className="card">
          <h2 className="card-title">Skills</h2>
          <div className="skill-editor">
            {(profile.skills || []).map(s => (
              <SkillTag
                key={s.id}
                name={s.name}
                count={endorsements[s.name] || 0}
                endorsable={!isOwn}
                onEndorse={() => endorse(s.name)}
              />
            ))}
            {(profile.skills || []).length === 0 && <span className="muted-text">No skills listed yet.</span>}
          </div>

          <h2 className="card-title card-title-spaced">Portfolio</h2>
          {(profile.portfolio_items || []).length === 0
            ? <EmptyState icon={Briefcase} title="No projects listed" />
            : (
              <div className="portfolio-list">
                {(profile.portfolio_items || []).map(item => (
                  <div key={item.id} className="portfolio-item">
                    <div className="portfolio-item-main">
                      <p className="portfolio-item-title">{item.title}</p>
                      {item.description && <p className="portfolio-item-desc">{item.description}</p>}
                      {item.link && <a href={item.link} target="_blank" rel="noreferrer" className="link-btn">{item.link} <ExternalLink size={12} /></a>}
                    </div>
                  </div>
                ))}
              </div>
            )}
        </section>

        <section className="card">
          <h2 className="card-title">Reviews</h2>
          {reviews.length === 0
            ? <EmptyState icon={Star} title="No reviews yet" subtitle="Be the first to leave one." />
            : (
              <div className="review-list">
                {reviews.map(r => (
                  <div key={r.id} className="review-item">
                    <div className="review-item-head">
                      <span className="review-author">{r.author_name}</span>
                      <StarRating rating={r.rating} showCount={false} size={13} />
                    </div>
                    <p className="review-text">{r.text}</p>
                  </div>
                ))}
              </div>
            )}

          {!isOwn && token && (
            <div className="review-form">
              <h3 className="card-title card-title-spaced">Leave a review</h3>
              <div className="rating-picker">
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} className={`rating-star${n <= reviewRating ? " rating-star-active" : ""}`} onClick={() => setReviewRating(n)}>
                    <Star size={22} fill={n <= reviewRating ? "currentColor" : "none"} strokeWidth={1.5} />
                  </button>
                ))}
              </div>
              <textarea rows={3} value={reviewText} onChange={e => setReviewText(e.target.value)} placeholder="How was working with them?" />
              <ErrorBox message={reviewError} />
              <button className="btn btn-primary" onClick={submitReview} disabled={reviewSaving}>
                {reviewSaving ? <Loader2 size={16} className="spin" /> : "Submit review"}
              </button>
              {reviewSent && <span className="save-confirm"><Check size={14} /> Posted</span>}
            </div>
          )}
          {!isOwn && !token && (
            <p className="muted-text">
              <button className="link-btn" onClick={() => goTo("login")}>Log in</button> to leave a review.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Search page                                                         */
/* ------------------------------------------------------------------ */

function SearchPage() {
  const { goTo } = useApp();
  const [skill, setSkill] = useState("");
  const [faculty, setFaculty] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);

  const runSearch = async () => {
    setLoading(true); setError(null); setSearched(true);
    try {
      const params = new URLSearchParams();
      if (skill.trim()) params.set("skill", skill.trim());
      if (faculty.trim()) params.set("faculty", faculty.trim());
      const data = await apiFetch(`/search?${params.toString()}`);
      setResults(data || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { runSearch(); /* initial unfiltered load */ }, []); // eslint-disable-line

  return (
    <div className="page">
      <h1 className="page-title">Find talent</h1>
      <p className="page-sub">Search by skill, narrow by faculty, or browse everyone.</p>

      <div className="search-bar card">
        <Field label="Skill">
          <input value={skill} onChange={e => setSkill(e.target.value)} onKeyDown={e => e.key === "Enter" && runSearch()} placeholder="e.g. Figma, Python, Editing" />
        </Field>
        <Field label="Faculty">
          <input value={faculty} onChange={e => setFaculty(e.target.value)} onKeyDown={e => e.key === "Enter" && runSearch()} placeholder="e.g. Engineering" />
        </Field>
        <button className="btn btn-primary" onClick={runSearch} disabled={loading}>
          {loading ? <Loader2 size={16} className="spin" /> : <><Search size={15} /> Search</>}
        </button>
      </div>

      <ErrorBox message={error} />
      {loading && <Loader label="Searching…" />}

      {!loading && results && results.length === 0 && searched && (
        <EmptyState icon={Search} title="No matches" subtitle="Try a broader skill or clear the faculty filter." />
      )}

      <div className="result-grid">
        {results && results.map(r => (
          <button key={r.id} className="result-card" onClick={() => goTo("profile", { id: r.id })}>
            <div className="result-card-top">
              <span className="result-avatar">{(r.name || "?").slice(0, 2).toUpperCase()}</span>
              <div>
                <p className="result-name">{r.name}</p>
                <p className="result-faculty">{r.faculty}</p>
              </div>
            </div>
            <StarRating rating={r.avg_rating || 0} count={r.review_count || 0} size={13} />
            <div className="result-tags">
              {(r.skills || []).slice(0, 4).map(s => (
                <span key={s.id || s.name} className="skill-tag skill-tag-sm">{s.name}</span>
              ))}
            </div>
            <span className="result-card-arrow"><ChevronRight size={16} /></span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Requests board                                                      */
/* ------------------------------------------------------------------ */

function RequestsPage() {
  const { token, goTo } = useApp();
  const [requests, setRequests] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [skillName, setSkillName] = useState("");
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [expandedId, setExpandedId] = useState(null);
  const [matches, setMatches] = useState({});
  const [matchLoading, setMatchLoading] = useState(false);

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const data = await apiFetch("/requests");
      setRequests(data || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const post = async () => {
    if (!token) { goTo("login"); return; }
    if (!title.trim() || !skillName.trim()) { setPostError("Title and skill are required."); return; }
    setPosting(true); setPostError(null);
    try {
      await apiFetch("/requests", { method: "POST", token, body: { title, description: desc, skill_name: skillName } });
      setTitle(""); setDesc(""); setSkillName(""); setShowForm(false);
      await load();
    } catch (e) {
      setPostError(e.message);
    } finally {
      setPosting(false);
    }
  };

  const toggleMatches = async (reqId) => {
    if (expandedId === reqId) { setExpandedId(null); return; }
    setExpandedId(reqId);
    if (!matches[reqId]) {
      setMatchLoading(true);
      try {
        const data = await apiFetch(`/requests/matches/${reqId}`);
        setMatches(m => ({ ...m, [reqId]: data || [] }));
      } catch (e) {
        setMatches(m => ({ ...m, [reqId]: [] }));
      } finally {
        setMatchLoading(false);
      }
    }
  };

  return (
    <div className="page">
      <div className="dash-head">
        <div>
          <h1 className="page-title">Skill requests</h1>
          <p className="page-sub">Post what you need. Matching profiles surface automatically.</p>
        </div>
        <button className="btn btn-primary" onClick={() => token ? setShowForm(v => !v) : goTo("login")}>
          <Plus size={15} /> Post a request
        </button>
      </div>

      {showForm && (
        <div className="card request-form">
          <Field label="Title"><input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Need a logo for my club" /></Field>
          <Field label="Description"><textarea rows={3} value={desc} onChange={e => setDesc(e.target.value)} placeholder="Details, deadline, budget if any" /></Field>
          <Field label="Skill needed"><input value={skillName} onChange={e => setSkillName(e.target.value)} placeholder="e.g. Graphic Design" /></Field>
          <ErrorBox message={postError} />
          <button className="btn btn-primary" onClick={post} disabled={posting}>
            {posting ? <Loader2 size={16} className="spin" /> : "Post request"}
          </button>
        </div>
      )}

      <ErrorBox message={error} />
      {loading && <Loader label="Loading requests…" />}

      {!loading && requests && requests.length === 0 && (
        <EmptyState icon={Inbox} title="No open requests" subtitle="Be the first to post one." />
      )}

      <div className="request-list">
        {requests && requests.map(r => (
          <div key={r.id} className="card request-card">
            <div className="request-card-head">
              <div>
                <p className="request-title">{r.title}</p>
                <p className="request-meta">by {r.author_name}{r.skill ? ` · looking for ${r.skill.name}` : ""}</p>
              </div>
              {r.skill && <span className="skill-tag">{r.skill.name}</span>}
            </div>
            {r.description && <p className="request-desc">{r.description}</p>}
            <button className="link-btn" onClick={() => toggleMatches(r.id)}>
              {expandedId === r.id ? "Hide matches" : "View matching profiles"} <ChevronRight size={13} />
            </button>

            {expandedId === r.id && (
              <div className="match-list">
                {matchLoading && <Loader label="Finding matches…" />}
                {!matchLoading && matches[r.id] && matches[r.id].length === 0 && (
                  <p className="muted-text">No matching profiles yet.</p>
                )}
                {!matchLoading && matches[r.id] && matches[r.id].map(m => (
                  <button key={m.id} className="match-item" onClick={() => goTo("profile", { id: m.id })}>
                    <span className="match-name">{m.name}</span>
                    <StarRating rating={m.avg_rating || 0} count={m.review_count || 0} size={12} />
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Leaderboard                                                         */
/* ------------------------------------------------------------------ */

function LeaderboardPage() {
  const { goTo } = useApp();
  const [faculty, setFaculty] = useState("");
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const params = faculty.trim() ? `?faculty=${encodeURIComponent(faculty.trim())}` : "";
      const data = await apiFetch(`/search/leaderboard${params}`);
      setRows(data || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  return (
    <div className="page">
      <h1 className="page-title">Leaderboard</h1>
      <p className="page-sub">Top-rated students, ranked by rating then review count.</p>

      <div className="search-bar card leaderboard-filter">
        <Field label="Faculty">
          <input value={faculty} onChange={e => setFaculty(e.target.value)} onKeyDown={e => e.key === "Enter" && load()} placeholder="Filter by faculty (optional)" />
        </Field>
        <button className="btn btn-primary" onClick={load} disabled={loading}>
          {loading ? <Loader2 size={16} className="spin" /> : "Apply"}
        </button>
      </div>

      <ErrorBox message={error} />
      {loading && <Loader label="Loading leaderboard…" />}

      {!loading && rows && rows.length === 0 && (
        <EmptyState icon={Award} title="No ranked profiles yet" />
      )}

      {!loading && rows && rows.length > 0 && (
        <div className="card leaderboard-card">
          {rows.map((r, i) => (
            <button key={r.id} className="leaderboard-row" onClick={() => goTo("profile", { id: r.id })}>
              <span className={`leaderboard-rank${i < 3 ? " leaderboard-rank-top" : ""}`}>{i + 1}</span>
              <span className="leaderboard-name">{r.name}</span>
              <span className="leaderboard-faculty">{r.faculty}</span>
              <StarRating rating={r.avg_rating || 0} count={r.review_count || 0} size={13} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

function Footer() {
  return (
    <footer className="footer">
      <Seal size={18} />
      <span>UniCred — built for SEES Hackathon '26</span>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Root App                                                             */
/* ------------------------------------------------------------------ */

export default function App() {
  const [token, setToken] = useState(null);
  const [me, setMe] = useState(null);
  const [view, setView] = useState("landing");
  const [params, setParams] = useState({});

  const refreshMe = useCallback(async (tk) => {
    const t = tk || token;
    if (!t) return;
    try {
      const profile = await apiFetch("/profiles/me", { token: t });
      setMe(profile);
    } catch (e) {
      // token likely invalid/expired
      setToken(null);
      setMe(null);
    }
  }, [token]);

  useEffect(() => { if (token) refreshMe(token); }, [token]); // eslint-disable-line

  const goTo = (v, p = {}) => {
    setView(v);
    setParams(p);
    window.scrollTo?.({ top: 0, behavior: "smooth" });
  };

  const logout = () => {
    setToken(null);
    setMe(null);
    goTo("landing");
  };

  let content;
  if (view === "login") content = <AuthPage mode="login" />;
  else if (view === "signup") content = <AuthPage mode="signup" />;
  else if (view === "dashboard") content = token ? <Dashboard /> : <AuthPage mode="login" />;
  else if (view === "profile") content = <ProfilePage id={params.id} />;
  else if (view === "search") content = <SearchPage />;
  else if (view === "requests") content = <RequestsPage />;
  else if (view === "leaderboard") content = <LeaderboardPage />;
  else content = <LandingPage />;

  return (
    <AppCtx.Provider value={{ token, setToken, me, refreshMe, view, goTo, logout }}>
      <div className="app-root">
        <style>{CSS}</style>
        <Navbar />
        <main>{content}</main>
        <Footer />
      </div>
    </AppCtx.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500&display=swap');

.app-root {
  --color-bg: #F5F7FA;
  --color-surface: #FFFFFF;
  --color-ink: #14212E;
  --color-ink-soft: #55677A;
  --color-primary: #17395C;
  --color-primary-dark: #0E2740;
  --color-primary-tint: #E8EEF5;
  --color-gold: #C9962C;
  --color-gold-tint: #FBF2E1;
  --color-border: #DCE3EA;
  --color-success: #2F7A4E;
  --color-danger: #B3423A;
  --font-display: 'Fraunces', Georgia, serif;
  --font-body: 'Inter', system-ui, -apple-system, sans-serif;
  --font-mono: 'IBM Plex Mono', ui-monospace, monospace;

  background: var(--color-bg);
  color: var(--color-ink);
  font-family: var(--font-body);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.app-root * { box-sizing: border-box; }
.app-root h1, .app-root h2, .app-root h3 { font-family: var(--font-display); margin: 0; }
.app-root p { margin: 0; }
.app-root button { font-family: var(--font-body); cursor: pointer; }
.app-root input, .app-root textarea, .app-root select {
  font-family: var(--font-body);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 9px 11px;
  font-size: 14px;
  color: var(--color-ink);
  background: var(--color-surface);
  width: 100%;
  outline: none;
  transition: border-color .15s;
}
.app-root input:focus, .app-root textarea:focus, .app-root select:focus { border-color: var(--color-primary); }
.app-root textarea { resize: vertical; font-family: var(--font-body); }

main { flex: 1; }
.page { max-width: 1080px; margin: 0 auto; padding: 32px 24px 64px; }
.page-title { font-size: 28px; font-weight: 600; margin-bottom: 4px; }
.page-sub { color: var(--color-ink-soft); margin-bottom: 20px; font-size: 14.5px; }

/* Navbar */
.navbar { border-bottom: 1px solid var(--color-border); background: var(--color-surface); position: sticky; top: 0; z-index: 20; }
.navbar-inner { max-width: 1080px; margin: 0 auto; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; }
.brand { display: flex; align-items: center; gap: 9px; background: none; border: none; padding: 0; }
.brand-word { font-family: var(--font-display); font-size: 20px; font-weight: 600; color: var(--color-primary-dark); }
.nav-links { display: flex; align-items: center; gap: 6px; }
.nav-link { background: none; border: none; padding: 8px 12px; border-radius: 7px; font-size: 14px; color: var(--color-ink-soft); font-weight: 500; display: flex; align-items: center; gap: 6px; }
.nav-link:hover { background: var(--color-primary-tint); color: var(--color-primary-dark); }
.nav-link-active { color: var(--color-primary-dark); background: var(--color-primary-tint); }
.nav-link-logout { color: var(--color-danger); }
.nav-toggle { display: none; flex-direction: column; gap: 4px; background: none; border: none; padding: 6px; }
.nav-toggle span { width: 20px; height: 2px; background: var(--color-ink); border-radius: 2px; }

/* Buttons */
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border-radius: 8px; padding: 10px 16px; font-size: 14px; font-weight: 600; border: 1px solid transparent; transition: all .15s; white-space: nowrap; }
.btn:disabled { opacity: .6; cursor: default; }
.btn-primary { background: var(--color-primary); color: #fff; }
.btn-primary:hover:not(:disabled) { background: var(--color-primary-dark); }
.btn-secondary { background: var(--color-surface); color: var(--color-primary-dark); border-color: var(--color-border); }
.btn-secondary:hover:not(:disabled) { border-color: var(--color-primary); }
.btn-ghost { background: none; color: var(--color-ink-soft); }
.btn-danger { background: var(--color-danger); color: #fff; }
.btn-sm { padding: 6px 11px; font-size: 13px; }
.btn-lg { padding: 13px 22px; font-size: 15px; }
.btn-block { width: 100%; margin-top: 6px; }
.link-btn { background: none; border: none; color: var(--color-primary); font-weight: 600; font-size: 13.5px; display: inline-flex; align-items: center; gap: 4px; padding: 0; }
.icon-btn { background: none; border: 1px solid var(--color-border); border-radius: 7px; padding: 7px; color: var(--color-ink-soft); }
.icon-btn:hover { color: var(--color-danger); border-color: var(--color-danger); }

/* Cards & fields */
.card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 14px; padding: 22px; }
.card-title { font-size: 15px; font-weight: 600; font-family: var(--font-body); color: var(--color-primary-dark); }
.card-title-spaced { margin-top: 22px; }
.field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 14px; }
.field-label { font-size: 12.5px; font-weight: 600; color: var(--color-ink-soft); }
.field-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }

/* Loader / error / empty */
.loader-row { display: flex; align-items: center; gap: 8px; color: var(--color-ink-soft); font-size: 14px; padding: 16px 0; }
.spin { animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.error-box { display: flex; align-items: center; gap: 8px; background: #FBEAE8; color: var(--color-danger); border: 1px solid #F0C9C4; border-radius: 8px; padding: 10px 12px; font-size: 13.5px; margin: 10px 0; }
.empty-state { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; padding: 30px 10px; color: var(--color-ink-soft); }
.empty-title { font-weight: 600; color: var(--color-ink); font-size: 14.5px; }
.empty-subtitle { font-size: 13px; }
.muted-text { color: var(--color-ink-soft); font-size: 13.5px; }

/* Stars */
.star-rating { display: inline-flex; align-items: center; gap: 8px; }
.star-stack { position: relative; display: inline-block; line-height: 0; color: var(--color-gold); }
.star-row { display: flex; }
.star-row-bg { color: var(--color-border); }
.star-row-fg { position: absolute; top: 0; left: 0; overflow: hidden; white-space: nowrap; }
.star-count { font-family: var(--font-mono); font-size: 12.5px; color: var(--color-ink-soft); }
.star-count-muted { opacity: .75; }

/* Skill tags */
.skill-tag { display: inline-flex; align-items: center; gap: 5px; background: var(--color-primary-tint); color: var(--color-primary-dark); border: 1px solid transparent; border-radius: 20px; padding: 5px 11px; font-size: 12.5px; font-weight: 600; }
.skill-tag-sm { padding: 3px 9px; font-size: 11.5px; }
.skill-tag-count { font-family: var(--font-mono); background: rgba(255,255,255,.6); border-radius: 10px; padding: 0 6px; font-size: 11px; }
.skill-tag-endorse { background: var(--color-primary); color: #fff; border: none; border-radius: 50%; width: 17px; height: 17px; display: flex; align-items: center; justify-content: center; }
.skill-tag-editable button { background: none; border: none; color: var(--color-primary-dark); display: flex; }
.skill-editor { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.skill-add-row { display: flex; gap: 8px; }

/* Landing */
.hero { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 40px; align-items: center; padding: 40px 0 60px; }
.hero-eyebrow { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: var(--color-primary-dark); margin-bottom: 18px; }
.hero-title { font-size: 44px; line-height: 1.12; font-weight: 600; letter-spacing: -0.5px; margin-bottom: 16px; }
.hero-sub { font-size: 16px; color: var(--color-ink-soft); line-height: 1.6; max-width: 480px; margin-bottom: 26px; }
.hero-cta { display: flex; gap: 12px; flex-wrap: wrap; }
.hero-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 16px; padding: 22px; display: flex; flex-direction: column; gap: 12px; box-shadow: 0 20px 40px -20px rgba(23,57,92,0.25); }
.hero-card-top { display: flex; align-items: center; gap: 12px; }
.hero-card-avatar { width: 44px; height: 44px; border-radius: 50%; background: var(--color-primary); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-family: var(--font-mono); font-size: 13px; }
.hero-card-name { font-weight: 600; font-size: 14.5px; display: flex; align-items: center; gap: 5px; }
.hero-card-meta { font-size: 12.5px; color: var(--color-ink-soft); }
.hero-card-tags { display: flex; gap: 6px; flex-wrap: wrap; }
.hero-card-quote { font-family: var(--font-display); font-style: italic; color: var(--color-ink-soft); font-size: 14px; border-top: 1px solid var(--color-border); padding-top: 12px; }
.verified-icon { color: var(--color-primary); vertical-align: -2px; }

.section-title { font-size: 22px; font-weight: 600; margin-bottom: 22px; }
.how-it-works { padding: 30px 0; border-top: 1px solid var(--color-border); }
.steps-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.step-num { font-family: var(--font-mono); color: var(--color-gold); font-size: 13px; font-weight: 600; }
.step h3 { font-size: 16px; margin: 8px 0 6px; }
.step p { color: var(--color-ink-soft); font-size: 13.5px; line-height: 1.6; }
.landing-strip { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 16px; padding: 26px 0 10px; border-top: 1px solid var(--color-border); margin-top: 20px; }
.strip-item { display: flex; align-items: center; gap: 9px; color: var(--color-ink-soft); font-size: 13.5px; }
.strip-item svg { color: var(--color-primary); }

/* Auth */
.auth-page { display: flex; justify-content: center; padding-top: 50px; }
.auth-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 16px; padding: 32px; max-width: 420px; width: 100%; }
.auth-head { text-align: center; margin-bottom: 22px; display: flex; flex-direction: column; align-items: center; gap: 8px; }
.auth-head h1 { font-size: 22px; }
.auth-head p { color: var(--color-ink-soft); font-size: 13.5px; }
.auth-switch { text-align: center; font-size: 13.5px; color: var(--color-ink-soft); margin-top: 14px; }

/* Dashboard */
.dash-head { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 12px; margin-bottom: 22px; }
.dash-head-right { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
.dash-grid { display: grid; grid-template-columns: 1.1fr 1fr; gap: 20px; align-items: start; }
.save-row { display: flex; align-items: center; gap: 12px; margin-top: 6px; }
.save-confirm { display: flex; align-items: center; gap: 5px; color: var(--color-success); font-size: 13px; font-weight: 600; }

/* Portfolio */
.portfolio-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; }
.portfolio-item { display: flex; justify-content: space-between; gap: 10px; border: 1px solid var(--color-border); border-radius: 10px; padding: 12px; }
.portfolio-item-title { font-weight: 600; font-size: 14px; }
.portfolio-item-desc { font-size: 13px; color: var(--color-ink-soft); margin: 3px 0 5px; }
.portfolio-add { border-top: 1px solid var(--color-border); padding-top: 14px; margin-top: 4px; }
.confirm-row { display: flex; gap: 6px; }

/* Profile page */
.profile-header-top { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.profile-avatar { width: 64px; height: 64px; border-radius: 50%; background: var(--color-primary-tint); color: var(--color-primary-dark); display: flex; align-items: center; justify-content: center; font-weight: 700; font-family: var(--font-mono); overflow: hidden; flex-shrink: 0; }
.profile-avatar img { width: 100%; height: 100%; object-fit: cover; }
.profile-header-info { flex: 1; min-width: 200px; display: flex; flex-direction: column; gap: 5px; }
.profile-name { font-size: 22px; font-weight: 600; display: flex; align-items: center; gap: 7px; }
.profile-meta { color: var(--color-ink-soft); font-size: 13.5px; }
.profile-active { font-size: 12px; color: var(--color-ink-soft); font-family: var(--font-mono); }
.profile-bio { margin-top: 16px; color: var(--color-ink); font-size: 14.5px; line-height: 1.6; border-top: 1px solid var(--color-border); padding-top: 16px; }
.profile-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 20px; align-items: start; }
.review-list { display: flex; flex-direction: column; gap: 12px; margin-bottom: 6px; }
.review-item { border-bottom: 1px solid var(--color-border); padding-bottom: 12px; }
.review-item-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
.review-author { font-weight: 600; font-size: 13.5px; }
.review-text { font-size: 13.5px; color: var(--color-ink-soft); line-height: 1.5; }
.review-form { border-top: 1px solid var(--color-border); margin-top: 16px; padding-top: 16px; }
.rating-picker { display: flex; gap: 4px; margin-bottom: 10px; }
.rating-star { background: none; border: none; color: var(--color-border); padding: 2px; }
.rating-star-active { color: var(--color-gold); }

/* Search */
.search-bar { display: grid; grid-template-columns: 1fr 1fr auto; gap: 12px; align-items: end; margin-bottom: 24px; }
.leaderboard-filter { grid-template-columns: 1fr auto; max-width: 480px; }
.result-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 14px; }
.result-card { text-align: left; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 10px; position: relative; transition: border-color .15s, transform .1s; }
.result-card:hover { border-color: var(--color-primary); }
.result-card-top { display: flex; align-items: center; gap: 10px; }
.result-avatar { width: 36px; height: 36px; border-radius: 50%; background: var(--color-primary-tint); color: var(--color-primary-dark); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 12px; font-family: var(--font-mono); flex-shrink: 0; }
.result-name { font-weight: 600; font-size: 14px; }
.result-faculty { font-size: 12px; color: var(--color-ink-soft); }
.result-tags { display: flex; gap: 5px; flex-wrap: wrap; }
.result-card-arrow { position: absolute; top: 14px; right: 14px; color: var(--color-ink-soft); }

/* Requests */
.request-form { margin-bottom: 20px; }
.request-list { display: flex; flex-direction: column; gap: 12px; }
.request-card-head { display: flex; justify-content: space-between; gap: 10px; align-items: flex-start; }
.request-title { font-weight: 600; font-size: 15px; }
.request-meta { font-size: 12.5px; color: var(--color-ink-soft); margin-top: 2px; }
.request-desc { font-size: 13.5px; color: var(--color-ink-soft); margin: 10px 0; line-height: 1.5; }
.match-list { margin-top: 12px; border-top: 1px solid var(--color-border); padding-top: 12px; display: flex; flex-direction: column; gap: 6px; }
.match-item { display: flex; justify-content: space-between; align-items: center; background: var(--color-bg); border: none; border-radius: 8px; padding: 8px 10px; }
.match-name { font-weight: 600; font-size: 13px; }

/* Leaderboard */
.leaderboard-card { padding: 6px; }
.leaderboard-row { width: 100%; display: grid; grid-template-columns: 32px 1.4fr 1fr auto; align-items: center; gap: 12px; background: none; border: none; padding: 12px 14px; border-radius: 10px; text-align: left; }
.leaderboard-row:hover { background: var(--color-bg); }
.leaderboard-rank { font-family: var(--font-mono); font-weight: 600; color: var(--color-ink-soft); }
.leaderboard-rank-top { color: var(--color-gold); }
.leaderboard-name { font-weight: 600; font-size: 14px; }
.leaderboard-faculty { font-size: 12.5px; color: var(--color-ink-soft); }

/* Footer */
.footer { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 24px; color: var(--color-ink-soft); font-size: 12.5px; border-top: 1px solid var(--color-border); }

/* Responsive */
@media (max-width: 860px) {
  .hero { grid-template-columns: 1fr; }
  .dash-grid, .profile-grid { grid-template-columns: 1fr; }
  .steps-row { grid-template-columns: 1fr; }
}
@media (max-width: 640px) {
  .nav-toggle { display: flex; }
  .nav-links { position: absolute; top: 100%; left: 0; right: 0; background: var(--color-surface); border-bottom: 1px solid var(--color-border); flex-direction: column; align-items: stretch; padding: 10px; display: none; }
  .nav-links-open { display: flex; }
  .field-grid { grid-template-columns: 1fr; }
  .search-bar { grid-template-columns: 1fr; }
  .hero-title { font-size: 32px; }
  .leaderboard-row { grid-template-columns: 24px 1fr auto; }
  .leaderboard-faculty { display: none; }
}
`;
