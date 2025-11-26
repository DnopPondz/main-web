import React, { useState, useEffect } from 'react';
import { createBrowserRouter, Navigate, useNavigate, Outlet, NavLink } from 'react-router-dom';
import axios from 'axios';
import { ShieldCheck, Server, Users, LogOut, Plus, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import UserManagement from './pages/UserManagement';

// --- COMPONENTS ---

// 1. Login Component
const Login = ({ setToken }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/login', { username, password });
      setToken(res.data.token);
      localStorage.setItem('token', res.data.token);
      navigate('/');
    } catch (err) {
      setError('Access Denied: Invalid Credentials');
    }
  };

  return (
    <div className="min-h-screen bg-sys-black flex items-center justify-center text-slate-200 font-mono">
      <div className="w-96 p-8 bg-sys-dark border border-slate-700 rounded-lg shadow-2xl">
        <div className="flex justify-center mb-6">
          <ShieldCheck size={48} className="text-sys-accent" />
        </div>
        <h2 className="text-2xl font-bold text-center mb-2">SYSTEM ACCESS</h2>
        <p className="text-center text-slate-500 text-sm mb-6">Authorized Personnel Only</p>
        
        {error && <div className="bg-red-900/50 text-red-300 p-3 mb-4 rounded text-sm border border-red-800">{error}</div>}
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider mb-1 text-slate-400">Username</label>
            <input type="text" className="w-full bg-slate-900 border border-slate-700 p-2 rounded focus:outline-none focus:border-sys-accent text-white"
              value={username} onChange={e => setUsername(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider mb-1 text-slate-400">Password</label>
            <input type="password" className="w-full bg-slate-900 border border-slate-700 p-2 rounded focus:outline-none focus:border-sys-accent text-white"
              value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <button className="w-full bg-sys-accent hover:bg-blue-600 text-white font-bold py-2 rounded transition-colors">
            AUTHENTICATE
          </button>
        </form>
      </div>
    </div>
  );
};

// 2. Dashboard Component
const Dashboard = ({ token }) => {
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({ server: '', type: '', date: '' });

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/maintenance', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(res.data);
    } catch (err) {
      console.error("Fetch error", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/maintenance', newTask, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setShowModal(false);
    fetchTasks();
    setNewTask({ server: '', type: '', date: '' });
  };

  const handleUpdateStatus = async (id, status) => {
    await axios.put(`http://localhost:5000/api/maintenance/${id}`, { status }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchTasks();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      await axios.delete(`http://localhost:5000/api/maintenance/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchTasks();
    }
  };

  // Status Badge Helper
  const getStatusBadge = (status, missing) => {
    if (missing) return <span className="flex items-center text-sys-danger gap-1"><AlertTriangle size={14} /> CRITICAL MISSING</span>;
    if (status === 'completed') return <span className="flex items-center text-sys-success gap-1"><CheckCircle size={14} /> SYSTEM NORMAL</span>;
    return <span className="flex items-center text-sys-warn gap-1"><Clock size={14} /> SCHEDULED</span>;
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-end mb-8 border-b border-slate-700 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">MAINTENANCE DASHBOARD</h1>
          <p className="text-slate-400 font-mono text-sm">System Status: <span className="text-sys-success">ONLINE</span> | Active Nodes: 42</p>
        </div>
        <button onClick={() => setShowModal(true)} className="bg-sys-accent hover:bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 text-sm font-bold">
          <Plus size={16} /> ADD SCHEDULE
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-sys-dark p-6 rounded border border-slate-700 border-l-4 border-l-sys-danger">
          <h3 className="text-slate-400 text-xs uppercase">Missing Maintenance</h3>
          <p className="text-3xl font-bold text-white mt-1">{tasks.filter(t => t.missing).length}</p>
        </div>
        <div className="bg-sys-dark p-6 rounded border border-slate-700 border-l-4 border-l-sys-warn">
          <h3 className="text-slate-400 text-xs uppercase">Pending Tasks</h3>
          <p className="text-3xl font-bold text-white mt-1">{tasks.filter(t => t.status === 'pending').length}</p>
        </div>
        <div className="bg-sys-dark p-6 rounded border border-slate-700 border-l-4 border-l-sys-success">
          <h3 className="text-slate-400 text-xs uppercase">System Health</h3>
          <p className="text-3xl font-bold text-white mt-1">98.2%</p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-sys-dark rounded border border-slate-700 overflow-hidden">
        <table className="w-full text-left font-mono text-sm">
          <thead className="bg-slate-900 text-slate-400 uppercase text-xs">
            <tr>
              <th className="p-4">Server ID / VM</th>
              <th className="p-4">Maintenance Type</th>
              <th className="p-4">Scheduled Date</th>
              <th className="p-4">Status</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700 text-slate-200">
            {tasks.map((task) => (
              <tr key={task.id} className="hover:bg-slate-800 transition-colors">
                <td className="p-4 font-bold">{task.server}</td>
                <td className="p-4">{task.type}</td>
                <td className="p-4">{task.scheduledFor}</td>
                <td className="p-4 text-xs font-bold tracking-wider">
                  {getStatusBadge(task.status, task.missing)}
                </td>
                <td className="p-4 space-x-2">
                  {task.status === 'pending' && <button onClick={() => handleUpdateStatus(task.id, 'completed')} className="text-sys-success hover:text-white text-xs font-bold">MARK COMPLETE</button>}
                  <button onClick={() => handleDelete(task.id)} className="text-sys-danger hover:text-white text-xs font-bold">DELETE</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center backdrop-blur-sm">
          <div className="bg-sys-dark p-6 rounded border border-slate-600 w-96">
            <h2 className="text-xl font-bold text-white mb-4">New Maintenance Request</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" placeholder="Server Name (e.g., DB-02)" required 
                className="w-full bg-slate-900 border border-slate-700 p-2 text-white rounded"
                onChange={e => setNewTask({...newTask, server: e.target.value})} />
              <input type="text" placeholder="Task Type (e.g., Update Kernel)" required 
                className="w-full bg-slate-900 border border-slate-700 p-2 text-white rounded"
                onChange={e => setNewTask({...newTask, type: e.target.value})} />
              <input type="date" required 
                className="w-full bg-slate-900 border border-slate-700 p-2 text-white rounded"
                onChange={e => setNewTask({...newTask, date: e.target.value})} />
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-slate-700 text-white py-2 rounded">Cancel</button>
                <button type="submit" className="flex-1 bg-sys-accent text-white py-2 rounded">Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// 3. Main Layout with Sidebar
const Layout = ({ children, setToken }) => {
  const navigate = useNavigate();
  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-sys-black text-slate-200">
      {/* Sidebar */}
      <aside className="w-64 bg-sys-dark border-r border-slate-700 flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-3 text-white font-bold text-xl">
            <Server className="text-sys-accent" />
            <span>NET-OPS</span>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <NavLink to="/" className={({ isActive }) =>
            `p-3 flex items-center gap-3 rounded transition-colors ${isActive ? 'bg-slate-800 text-white border-l-4 border-sys-accent' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`
          }>
            <ShieldCheck size={20} /> Dashboard
          </NavLink>
          <NavLink to="/users" className={({ isActive }) =>
            `p-3 flex items-center gap-3 rounded transition-colors ${isActive ? 'bg-slate-800 text-white border-l-4 border-sys-accent' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`
          }>
            <Users size={20} /> User Management
          </NavLink>
        </nav>
        <div className="p-4 border-t border-slate-700">
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 text-red-400 hover:text-red-300 p-2 hover:bg-red-900/20 rounded transition-colors">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>
      
      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
};

// --- APP ENTRY POINT ---
const App = () => {
  const [token, setToken] = useState(localStorage.getItem('token'));

  // This component handles the token logic for protected routes
  const ProtectedRoute = () => {
    const currentToken = localStorage.getItem('token');
    if (!currentToken) {
      return <Navigate to="/login" />;
    }
    // Pass setToken to Layout so it can handle logout
    return <Layout setToken={setToken}><Outlet /></Layout>;
  };

  return <ProtectedRoute />;
};

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: <Dashboard token={localStorage.getItem('token')} />,
      },
      {
        path: "users",
        element: <UserManagement token={localStorage.getItem('token')} />,
      },
    ],
  },
  {
    path: '/login',
    element: <Login setToken={(token) => localStorage.setItem('token', token)} />,
  },
]);