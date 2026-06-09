import { useState, useEffect } from 'react';
import { todoAPI } from '../services/api';

const PRIORITY_COLORS = { HIGH: '#fc8181', MEDIUM: '#f6ad55', LOW: '#68d391' };
const PRIORITY_LABELS = { HIGH: '🔴 High', MEDIUM: '🟡 Medium', LOW: '🟢 Low' };

export default function TodoApp({ user, onLogout }) {
  const [todos, setTodos] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 });
  const [form, setForm] = useState({ title: '', description: '', priority: 'MEDIUM' });
  const [filter, setFilter] = useState({ completed: '', priority: '' });
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTodos = async () => {
    try {
      const params = {};
      if (filter.completed !== '') params.completed = filter.completed;
      if (filter.priority !== '') params.priority = filter.priority;
      const [todosRes, statsRes] = await Promise.all([todoAPI.getAll(params), todoAPI.getStats()]);
      setTodos(todosRes.data);
      setStats(statsRes.data);
    } catch { setError('Failed to load todos'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTodos(); }, [filter]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    try {
      await todoAPI.create(form);
      setForm({ title: '', description: '', priority: 'MEDIUM' });
      fetchTodos();
    } catch (err) { setError(err.response?.data?.title || 'Failed to add'); }
  };

  const toggleComplete = async (todo) => {
    try {
      await todoAPI.update(todo.id, { ...todo, completed: !todo.completed });
      fetchTodos();
    } catch { setError('Failed to update'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this todo?')) return;
    try { await todoAPI.delete(id); fetchTodos(); }
    catch { setError('Failed to delete'); }
  };

  const startEdit = (todo) => {
    setEditId(todo.id);
    setEditForm({ title: todo.title, description: todo.description || '', priority: todo.priority, completed: todo.completed });
  };

  const saveEdit = async () => {
    try { await todoAPI.update(editId, editForm); setEditId(null); fetchTodos(); }
    catch { setError('Failed to update'); }
  };

  return (
    <div style={s.page}>
      {/* Header */}
      <header style={s.header}>
        <div style={s.headerInner}>
          <h1 style={s.headerTitle}>📝 Todo App</h1>
          <div style={s.headerUser}>
            <span style={s.userName}>👤 {user.name}</span>
            <button style={s.logoutBtn} onClick={onLogout}>Logout</button>
          </div>
        </div>
      </header>

      <main style={s.main}>
        {/* Stats */}
        <div style={s.statsRow}>
          {[['Total', stats.total, '#667eea'], ['Pending', stats.pending, '#f6ad55'], ['Done', stats.completed, '#68d391']].map(([label, val, color]) => (
            <div key={label} style={{ ...s.statCard, borderTop: `4px solid ${color}` }}>
              <div style={{ ...s.statNum, color }}>{val}</div>
              <div style={s.statLabel}>{label}</div>
            </div>
          ))}
        </div>

        {error && <div style={s.error} onClick={() => setError('')}>{error} ✕</div>}

        {/* Add Form */}
        <div style={s.card}>
          <h2 style={s.sectionTitle}>Add New Todo</h2>
          <form onSubmit={handleAdd}>
            <input style={s.input} placeholder="What needs to be done? *" required
              value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            <input style={{ ...s.input, marginTop: 8 }} placeholder="Description (optional)"
              value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <div style={s.formRow}>
              <select style={s.select} value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option value="HIGH">🔴 High Priority</option>
                <option value="MEDIUM">🟡 Medium Priority</option>
                <option value="LOW">🟢 Low Priority</option>
              </select>
              <button type="submit" style={s.addBtn}>+ Add Todo</button>
            </div>
          </form>
        </div>

        {/* Filters */}
        <div style={s.filterRow}>
          <select style={s.filterSelect} value={filter.completed} onChange={e => setFilter({ ...filter, completed: e.target.value })}>
            <option value="">All Status</option>
            <option value="false">⏳ Pending</option>
            <option value="true">✅ Completed</option>
          </select>
          <select style={s.filterSelect} value={filter.priority} onChange={e => setFilter({ ...filter, priority: e.target.value })}>
            <option value="">All Priority</option>
            <option value="HIGH">🔴 High</option>
            <option value="MEDIUM">🟡 Medium</option>
            <option value="LOW">🟢 Low</option>
          </select>
        </div>

        {/* Todo List */}
        <div style={s.card}>
          <h2 style={s.sectionTitle}>My Todos ({todos.length})</h2>
          {loading ? (
            <p style={s.empty}>Loading...</p>
          ) : todos.length === 0 ? (
            <p style={s.empty}>No todos found. Add one above! 🎉</p>
          ) : (
            <ul style={s.list}>
              {todos.map(todo => (
                <li key={todo.id} style={s.todoItem}>
                  {editId === todo.id ? (
                    <div style={s.editBox}>
                      <input style={s.input} value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })} />
                      <input style={{ ...s.input, marginTop: 8 }} value={editForm.description} placeholder="Description" onChange={e => setEditForm({ ...editForm, description: e.target.value })} />
                      <div style={{ ...s.formRow, marginTop: 8 }}>
                        <select style={s.select} value={editForm.priority} onChange={e => setEditForm({ ...editForm, priority: e.target.value })}>
                          <option value="HIGH">🔴 High</option>
                          <option value="MEDIUM">🟡 Medium</option>
                          <option value="LOW">🟢 Low</option>
                        </select>
                        <button style={s.saveBtn} onClick={saveEdit}>💾 Save</button>
                        <button style={s.cancelBtn} onClick={() => setEditId(null)}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div style={s.todoContent}>
                      <input type="checkbox" style={s.checkbox} checked={todo.completed} onChange={() => toggleComplete(todo)} />
                      <div style={s.todoText}>
                        <div style={{ ...s.todoTitle, textDecoration: todo.completed ? 'line-through' : 'none', opacity: todo.completed ? 0.5 : 1 }}>
                          {todo.title}
                        </div>
                        {todo.description && <div style={s.todoDesc}>{todo.description}</div>}
                        <span style={{ ...s.badge, background: PRIORITY_COLORS[todo.priority] + '33', color: PRIORITY_COLORS[todo.priority] }}>
                          {PRIORITY_LABELS[todo.priority]}
                        </span>
                      </div>
                      <div style={s.actions}>
                        <button style={s.editBtn} onClick={() => startEdit(todo)}>✏️</button>
                        <button style={s.deleteBtn} onClick={() => handleDelete(todo.id)}>🗑️</button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#f0f4f8' },
  header: { background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '0 20px', boxShadow: '0 2px 10px rgba(0,0,0,0.15)' },
  headerInner: { maxWidth: 720, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: 700 },
  headerUser: { display: 'flex', alignItems: 'center', gap: 12 },
  userName: { color: 'rgba(255,255,255,0.9)', fontSize: 14 },
  logoutBtn: { background: 'rgba(255,255,255,0.2)', color: '#fff', border: '1px solid rgba(255,255,255,0.4)', borderRadius: 6, padding: '6px 12px', fontSize: 13 },
  main: { maxWidth: 720, margin: '0 auto', padding: '24px 16px' },
  statsRow: { display: 'flex', gap: 12, marginBottom: 20 },
  statCard: { flex: 1, background: '#fff', borderRadius: 12, padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  statNum: { fontSize: 28, fontWeight: 700 },
  statLabel: { fontSize: 13, color: '#718096', marginTop: 2 },
  card: { background: '#fff', borderRadius: 14, padding: 24, marginBottom: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  sectionTitle: { fontSize: 18, fontWeight: 700, marginBottom: 16, color: '#2d3748' },
  input: { width: '100%', padding: '10px 14px', border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 15 },
  formRow: { display: 'flex', gap: 10, marginTop: 10, alignItems: 'center' },
  select: { flex: 1, padding: '10px 12px', border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 14, background: '#fff' },
  addBtn: { padding: '10px 20px', background: '#667eea', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 15, whiteSpace: 'nowrap' },
  filterRow: { display: 'flex', gap: 10, marginBottom: 16 },
  filterSelect: { flex: 1, padding: '9px 12px', border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 14, background: '#fff' },
  error: { background: '#fff5f5', border: '1px solid #fed7d7', color: '#c53030', padding: '10px 14px', borderRadius: 8, marginBottom: 14, fontSize: 14, cursor: 'pointer' },
  list: { listStyle: 'none' },
  todoItem: { borderBottom: '1px solid #f0f4f8', padding: '14px 0' },
  todoContent: { display: 'flex', alignItems: 'flex-start', gap: 12 },
  checkbox: { marginTop: 3, width: 18, height: 18, cursor: 'pointer', accentColor: '#667eea' },
  todoText: { flex: 1 },
  todoTitle: { fontSize: 16, fontWeight: 500, color: '#2d3748', marginBottom: 4 },
  todoDesc: { fontSize: 13, color: '#718096', marginBottom: 6 },
  badge: { display: 'inline-block', fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 100 },
  actions: { display: 'flex', gap: 6 },
  editBtn: { background: '#ebf8ff', border: 'none', borderRadius: 6, padding: '6px 8px', fontSize: 14 },
  deleteBtn: { background: '#fff5f5', border: 'none', borderRadius: 6, padding: '6px 8px', fontSize: 14 },
  editBox: { width: '100%' },
  saveBtn: { padding: '8px 14px', background: '#48bb78', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600, fontSize: 13 },
  cancelBtn: { padding: '8px 14px', background: '#e2e8f0', color: '#4a5568', border: 'none', borderRadius: 6, fontSize: 13 },
  empty: { textAlign: 'center', color: '#a0aec0', padding: '30px 0', fontSize: 15 },
};
