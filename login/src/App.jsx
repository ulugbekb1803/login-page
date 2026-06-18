import { useState, useEffect, useRef, useCallback } from "react";
import "./App.css";

// ===== BACKEND (localStorage-based) =====
const DB = {
  getUsers: () => JSON.parse(localStorage.getItem("kundalik_users") || "[]"),
  saveUsers: (u) => localStorage.setItem("kundalik_users", JSON.stringify(u)),
  getSession: () => JSON.parse(localStorage.getItem("kundalik_session") || "null"),
  setSession: (u) => localStorage.setItem("kundalik_session", JSON.stringify(u)),
  clearSession: () => localStorage.removeItem("kundalik_session"),
  getTasks: (user, date) => JSON.parse(localStorage.getItem(`tasks_${user}_${date}`) || "[]"),
  saveTasks: (user, date, tasks) => localStorage.setItem(`tasks_${user}_${date}`, JSON.stringify(tasks)),
  getJournal: (user) => JSON.parse(localStorage.getItem(`journal_${user}`) || "[]"),
  saveJournal: (user, entries) => localStorage.setItem(`journal_${user}`, JSON.stringify(entries)),
  getSessions: (user, date) => JSON.parse(localStorage.getItem(`sessions_${user}_${date}`) || "[]"),
  saveSessions: (user, date, s) => localStorage.setItem(`sessions_${user}_${date}`, JSON.stringify(s)),
  getStatsRange: (user) => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString("uz-UZ", { day:"2-digit", month:"2-digit", year:"numeric" }).replace(/\./g,"-");
      const key = `tasks_${user}_${dateStr}`;
      const tasks = JSON.parse(localStorage.getItem(key) || "[]");
      if (tasks.length > 0) days.push({ date: formatDate(d), tasks });
    }
    return days;
  }
};

function formatDate(d = new Date()) {
  return d.toLocaleDateString("uz-UZ", { day: "numeric", month: "long", year: "numeric" });
}

function getDateKey(d = new Date()) {
  return `${String(d.getDate()).padStart(2,"0")}-${String(d.getMonth()+1).padStart(2,"0")}-${d.getFullYear()}`;
}

function formatDateDisplay(d = new Date()) {
  return `${String(d.getDate()).padStart(2,"0")}.${String(d.getMonth()+1).padStart(2,"0")}.${d.getFullYear()}`;
}

// ===== TOAST =====
function Toast({ msg, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2500); return () => clearTimeout(t); }, [onDone]);
  return <div className="toast">✓ {msg}</div>;
}

// ===== EYE ICON =====
function EyeIcon({ open }) {
  return open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );
}

