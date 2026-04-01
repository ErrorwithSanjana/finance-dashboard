import { useState, useMemo, useEffect } from "react";

// ─── Mock Data ────────────────────────────────────────────────────────────────
const INITIAL_TRANSACTIONS = [
  { id: 1,  date: "2024-01-05", desc: "Salary",            category: "Income",        amount:  85000, type: "income"  },
  { id: 2,  date: "2024-01-08", desc: "Grocery Store",     category: "Food",          amount:  -3200, type: "expense" },
  { id: 3,  date: "2024-01-10", desc: "Netflix",           category: "Entertainment", amount:   -649, type: "expense" },
  { id: 4,  date: "2024-01-14", desc: "Electricity Bill",  category: "Utilities",     amount:  -2100, type: "expense" },
  { id: 5,  date: "2024-01-18", desc: "Freelance Project", category: "Income",        amount:  15000, type: "income"  },
  { id: 6,  date: "2024-01-20", desc: "Restaurant",        category: "Food",          amount:  -1800, type: "expense" },
  { id: 7,  date: "2024-01-22", desc: "Gym Membership",    category: "Health",        amount:   -999, type: "expense" },
  { id: 8,  date: "2024-01-25", desc: "Rent",              category: "Housing",       amount: -22000, type: "expense" },
  { id: 9,  date: "2024-01-28", desc: "Amazon Shopping",   category: "Shopping",      amount:  -4500, type: "expense" },
  { id: 10, date: "2024-02-05", desc: "Salary",            category: "Income",        amount:  85000, type: "income"  },
  { id: 11, date: "2024-02-07", desc: "Grocery Store",     category: "Food",          amount:  -2900, type: "expense" },
  { id: 12, date: "2024-02-10", desc: "Spotify",           category: "Entertainment", amount:   -199, type: "expense" },
  { id: 13, date: "2024-02-12", desc: "Doctor Visit",      category: "Health",        amount:  -1500, type: "expense" },
  { id: 14, date: "2024-02-15", desc: "Bonus",             category: "Income",        amount:  20000, type: "income"  },
  { id: 15, date: "2024-02-18", desc: "Internet Bill",     category: "Utilities",     amount:   -899, type: "expense" },
  { id: 16, date: "2024-02-20", desc: "Restaurant",        category: "Food",          amount:  -2400, type: "expense" },
  { id: 17, date: "2024-02-25", desc: "Rent",              category: "Housing",       amount: -22000, type: "expense" },
  { id: 18, date: "2024-02-27", desc: "Clothing Store",    category: "Shopping",      amount:  -3200, type: "expense" },
  { id: 19, date: "2024-03-05", desc: "Salary",            category: "Income",        amount:  85000, type: "income"  },
  { id: 20, date: "2024-03-08", desc: "Grocery Store",     category: "Food",          amount:  -3500, type: "expense" },
  { id: 21, date: "2024-03-10", desc: "Netflix",           category: "Entertainment", amount:   -649, type: "expense" },
  { id: 22, date: "2024-03-12", desc: "Gym Membership",    category: "Health",        amount:   -999, type: "expense" },
  { id: 23, date: "2024-03-15", desc: "Freelance Project", category: "Income",        amount:  25000, type: "income"  },
  { id: 24, date: "2024-03-18", desc: "Water Bill",        category: "Utilities",     amount:   -450, type: "expense" },
  { id: 25, date: "2024-03-22", desc: "Restaurant",        category: "Food",          amount:  -1600, type: "expense" },
  { id: 26, date: "2024-03-25", desc: "Rent",              category: "Housing",       amount: -22000, type: "expense" },
  { id: 27, date: "2024-03-28", desc: "Electronics",       category: "Shopping",      amount:  -8900, type: "expense" },
  { id: 28, date: "2024-03-30", desc: "Investment Return", category: "Income",        amount:   5500, type: "income"  },
];

const CATEGORY_COLORS = {
  Income:        "#2563eb",
  Food:          "#f59e0b",
  Housing:       "#8b5cf6",
  Shopping:      "#ec4899",
  Entertainment: "#06b6d4",
  Utilities:     "#64748b",
  Health:        "#10b981",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Math.abs(n));

