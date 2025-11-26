import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { UserPlus, Edit, Trash2 } from 'lucide-react';

const UserManagement = ({ token }) => {
  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState({ id: null, username: '', password: '', role: 'user' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchUsers();
    }
  }, [token]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/api/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } catch (err) {
      console.error("Fetch error", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (user = { id: null, username: '', password: '', role: 'user' }) => {
    setCurrentUser(user);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    const url = currentUser.id ? `http://localhost:5000/api/users/${currentUser.id}` : 'http://localhost:5000/api/users';
    const method = currentUser.id ? 'put' : 'post';

    try {
      await axios[method](url, currentUser, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchUsers();
      handleCloseModal();
    } catch (err) {
      console.error("Save error", err);
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`http://localhost:5000/api/users/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchUsers();
      } catch (err) {
        console.error("Delete error", err);
      }
    }
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-end mb-8 border-b border-slate-700 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">USER MANAGEMENT</h1>
          <p className="text-slate-400 font-mono text-sm">Total Users: {users.length}</p>
        </div>
        <button onClick={() => handleOpenModal()} className="bg-sys-accent hover:bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 text-sm font-bold">
          <UserPlus size={16} /> ADD USER
        </button>
      </div>

      {/* User Table */}
      <div className="bg-sys-dark rounded border border-slate-700 overflow-hidden">
        <table className="w-full text-left font-mono text-sm">
          <thead className="bg-slate-900 text-slate-400 uppercase text-xs">
            <tr>
              <th className="p-4">User ID</th>
              <th className="p-4">Username</th>
              <th className="p-4">Role</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700 text-slate-200">
            {loading ? (
              <tr>
                <td colSpan="4" className="p-8 text-center text-slate-400">Loading user data...</td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-800 transition-colors">
                  <td className="p-4">{user.id}</td>
                  <td className="p-4 font-bold">{user.username}</td>
                  <td className="p-4">{user.role}</td>
                  <td className="p-4 space-x-4">
                    <button onClick={() => handleOpenModal(user)} className="text-sys-accent hover:text-white text-xs font-bold">
                      <Edit size={16} />
                    </button>
                    <button onClick={() => handleDeleteUser(user.id)} className="text-sys-danger hover:text-white text-xs font-bold">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center backdrop-blur-sm">
          <div className="bg-sys-dark p-6 rounded border border-slate-600 w-96">
            <h2 className="text-xl font-bold text-white mb-4">{currentUser.id ? 'Edit User' : 'Add New User'}</h2>
            <form onSubmit={handleSaveUser} className="space-y-4">
              <input type="text" placeholder="Username" required value={currentUser.username}
                className="w-full bg-slate-900 border border-slate-700 p-2 text-white rounded"
                onChange={e => setCurrentUser({ ...currentUser, username: e.target.value })} />
              {!currentUser.id && <input type="password" placeholder="Password" required
                className="w-full bg-slate-900 border border-slate-700 p-2 text-white rounded"
                onChange={e => setCurrentUser({ ...currentUser, password: e.target.value })} />}
              <select value={currentUser.role} required
                className="w-full bg-slate-900 border border-slate-700 p-2 text-white rounded"
                onChange={e => setCurrentUser({ ...currentUser, role: e.target.value })}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={handleCloseModal} className="flex-1 bg-slate-700 text-white py-2 rounded">Cancel</button>
                <button type="submit" className="flex-1 bg-sys-accent text-white py-2 rounded">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;