// ===== AUTH PAGE =====
function AuthPage({ onLogin }) {
  const [tab, setTab] = useState("login"); // login | register | forgot
  const [username, setUsername] = useState("Улугбек");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [regName, setRegName] = useState("");
  const [regPass, setRegPass] = useState("");
  const [regPass2, setRegPass2] = useState("");
  const [forgotName, setForgotName] = useState("");
  const [newPass, setNewPass] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!username.trim() || !password) { setError("Iltimos, barcha maydonlarni to'ldiring!"); return; }
    const users = DB.getUsers();
    const defaultUsers = [{ username: "Улугбек", password: "2026" }, ...users];
    const found = defaultUsers.find(u => u.username === username.trim() && u.password === password);
    if (!found) { setError("Foydalanuvchi nomi yoki parol noto'g'ri!"); return; }
    const sessionData = { username: found.username, loginTime: Date.now() };
    DB.setSession(sessionData);
    onLogin(sessionData);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!regName.trim() || !regPass || !regPass2) { setError("Barcha maydonlar to'ldirilishi shart!"); return; }
    if (regPass !== regPass2) { setError("Parollar mos kelmadi!"); return; }
    if (regPass.length < 4) { setError("Parol kamida 4 ta belgidan iborat bo'lishi kerak!"); return; }
    const users = DB.getUsers();
    const exists = users.find(u => u.username === regName.trim()) || regName.trim() === "Улугбек";
    if (exists) { setError("Bu foydalanuvchi nomi band!"); return; }
    users.push({ username: regName.trim(), password: regPass });
    DB.saveUsers(users);
    setSuccess("Muvaffaqiyatli ro'yxatdan o'tdingiz! Endi kirish mumkin.");
    setTab("login");
    setUsername(regName.trim());
    setRegName(""); setRegPass(""); setRegPass2("");
  };

  const handleForgot = (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!forgotName.trim() || !newPass) { setError("Barcha maydonlarni to'ldiring!"); return; }
    if (forgotName.trim() === "Улугбек") {
      setError("Bu foydalanuvchi paroli o'zgartirib bo'lmaydi!"); return;
    }
    const users = DB.getUsers();
    const idx = users.findIndex(u => u.username === forgotName.trim());
    if (idx === -1) { setError("Bunday foydalanuvchi topilmadi!"); return; }
    users[idx].password = newPass;
    DB.saveUsers(users);
    setSuccess("Parol muvaffaqiyatli o'zgartirildi!");
    setTab("login");
  };

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">📅</div>
          <h1>Kundalik</h1>
          <p>Rejalashtiruvchi</p>
        </div>

        {tab !== "forgot" && (
          <div className="auth-tabs">
            <div className={`auth-tab ${tab==="login"?"active":""}`} onClick={() => { setTab("login"); setError(""); setSuccess(""); }}>Kirish</div>
            <div className={`auth-tab ${tab==="register"?"active":""}`} onClick={() => { setTab("register"); setError(""); setSuccess(""); }}>Ro'yxatdan o'tish</div>
          </div>
        )}

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}

        {tab === "login" && (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Foydalanuvchi nomi</label>
              <input className="form-input" value={username} onChange={e=>setUsername(e.target.value)} placeholder="Foydalanuvchi nomi" autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Parol</label>
              <div className="password-wrap">
                <input className="form-input" type={showPass?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••" />
                <button type="button" className="eye-btn" onClick={() => setShowPass(p=>!p)}>
                  <EyeIcon open={showPass} />
                </button>
              </div>
            </div>
            <button type="submit" className="btn-primary">Kirish</button>
            <span className="auth-link" onClick={() => { setTab("forgot"); setError(""); setSuccess(""); }}>Parolni unutdingizmi?</span>
          </form>
        )}

        {tab === "register" && (
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label className="form-label">Foydalanuvchi nomi *</label>
              <input className="form-input" value={regName} onChange={e=>setRegName(e.target.value)} placeholder="Ismingizni kiriting" autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Parol *</label>
              <div className="password-wrap">
                <input className="form-input" type={showPass?"text":"password"} value={regPass} onChange={e=>setRegPass(e.target.value)} placeholder="Parol" />
                <button type="button" className="eye-btn" onClick={() => setShowPass(p=>!p)}>
                  <EyeIcon open={showPass} />
                </button>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Parolni tasdiqlang *</label>
              <input className="form-input" type="password" value={regPass2} onChange={e=>setRegPass2(e.target.value)} placeholder="Parolni qaytaring" />
            </div>
            <button type="submit" className="btn-primary">Ro'yxatdan o'tish</button>
          </form>
        )}

        {tab === "forgot" && (
          <form onSubmit={handleForgot}>
            <div className="auth-title">Parolni tiklash</div>
            <div className="form-group">
              <label className="form-label">Foydalanuvchi nomi</label>
              <input className="form-input" value={forgotName} onChange={e=>setForgotName(e.target.value)} placeholder="Foydalanuvchi nomingiz" autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Yangi parol</label>
              <input className="form-input" type="password" value={newPass} onChange={e=>setNewPass(e.target.value)} placeholder="Yangi parol" />
            </div>
            <button type="submit" className="btn-primary">Parolni o'zgartirish</button>
            <span className="auth-link" onClick={() => { setTab("login"); setError(""); setSuccess(""); }}>← Kirish sahifasiga qaytish</span>
          </form>
        )}
      </div>
    </div>
  );
}