const fmtShort = (n) => {
  const abs = Math.abs(n);
  if (abs >= 100000) return (n < 0 ? "-" : "") + "₹" + (abs / 100000).toFixed(1) + "L";
  if (abs >= 1000)   return (n < 0 ? "-" : "") + "₹" + (abs / 1000).toFixed(1) + "K";
  return fmt(n);
};

// ─── SVG Bar Chart ────────────────────────────────────────────────────────────
function BarChart({ data }) {
  const maxVal = Math.max(...data.map(d => Math.max(d.income, d.expenses)));
  const H = 200, W = 560, PAD = { top: 16, bottom: 36, left: 52, right: 16 };
  const chartH = H - PAD.top - PAD.bottom;
  const chartW = W - PAD.left - PAD.right;
  const barW = (chartW / data.length) * 0.35;
  const gap  = (chartW / data.length) * 0.075;

  const y = (val) => PAD.top + chartH - (val / maxVal) * chartH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map(t => Math.round(t * maxVal));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", overflow: "visible" }}>
      {ticks.map(t => (
        <g key={t}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)}
            stroke="currentColor" strokeOpacity={0.08} strokeWidth={1} />
          <text x={PAD.left - 6} y={y(t) + 4} textAnchor="end"
            fontSize={10} fill="currentColor" opacity={0.45}>{fmtShort(t)}</text>
        </g>
      ))}
      {data.map((d, i) => {
        const slotW = chartW / data.length;
        const x0 = PAD.left + i * slotW + slotW * 0.1;
        return (
          <g key={d.month}>
            <rect x={x0} y={y(d.income)} width={barW} height={chartH - (y(d.income) - PAD.top)}
              fill="#2563eb" rx={3} />
            <rect x={x0 + barW + gap} y={y(d.expenses)} width={barW}
              height={chartH - (y(d.expenses) - PAD.top)} fill="#f43f5e" rx={3} />
            <text x={x0 + barW + gap / 2} y={H - 6} textAnchor="middle"
              fontSize={11} fill="currentColor" opacity={0.5}>{d.month}</text>
          </g>
        );
      })}
    </svg>
  );
}

// ─── Donut Chart ──────────────────────────────────────────────────────────────
function DonutChart({ segments, size = 140 }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  if (total === 0) return <div style={{ textAlign: "center", opacity: 0.4, padding: 32 }}>No data</div>;
  const cx = size / 2, cy = size / 2, r = size * 0.38, ir = size * 0.24;
  let cumAngle = -Math.PI / 2;
  const slices = segments.map(seg => {
    const angle = (seg.value / total) * 2 * Math.PI;
    const startA = cumAngle;
    cumAngle += angle;
    const x1 = cx + r * Math.cos(startA), y1 = cy + r * Math.sin(startA);
    const x2 = cx + r * Math.cos(cumAngle), y2 = cy + r * Math.sin(cumAngle);
    const ix1 = cx + ir * Math.cos(startA), iy1 = cy + ir * Math.sin(startA);
    const ix2 = cx + ir * Math.cos(cumAngle), iy2 = cy + ir * Math.sin(cumAngle);
    const large = angle > Math.PI ? 1 : 0;
    const d = `M${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2} L${ix2} ${iy2} A${ir} ${ir} 0 ${large} 0 ${ix1} ${iy1} Z`;
    return { ...seg, d };
  });
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
      {slices.map(s => <path key={s.label} d={s.d} fill={s.color} />)}
    </svg>
  );
}

// ─── Trend Sparkline ──────────────────────────────────────────────────────────
function Sparkline({ data, color = "#2563eb" }) {
  if (!data.length) return null;
  const H = 48, W = 120;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * W;
    const y = H - ((v - min) / range) * (H - 8) - 4;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ display: "block" }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────