// ===== SIDEBAR =====
function Sidebar({ user, activePage, onNav, onLogout }) {
  const navItems = [
    { id: "vazifalar", icon: "✅", label: "Vazifalar" },
    { id: "timer",     icon: "⏱",  label: "Timer" },
    { id: "kundalik",  icon: "📓", label: "Kundalik" },
    { id: "statistika",icon: "📊", label: "Statistika" },
  ];
  return (
    <aside className="sidebar">
      <div className="sidebar-user">
        <div className="user-avatar">{user.username[0].toUpperCase()}</div>
        <div className="user-info">
          <h3>{user.username}</h3>
          <p>{formatDate()}</p>
        </div>
      </div>
      <nav className="sidebar-nav">
        {navItems.map(n => (
          <div key={n.id} className={`nav-item ${activePage===n.id?"active":""}`} onClick={() => onNav(n.id)}>
            <span className="nav-icon">{n.icon}</span>
            <span>{n.label}</span>
          </div>
        ))}
      </nav>
      <div className="sidebar-logout">
        <button className="logout-btn" onClick={onLogout}>
          <span>🚪</span> Chiqish
        </button>
      </div>
    </aside>
  );
}

// ===== NUMBER INPUT =====
function NumberInput({ value, onChange, min=1, max=99 }) {
  return (
    <div className="number-input-wrap">
      <button className="num-btn" onClick={() => onChange(Math.max(min, value-1))}>−</button>
      <span className="num-display">{value}</span>
      <button className="num-btn" onClick={() => onChange(Math.min(max, value+1))}>+</button>
    </div>
  );
}

// ===== TASK MODAL =====
function TaskModal({ onClose, onSave, task }) {
  const [title, setTitle] = useState(task?.title || "");
  const [desc, setDesc] = useState(task?.desc || "");
  const [priority, setPriority] = useState(task?.priority || "orta");
  const [count, setCount] = useState(task?.count || 1);

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({ title: title.trim(), desc, priority, count, completed: task?.completed || false, id: task?.id || Date.now() });
  };

  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{task ? "Vazifani tahrirlash" : "Yangi Vazifa"}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div>
            <label className="modal-label">Sarlavha *</label>
            <input className="form-input" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Vazifa nomi..." autoFocus />
          </div>
          <div>
            <label className="modal-label">Tavsif</label>
            <textarea className="modal-textarea" value={desc} onChange={e=>setDesc(e.target.value)} placeholder="Qo'shimcha ma'lumot..." />
          </div>
          <div>
            <label className="modal-label">Soni</label>
            <NumberInput value={count} onChange={setCount} />
          </div>
          <div>
            <label className="modal-label">Muhimlik</label>
            <div className="priority-options">
              {[["past","🟢","Past"],["orta","🟡","O'rta"],["yuqori","🔴","Yuqori"]].map(([v,dot,lbl]) => (
                <label key={v} className="priority-option">
                  <input type="radio" name="priority" value={v} checked={priority===v} onChange={()=>setPriority(v)} />
                  <span><span>{dot}</span>{lbl}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Bekor</button>
          <button className="btn-save" onClick={handleSave}>Saqlash</button>
        </div>
      </div>
    </div>
  );
}

// ===== VAZIFALAR PAGE =====
function VazifalarPage({ user }) {
  const today = new Date();
  const dateKey = getDateKey(today);
  const [tasks, setTasks] = useState(() => DB.getTasks(user.username, dateKey));
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [toast, setToast] = useState("");

  const save = (t) => {
    DB.saveTasks(user.username, dateKey, t);
    setTasks(t);
  };

  const handleSaveTask = (task) => {
    let updated;
    if (editTask) {
      updated = tasks.map(t => t.id === task.id ? task : t);
    } else {
      updated = [...tasks, task];
    }
    save(updated);
    setShowModal(false);
    setEditTask(null);
    setToast(editTask ? "Vazifa yangilandi!" : "Yangi vazifa qo'shildi!");
  };

  const toggleTask = (id) => {
    const updated = tasks.map(t => t.id===id ? {...t, completed: !t.completed} : t);
    save(updated);
  };

  const deleteTask = (id) => {
    save(tasks.filter(t => t.id !== id));
    setToast("Vazifa o'chirildi");
  };

  const editTaskFn = (task) => { setEditTask(task); setShowModal(true); };

  const done = tasks.filter(t => t.completed).length;
  const total = tasks.length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="main-content">
      <div className="page-header">
        <div className="page-header-left">
          <h2>Bugungi Vazifalar</h2>
          <p>{formatDate()}</p>
        </div>
        <div className="page-header-right">
          <div className="date-badge">{formatDateDisplay()}</div>
          <button className="btn-add" onClick={() => { setEditTask(null); setShowModal(true); }}>+ Vazifa</button>
        </div>
      </div>
      <div className="page-body">
        <div className="stats-row">
          <div className="stat-card"><div className="stat-value green">{done}</div><div className="stat-label">Bajarildi</div></div>
          <div className="stat-card"><div className="stat-value red">{total - done}</div><div className="stat-label">Qoldi</div></div>
          <div className="stat-card"><div className="stat-value blue">{total}</div><div className="stat-label">Jami</div></div>
          <div className="stat-card"><div className="stat-value purple">{progress}%</div><div className="stat-label">Progress</div></div>
        </div>
        <div className="progress-bar-wrap">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="task-list">
          {tasks.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>
              <p>Hali vazifa yo'q. Yangi vazifa qo'shing!</p>
            </div>
          )}
          {tasks.map(task => (
            <div key={task.id} className={`task-item ${task.completed?"completed":""}`}>
              <div className={`task-check ${task.completed?"checked":""}`} onClick={() => toggleTask(task.id)}>
                {task.completed && <span className="task-check-icon">✓</span>}
              </div>
              <div className="task-body">
                <div className="task-title">{task.title}</div>
                {task.desc && <div className="task-desc">{task.desc}</div>}
                <div className="task-meta">
                  <span className={`priority-badge ${task.priority}`}>
                    <span className={`task-dot ${task.priority}`} />
                    {task.priority === "yuqori" ? "Yuqori" : task.priority === "orta" ? "O'rta" : "Past"}
                  </span>
                  {task.count > 1 && <span style={{fontSize:12,color:"var(--text-muted)"}}>×{task.count}</span>}
                </div>
              </div>
              <div className="task-actions">
                <button className="task-action-btn" onClick={() => editTaskFn(task)} title="Tahrirlash">✏️</button>
                <button className="task-action-btn delete" onClick={() => deleteTask(task.id)} title="O'chirish">🗑</button>
              </div>
            </div>
          ))}
        </div>
      </div>
      {showModal && (
        <TaskModal
          task={editTask}
          onClose={() => { setShowModal(false); setEditTask(null); }}
          onSave={handleSaveTask}
        />
      )}
      {toast && <Toast msg={toast} onDone={() => setToast("")} />}
    </div>
  );
}

// ===== TIMER PAGE =====
const MODES = {
  pomodoro: { label: "🍅 Pomodoro (25 min)", min: 25, icon: "🍅", name: "POMODORO" },
  short:    { label: "☕ Qisqa dam (5 min)",  min: 5,  icon: "☕", name: "QISQA DAM" },
  long:     { label: "🌿 Uzun dam (15 min)",  min: 15, icon: "🌿", name: "UZUN DAM"  },
  custom:   { label: "⚙ Maxsus",              min: 0,  icon: "⚙",  name: "MAXSUS"   },
};

function TimerPage({ user }) {
  const today = getDateKey();
  const [mode, setMode] = useState("pomodoro");
  const [customMin, setCustomMin] = useState(10);
  const [showCustom, setShowCustom] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [totalTime, setTotalTime] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(() => DB.getSessions(user.username, today));
  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);

  const getMinutes = () => mode === "custom" ? customMin : MODES[mode].min;

  const resetTimer = useCallback(() => {
    clearInterval(intervalRef.current);
    setRunning(false);
    const secs = getMinutes() * 60;
    setTimeLeft(secs);
    setTotalTime(secs);
  }, [mode, customMin]);

  useEffect(() => { resetTimer(); }, [mode, customMin]);

  useEffect(() => {
    if (running) {
      startTimeRef.current = Date.now();
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            const dur = getMinutes();
            const newSession = {
              type: MODES[mode]?.name || "MAXSUS",
              duration: dur,
              time: new Date().toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" })
            };
            const updated = [...sessions, newSession];
            setSessions(updated);
            DB.saveSessions(user.username, today, updated);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const ss = String(timeLeft % 60).padStart(2, "0");
  const circumference = 2 * Math.PI * 90;
  const offset = circumference * (1 - timeLeft / Math.max(totalTime, 1));

  const totalFocus = sessions.filter(s => s.type === "POMODORO" || s.type === "MAXSUS").reduce((a, s) => a + s.duration, 0);

  return (
    <div className="main-content">
      <div className="page-header">
        <div className="page-header-left">
          <h2>Vaqt Boshqaruvchisi</h2>
          <p>Pomodoro & Oddiy Timer</p>
        </div>
      </div>
      <div className="page-body">
        <div className="timer-tabs">
          {Object.entries(MODES).map(([key, val]) => (
            <button key={key} className={`timer-tab ${mode===key?"active":""}`}
              onClick={() => { if(key==="custom"){setShowCustom(true);} else {setMode(key);} }}>
              {val.label}
            </button>
          ))}
        </div>

        <div className="timer-center">
          <div className="timer-circle-wrap">
            <svg className="timer-circle-bg" viewBox="0 0 200 200">
              <defs>
                <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7c5cfc" />
                  <stop offset="100%" stopColor="#e879f9" />
                </linearGradient>
              </defs>
              <circle className="timer-circle-track" cx="100" cy="100" r="90" />
              <circle className="timer-circle-progress" cx="100" cy="100" r="90"
                strokeDasharray={circumference} strokeDashoffset={circumference - offset} />
            </svg>
            <div className="timer-info">
              <div className="timer-label">{MODES[mode]?.name || "MAXSUS"}</div>
              <div className="timer-time">{mm}:{ss}</div>
              <div className="timer-status">{running ? "Ishlayapti..." : timeLeft === 0 ? "Tugadi! 🎉" : "Tayyor"}</div>
            </div>
          </div>

          <div className="timer-controls">
            <button className={`btn-timer-start ${running?"pause":""}`} onClick={() => setRunning(r=>!r)}>
              {running ? "⏸ Pauza" : "▶ Boshlash"}
            </button>
            <button className="btn-timer-reset" onClick={resetTimer}>↺ Qayta</button>
          </div>

          <div className="timer-sessions" style={{width:"100%",maxWidth:600}}>
            <div className="sessions-title">Bugungi sessiyalar</div>
            {sessions.length === 0 ? (
              <div className="sessions-empty">Hali sessiya yo'q</div>
            ) : (
              sessions.map((s, i) => (
                <div key={i} className="session-item">
                  <span className="session-type">{s.type}</span>
                  <span className="session-dur">{s.duration} daqiqa</span>
                  <span className="session-time">{s.time}</span>
                </div>
              ))
            )}
            <div className="sessions-total">
              Jami foydali vaqt: <span>{totalFocus} daqiqa</span>
            </div>
          </div>
        </div>
      </div>

      {showCustom && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setShowCustom(false)}>
          <div className="modal" style={{maxWidth:360}}>
            <div className="modal-header">
              <h2 className="modal-title">Maxsus vaqt</h2>
              <button className="modal-close" onClick={()=>setShowCustom(false)}>✕</button>
            </div>
            <div className="modal-body">
              <label className="modal-label">Daqiqalar</label>
              <NumberInput value={customMin} onChange={setCustomMin} min={1} max={180} />
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={()=>setShowCustom(false)}>Bekor</button>
              <button className="btn-save" onClick={()=>{ setMode("custom"); setShowCustom(false); }}>Qo'llash</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ===== KUNDALIK PAGE =====
const MOODS = ["😄","😊","😐","😴","😔"];

function KundalikPage({ user }) {
  const today = getDateKey();
  const [entries, setEntries] = useState(() => DB.getJournal(user.username));
  const [text, setText] = useState("");
  const [mood, setMood] = useState(2);
  const [toast, setToast] = useState("");
  const todayEntry = entries.find(e => e.date === today);

  useEffect(() => {
    if (todayEntry) { setText(todayEntry.text); setMood(todayEntry.mood); }
  }, []);

  const handleSave = () => {
    if (!text.trim()) return;
    const entry = { date: today, dateDisplay: formatDate(), text: text.trim(), mood };
    const updated = entries.filter(e => e.date !== today);
    updated.unshift(entry);
    setEntries(updated);
    DB.saveJournal(user.username, updated);
    setToast("Kundalik saqlandi!");
  };

  const oldEntries = entries.filter(e => e.date !== today);

  return (
    <div className="main-content">
      <div className="page-header">
        <div className="page-header-left">
          <h2>Kundalik Daftar</h2>
          <p>Fikrlaringizni yozing</p>
        </div>
        <div className="page-header-right">
          <div className="date-badge">{formatDateDisplay()}</div>
          <button className="btn-add" onClick={handleSave}>💾 Saqlash</button>
        </div>
      </div>
      <div className="page-body journal-page">
        <div className="mood-row">
          <span className="mood-label">Kayfiyat:</span>
          <div className="mood-options">
            {MOODS.map((m,i) => (
              <button key={i} className={`mood-btn ${mood===i?"selected":""}`} onClick={() => setMood(i)}>{m}</button>
            ))}
          </div>
        </div>
        <textarea
          className="journal-textarea"
          value={text}
          onChange={e=>setText(e.target.value)}
          placeholder="Bugun nima yuz berdi? Fikrlaringizni erkin yozing..."
        />
        <div className="journal-char-count">{text.length} belgi</div>

        {oldEntries.length > 0 && (
          <>
            <div className="journal-old-title">Oldingi yozuvlar</div>
            <div className="journal-entries">
              {oldEntries.map((e,i) => (
                <div key={i} className="journal-entry">
                  <div>
                    <div className="journal-entry-date">{e.dateDisplay}</div>
                    <div className="journal-entry-text">{e.text}</div>
                  </div>
                  <span className="journal-entry-mood">{MOODS[e.mood]}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      {toast && <Toast msg={toast} onDone={() => setToast("")} />}
    </div>
  );
}

// ===== STATISTIKA PAGE =====
function StatistikaPage({ user }) {
  const statsData = DB.getStatsRange(user.username);

  return (
    <div className="main-content">
      <div className="page-header">
        <div className="page-header-left">
          <h2>Statistika</h2>
          <p>So'nggi 7 kunlik ko'rsatkichlar</p>
        </div>
      </div>
      <div className="page-body stats-section">
        {statsData.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">📊</div>
            <p>Statistika uchun avval vazifalar qo'shing!</p>
          </div>
        )}
        <div className="stats-grid">
          {statsData.map((day, i) => {
            const total = day.tasks.length;
            const done = day.tasks.filter(t => t.completed).length;
            const pct = total > 0 ? Math.round((done/total)*100) : 0;
            return (
              <div key={i} className="stats-day-card">
                <div className="stats-day-header">
                  <span className="stats-day-date">{day.date}</span>
                  <span className="stats-day-percent">{pct}%</span>
                </div>
                <div className="stats-bar-row">
                  <div className="stats-bar-item">
                    <span className="stats-bar-label">Bajarildi</span>
                    <div className="stats-bar-track">
                      <div className="stats-bar-fill green" style={{width: total > 0 ? `${(done/total)*100}%` : "0%"}} />
                    </div>
                  </div>
                  <div className="stats-bar-item">
                    <span className="stats-bar-label">Jami</span>
                    <div className="stats-bar-track">
                      <div className="stats-bar-fill blue" style={{width:"100%"}} />
                    </div>
                  </div>
                </div>
                <div className="stats-day-info">
                  <span><span className="done">{done}</span> / {total} vazifa</span>
                  <span className="done">{pct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ===== MAIN APP =====
export default function App() {
  const [user, setUser] = useState(() => DB.getSession());
  const [page, setPage] = useState("vazifalar");

  const handleLogin = (u) => setUser(u);
  const handleLogout = () => { DB.clearSession(); setUser(null); setPage("vazifalar"); };

  if (!user) return <AuthPage onLogin={handleLogin} />;

  const pages = {
    vazifalar:  <VazifalarPage user={user} />,
    timer:      <TimerPage user={user} />,
    kundalik:   <KundalikPage user={user} />,
    statistika: <StatistikaPage user={user} />,
  };

  return (
    <div className="app-layout">
      <Sidebar user={user} activePage={page} onNav={setPage} onLogout={handleLogout} />
      {pages[page]}
    </div>
  );
}