function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
    }} onClick={onClose}>
      <div style={{
        background: "#fff", borderRadius: 16, padding: "28px 32px",
        minWidth: 360, maxWidth: 480, width: "90%", boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{title}</h3>
          <button onClick={onClose} style={{
            border: "none", background: "none", cursor: "pointer",
            fontSize: 20, color: "#6b7280", lineHeight: 1,
          }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Transaction Form ─────────────────────────────────────────────────────────
function TransactionForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || {
    date: new Date().toISOString().split("T")[0],
    desc: "", category: "Food", amount: "", type: "expense",
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    if (!form.desc || !form.amount) return;
    const amt = parseFloat(form.amount);
    onSave({ ...form, amount: form.type === "expense" ? -Math.abs(amt) : Math.abs(amt) });
  };

  const inputStyle = {
    width: "100%", padding: "8px 12px", border: "1px solid #e5e7eb",
    borderRadius: 8, fontSize: 14, boxSizing: "border-box", outline: "none",
  };
  const labelStyle = { fontSize: 12, fontWeight: 500, color: "#6b7280", marginBottom: 4, display: "block" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <label style={labelStyle}>Description</label>
        <input style={inputStyle} value={form.desc}
          onChange={e => set("desc", e.target.value)} placeholder="e.g. Coffee shop" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div>
          <label style={labelStyle}>Amount (₹)</label>
          <input style={inputStyle} type="number" value={form.amount}
            onChange={e => set("amount", e.target.value)} placeholder="0" />
        </div>
        <div>
          <label style={labelStyle}>Type</label>
          <select style={inputStyle} value={form.type} onChange={e => set("type", e.target.value)}>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div>
          <label style={labelStyle}>Category</label>
          <select style={inputStyle} value={form.category} onChange={e => set("category", e.target.value)}>
            {Object.keys(CATEGORY_COLORS).map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Date</label>
          <input style={inputStyle} type="date" value={form.date} onChange={e => set("date", e.target.value)} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
        <button onClick={onClose} style={{
          flex: 1, padding: "10px", border: "1px solid #e5e7eb",
          borderRadius: 8, background: "none", cursor: "pointer", fontSize: 14,
        }}>Cancel</button>
        <button onClick={handleSubmit} style={{
          flex: 1, padding: "10px", border: "none", borderRadius: 8,
          background: "#2563eb", color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 500,
        }}>Save</button>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("fd_transactions");
      return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    } catch { return INITIAL_TRANSACTIONS; }
  });
  const [role, setRole]           = useState("admin");
  const [tab, setTab]             = useState("overview");
  const [search, setSearch]       = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterCat, setFilterCat]   = useState("all");
  const [sortKey, setSortKey]       = useState("date");
  const [sortDir, setSortDir]       = useState("desc");
  const [showModal, setShowModal]   = useState(false);
  const [editTx, setEditTx]         = useState(null);
  const [darkMode, setDarkMode]     = useState(false);

  useEffect(() => {
    try { localStorage.setItem("fd_transactions", JSON.stringify(transactions)); } catch {}
  }, [transactions]);

  const isAdmin = role === "admin";

  // ── Derived stats ──
  const totalIncome   = useMemo(() => transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0), [transactions]);
  const totalExpenses = useMemo(() => transactions.filter(t => t.type === "expense").reduce((s, t) => s + Math.abs(t.amount), 0), [transactions]);
  const balance       = totalIncome - totalExpenses;
  const savingsRate   = totalIncome > 0 ? ((balance / totalIncome) * 100).toFixed(1) : "0.0";

  // ── Monthly data for bar chart ──
  const monthlyData = useMemo(() => {
    const map = {};
    transactions.forEach(t => {
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (!map[key]) map[key] = { month: MONTHS[d.getMonth()], income: 0, expenses: 0, balance: 0 };
      if (t.type === "income") map[key].income += t.amount;
      else map[key].expenses += Math.abs(t.amount);
    });
    return Object.values(map).map(m => ({ ...m, balance: m.income - m.expenses }));
  }, [transactions]);

  // ── Category spending for donut ──
  const categoryData = useMemo(() => {
    const map = {};
    transactions.filter(t => t.type === "expense").forEach(t => {
      map[t.category] = (map[t.category] || 0) + Math.abs(t.amount);
    });
    return Object.entries(map)
      .map(([label, value]) => ({ label, value, color: CATEGORY_COLORS[label] || "#94a3b8" }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const topCategory = categoryData[0] || { label: "—", value: 0 };

  // ── Balance sparkline by month ──
  const sparkData = monthlyData.map(m => m.balance);

  // ── Filtered transactions ──
  const filtered = useMemo(() => {
    let list = [...transactions];
    if (filterType !== "all") list = list.filter(t => t.type === filterType);
    if (filterCat  !== "all") list = list.filter(t => t.category === filterCat);
    if (search) list = list.filter(t =>
      t.desc.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase())
    );
    list.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortKey === "date")   return dir * (new Date(a.date) - new Date(b.date));
      if (sortKey === "amount") return dir * (a.amount - b.amount);
      if (sortKey === "desc")   return dir * a.desc.localeCompare(b.desc);
      return 0;
    });
    return list;
  }, [transactions, filterType, filterCat, search, sortKey, sortDir]);

  // ── Monthly comparison insight ──
  const monthComparison = useMemo(() => {
    if (monthlyData.length < 2) return null;
    const cur  = monthlyData[monthlyData.length - 1];
    const prev = monthlyData[monthlyData.length - 2];
    const diff = cur.expenses - prev.expenses;
    return { cur, prev, diff, up: diff > 0 };
  }, [monthlyData]);

  // ── CRUD ──
  const addTransaction = (tx) => {
    const newTx = { ...tx, id: Date.now() };
    setTransactions(prev => [newTx, ...prev]);
    setShowModal(false);
  };

  const updateTransaction = (tx) => {
    setTransactions(prev => prev.map(t => t.id === tx.id ? tx : t));
    setEditTx(null);
  };

  const deleteTransaction = (id) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  // ── Sort toggle ──
  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("desc"); }
  };

  // ── Styles ──
  const bg     = darkMode ? "#0f172a" : "#f8fafc";
  const card   = darkMode ? "#1e293b" : "#ffffff";
  const border = darkMode ? "#334155" : "#e5e7eb";
  const text   = darkMode ? "#f1f5f9" : "#0f172a";
  const muted  = darkMode ? "#94a3b8" : "#6b7280";

  const cardStyle = {
    background: card, borderRadius: 14, border: `1px solid ${border}`,
    padding: "20px 24px",
  };

  const statCard = (label, value, sub, spark, accent) => (
    <div style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: 8 }}>
      <span style={{ fontSize: 12, fontWeight: 500, color: muted, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</span>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <span style={{ fontSize: 22, fontWeight: 700, color: accent || text }}>{value}</span>
        {spark && <Sparkline data={spark} color={accent || "#2563eb"} />}
      </div>
      {sub && <span style={{ fontSize: 12, color: muted }}>{sub}</span>}
    </div>
  );

  const pillTab = (id, label) => (
    <button key={id} onClick={() => setTab(id)} style={{
      padding: "8px 20px", borderRadius: 8, border: "none", cursor: "pointer",
      fontSize: 14, fontWeight: tab === id ? 600 : 400,
      background: tab === id ? (darkMode ? "#2563eb" : "#eff6ff") : "none",
      color: tab === id ? (darkMode ? "#fff" : "#2563eb") : muted,
      transition: "all .15s",
    }}>{label}</button>
  );

  return (
    <div style={{ minHeight: "100vh", background: bg, color: text, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      {/* ── Navbar ── */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 50,
        background: darkMode ? "rgba(15,23,42,0.95)" : "rgba(255,255,255,0.95)",
        borderBottom: `1px solid ${border}`, backdropFilter: "blur(8px)",
        padding: "0 24px", display: "flex", alignItems: "center",
        justifyContent: "space-between", height: 56,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8, background: "#2563eb",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <span style={{ color: "#fff", fontSize: 14, fontWeight: 700 }}>F</span>
          </div>
          <span style={{ fontWeight: 700, fontSize: 16, color: text }}>FinanceTrack</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <select value={role} onChange={e => setRole(e.target.value)} style={{
            padding: "5px 10px", borderRadius: 8, border: `1px solid ${border}`,
            background: card, color: text, fontSize: 13, cursor: "pointer",
          }}>
            <option value="admin">Admin</option>
            <option value="viewer">Viewer</option>
          </select>
          <span style={{
            fontSize: 12, padding: "3px 10px", borderRadius: 999,
            background: isAdmin ? "#dbeafe" : "#f0fdf4",
            color: isAdmin ? "#1d4ed8" : "#16a34a", fontWeight: 500,
          }}>{isAdmin ? "Admin" : "Viewer"}</span>
          <button onClick={() => setDarkMode(d => !d)} style={{
            border: `1px solid ${border}`, borderRadius: 8, padding: "5px 10px",
            background: "none", cursor: "pointer", fontSize: 13, color: text,
          }}>{darkMode ? "☀ Light" : "☾ Dark"}</button>
        </div>
      </nav>

      {/* ── Tab bar ── */}
      <div style={{
        borderBottom: `1px solid ${border}`, padding: "0 24px",
        background: darkMode ? "#0f172a" : "#fff",
        display: "flex", gap: 4,
      }}>
        {["overview", "transactions", "insights"].map(t =>
          pillTab(t, t.charAt(0).toUpperCase() + t.slice(1))
        )}
      </div>

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px", boxSizing: "border-box" }}>

        {/* ════ OVERVIEW ════ */}
        {tab === "overview" && (
          <div>
            {/* Summary cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 24 }}>
              {statCard("Total Balance", fmtShort(balance), `${savingsRate}% savings rate`, sparkData, balance >= 0 ? "#2563eb" : "#f43f5e")}
              {statCard("Total Income", fmtShort(totalIncome), `${transactions.filter(t => t.type === "income").length} transactions`, null, "#10b981")}
              {statCard("Total Expenses", fmtShort(totalExpenses), `${transactions.filter(t => t.type === "expense").length} transactions`, null, "#f43f5e")}
              {statCard("Net Savings", fmtShort(balance), `Across ${monthlyData.length} months`, null, balance >= 0 ? "#8b5cf6" : "#f43f5e")}
            </div>

            {/* Charts row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 16, marginBottom: 16 }}>
              <div style={cardStyle}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: text }}>Monthly Income vs Expenses</h2>
                  <div style={{ display: "flex", gap: 16, fontSize: 12, color: muted }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <span style={{ width: 10, height: 10, borderRadius: 2, background: "#2563eb", display: "inline-block" }} />Income
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <span style={{ width: 10, height: 10, borderRadius: 2, background: "#f43f5e", display: "inline-block" }} />Expenses
                    </span>
                  </div>
                </div>
                {monthlyData.length > 0
                  ? <BarChart data={monthlyData} />
                  : <div style={{ textAlign: "center", padding: 48, color: muted }}>No data available</div>
                }
              </div>

              <div style={cardStyle}>
                <h2 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 600, color: text }}>Spending Breakdown</h2>
                {categoryData.length > 0 ? (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
                    <DonutChart segments={categoryData} size={150} />
                    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 8 }}>
                      {categoryData.slice(0, 5).map(c => (
                        <div key={c.label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ width: 8, height: 8, borderRadius: 2, background: c.color, flexShrink: 0 }} />
                          <span style={{ flex: 1, fontSize: 13, color: text }}>{c.label}</span>
                          <span style={{ fontSize: 13, fontWeight: 500, color: text }}>{fmtShort(c.value)}</span>
                          <span style={{ fontSize: 11, color: muted, minWidth: 36, textAlign: "right" }}>
                            {((c.value / totalExpenses) * 100).toFixed(0)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : <div style={{ textAlign: "center", padding: 48, color: muted }}>No expenses yet</div>}
              </div>
            </div>

            {/* Recent transactions mini */}
            <div style={cardStyle}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: text }}>Recent Transactions</h2>
                <button onClick={() => setTab("transactions")} style={{
                  fontSize: 13, color: "#2563eb", background: "none", border: "none", cursor: "pointer",
                }}>View all →</button>
              </div>
              {transactions.slice(0, 5).map(t => (
                <div key={t.id} style={{
                  display: "flex", alignItems: "center", padding: "10px 0",
                  borderBottom: `1px solid ${border}`,
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                    background: (CATEGORY_COLORS[t.category] || "#94a3b8") + "20",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 15, marginRight: 12,
                  }}>
                    {t.type === "income" ? "↑" : "↓"}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 500, color: text }}>{t.desc}</div>
                    <div style={{ fontSize: 12, color: muted }}>{t.date} · {t.category}</div>
                  </div>
                  <span style={{
                    fontSize: 14, fontWeight: 600,
                    color: t.type === "income" ? "#10b981" : "#f43f5e",
                  }}>
                    {t.type === "income" ? "+" : "−"}{fmt(t.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ════ TRANSACTIONS ════ */}
        {tab === "transactions" && (
          <div>
            {/* Controls */}
            <div style={{
              ...cardStyle, marginBottom: 16,
              display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center",
            }}>
              <input
                placeholder="Search transactions..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  flex: "1 1 200px", padding: "8px 12px", borderRadius: 8,
                  border: `1px solid ${border}`, background: bg, color: text, fontSize: 14,
                  outline: "none",
                }}
              />
              <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{
                padding: "8px 12px", borderRadius: 8, border: `1px solid ${border}`,
                background: bg, color: text, fontSize: 14, cursor: "pointer",
              }}>
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
              <select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={{
                padding: "8px 12px", borderRadius: 8, border: `1px solid ${border}`,
                background: bg, color: text, fontSize: 14, cursor: "pointer",
              }}>
                <option value="all">All Categories</option>
                {Object.keys(CATEGORY_COLORS).map(c => <option key={c}>{c}</option>)}
              </select>
              {isAdmin && (
                <button onClick={() => setShowModal(true)} style={{
                  padding: "8px 18px", background: "#2563eb", color: "#fff",
                  border: "none", borderRadius: 8, cursor: "pointer",
                  fontSize: 14, fontWeight: 500, whiteSpace: "nowrap",
                }}>+ Add Transaction</button>
              )}
            </div>

            {/* Table */}
            <div style={{ ...cardStyle, overflowX: "auto" }}>
              <div style={{ marginBottom: 10, fontSize: 13, color: muted }}>
                {filtered.length} transaction{filtered.length !== 1 ? "s" : ""} found
              </div>
              {filtered.length === 0 ? (
                <div style={{ textAlign: "center", padding: "48px 0", color: muted }}>
                  No transactions match your filters.
                </div>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                  <thead>
                    <tr style={{ borderBottom: `2px solid ${border}` }}>
                      {[["date","Date"],["desc","Description"],["category","Category"],["amount","Amount"]].map(([k, l]) => (
                        <th key={k} onClick={() => toggleSort(k)} style={{
                          padding: "10px 12px", textAlign: k === "amount" ? "right" : "left",
                          fontWeight: 600, fontSize: 13, color: muted, cursor: "pointer",
                          userSelect: "none", whiteSpace: "nowrap",
                        }}>
                          {l} {sortKey === k ? (sortDir === "asc" ? "↑" : "↓") : ""}
                        </th>
                      ))}
                      <th style={{ padding: "10px 12px", textAlign: "center", fontWeight: 600, fontSize: 13, color: muted }}>Type</th>
                      {isAdmin && <th style={{ padding: "10px 12px", textAlign: "center", fontWeight: 600, fontSize: 13, color: muted }}>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((t, i) => (
                      <tr key={t.id} style={{ borderBottom: `1px solid ${border}`, background: i % 2 === 0 ? "transparent" : (darkMode ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.01)") }}>
                        <td style={{ padding: "12px", color: muted, fontSize: 13, whiteSpace: "nowrap" }}>{t.date}</td>
                        <td style={{ padding: "12px", fontWeight: 500, color: text }}>{t.desc}</td>
                        <td style={{ padding: "12px" }}>
                          <span style={{
                            fontSize: 12, padding: "3px 10px", borderRadius: 999,
                            background: (CATEGORY_COLORS[t.category] || "#94a3b8") + "20",
                            color: CATEGORY_COLORS[t.category] || muted, fontWeight: 500,
                          }}>{t.category}</span>
                        </td>
                        <td style={{ padding: "12px", textAlign: "right", fontWeight: 600, color: t.type === "income" ? "#10b981" : "#f43f5e", whiteSpace: "nowrap" }}>
                          {t.type === "income" ? "+" : "−"}{fmt(t.amount)}
                        </td>
                        <td style={{ padding: "12px", textAlign: "center" }}>
                          <span style={{
                            fontSize: 11, padding: "3px 10px", borderRadius: 999, fontWeight: 500,
                            background: t.type === "income" ? "#d1fae5" : "#fee2e2",
                            color: t.type === "income" ? "#065f46" : "#991b1b",
                          }}>{t.type}</span>
                        </td>
                        {isAdmin && (
                          <td style={{ padding: "12px", textAlign: "center", display: "flex", gap: 6, justifyContent: "center" }}>
                            <button onClick={() => setEditTx(t)} style={{
                              fontSize: 12, padding: "4px 10px", border: `1px solid ${border}`,
                              borderRadius: 6, background: "none", cursor: "pointer", color: text,
                            }}>Edit</button>
                            <button onClick={() => deleteTransaction(t.id)} style={{
                              fontSize: 12, padding: "4px 10px", border: "1px solid #fecaca",
                              borderRadius: 6, background: "none", cursor: "pointer", color: "#dc2626",
                            }}>Del</button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ════ INSIGHTS ════ */}
        {tab === "insights" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
            {/* Top spending */}
            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 600, color: muted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Highest Spending Category</h3>
              <div style={{ fontSize: 28, fontWeight: 700, color: CATEGORY_COLORS[topCategory.label] || text }}>{topCategory.label}</div>
              <div style={{ fontSize: 20, fontWeight: 600, color: text, margin: "4px 0" }}>{fmt(topCategory.value)}</div>
              <div style={{ fontSize: 13, color: muted }}>
                {totalExpenses > 0 ? ((topCategory.value / totalExpenses) * 100).toFixed(1) : 0}% of total expenses
              </div>
            </div>

            {/* Monthly comparison */}
            {monthComparison && (
              <div style={cardStyle}>
                <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 600, color: muted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Month-over-Month</h3>
                <div style={{ fontSize: 13, color: muted, marginBottom: 6 }}>
                  {monthComparison.prev.month} → {monthComparison.cur.month} expenses
                </div>
                <div style={{ fontSize: 24, fontWeight: 700, color: monthComparison.up ? "#f43f5e" : "#10b981" }}>
                  {monthComparison.up ? "▲ " : "▼ "}{fmt(Math.abs(monthComparison.diff))}
                </div>
                <div style={{ fontSize: 13, color: muted, marginTop: 4 }}>
                  {monthComparison.up ? "Spending increased" : "Spending decreased"} vs last month
                </div>
                <div style={{ display: "flex", gap: 16, marginTop: 14, fontSize: 13 }}>
                  <div>
                    <div style={{ color: muted }}>Last month</div>
                    <div style={{ fontWeight: 600, color: text }}>{fmtShort(monthComparison.prev.expenses)}</div>
                  </div>
                  <div>
                    <div style={{ color: muted }}>This month</div>
                    <div style={{ fontWeight: 600, color: text }}>{fmtShort(monthComparison.cur.expenses)}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Savings rate */}
            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 600, color: muted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Savings Rate</h3>
              <div style={{ fontSize: 36, fontWeight: 700, color: parseFloat(savingsRate) >= 20 ? "#10b981" : "#f59e0b" }}>
                {savingsRate}%
              </div>
              <div style={{ fontSize: 13, color: muted, marginTop: 4 }}>
                {parseFloat(savingsRate) >= 30 ? "Excellent! Well above the 20% benchmark."
                  : parseFloat(savingsRate) >= 20 ? "Good. You're meeting the recommended 20% threshold."
                  : "Below 20% — consider reviewing non-essential spending."}
              </div>
              {/* Progress bar */}
              <div style={{ marginTop: 12, height: 6, borderRadius: 999, background: border }}>
                <div style={{
                  height: 6, borderRadius: 999,
                  width: `${Math.min(parseFloat(savingsRate), 100)}%`,
                  background: parseFloat(savingsRate) >= 20 ? "#10b981" : "#f59e0b",
                  transition: "width .4s",
                }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: muted, marginTop: 4 }}>
                <span>0%</span><span>Target 20%</span><span>100%</span>
              </div>
            </div>

            {/* Category breakdown table */}
            <div style={{ ...cardStyle, gridColumn: "1 / -1" }}>
              <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 600, color: muted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Category Breakdown</h3>
              {categoryData.length === 0
                ? <div style={{ color: muted, textAlign: "center", padding: 32 }}>No expense data</div>
                : categoryData.map(c => (
                  <div key={c.label} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: `1px solid ${border}` }}>
                    <span style={{ width: 10, height: 10, borderRadius: 2, background: c.color, flexShrink: 0 }} />
                    <span style={{ flex: 1, fontSize: 14, color: text }}>{c.label}</span>
                    <div style={{ flex: 2, height: 6, borderRadius: 999, background: border }}>
                      <div style={{
                        height: 6, borderRadius: 999,
                        width: `${totalExpenses > 0 ? (c.value / totalExpenses) * 100 : 0}%`,
                        background: c.color,
                      }} />
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 600, color: text, minWidth: 72, textAlign: "right" }}>{fmtShort(c.value)}</span>
                    <span style={{ fontSize: 12, color: muted, minWidth: 40, textAlign: "right" }}>
                      {totalExpenses > 0 ? ((c.value / totalExpenses) * 100).toFixed(1) : 0}%
                    </span>
                  </div>
                ))
              }
            </div>

            {/* Quick observations */}
            <div style={{ ...cardStyle, gridColumn: "1 / -1" }}>
              <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 600, color: muted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Observations</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  { icon: "💡", text: `Your biggest expense category is ${topCategory.label} at ${((topCategory.value / totalExpenses) * 100).toFixed(0)}% of spending.` },
                  { icon: "📊", text: `You have ${transactions.filter(t => t.type === "income").length} income transactions and ${transactions.filter(t => t.type === "expense").length} expense transactions on record.` },
                  monthComparison && { icon: monthComparison.up ? "⚠️" : "✅", text: `Expenses ${monthComparison.up ? "rose" : "fell"} by ${fmt(Math.abs(monthComparison.diff))} compared to last month.` },
                  { icon: parseFloat(savingsRate) >= 20 ? "🎯" : "💡", text: `Current savings rate of ${savingsRate}% is ${parseFloat(savingsRate) >= 20 ? "on track" : "below the 20% recommended threshold"}.` },
                ].filter(Boolean).map((obs, i) => (
                  <div key={i} style={{
                    display: "flex", alignItems: "flex-start", gap: 10,
                    padding: "10px 14px", borderRadius: 10,
                    background: darkMode ? "rgba(255,255,255,0.04)" : "#f8fafc",
                    border: `1px solid ${border}`,
                  }}>
                    <span style={{ fontSize: 16, flexShrink: 0 }}>{obs.icon}</span>
                    <span style={{ fontSize: 14, color: text, lineHeight: 1.5 }}>{obs.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ── Modals ── */}
      {showModal && (
        <Modal title="Add Transaction" onClose={() => setShowModal(false)}>
          <TransactionForm onSave={addTransaction} onClose={() => setShowModal(false)} />
        </Modal>
      )}
      {editTx && (
        <Modal title="Edit Transaction" onClose={() => setEditTx(null)}>
          <TransactionForm
            initial={{ ...editTx, amount: Math.abs(editTx.amount) }}
            onSave={(tx) => updateTransaction({ ...tx, id: editTx.id })}
            onClose={() => setEditTx(null)}
          />
        </Modal>
      )}
    </div>
  );
}
