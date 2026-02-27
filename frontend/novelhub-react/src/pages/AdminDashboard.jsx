import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import UsageReport from "../components/UsageReport";

export default function AdminDashboard() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const [users, setUsers] = useState([]);
  const [novels, setNovels] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!token || role !== "admin") {
      toast.error("Access denied. Admins only.");
      window.location.href = "/";
    } else {
      loadUsers();
      loadNovels();
      loadNotifications();
    }
  }, []);

  async function loadUsers() {
    try {
      const res = await fetch("/api/auth/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setUsers(data);
      } else if (data.users && Array.isArray(data.users)) {
        setUsers(data.users);
      } else {
        toast.error("Invalid response for users.");
        setUsers([]);
      }
    } catch (err) {
      toast.error("Failed to load users.");
      setUsers([]);
    }
  }

  async function loadNotifications() {
    try {
      const res = await fetch(`/api/notifications?onlyUnread=true`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setNotifications(data.notifications || []);
    } catch (err) {
      // silent fail for notifications
    }
  }

  async function markNotificationRead(id) {
    try {
      const res = await fetch(`/api/notifications/${id}/read`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) loadNotifications();
    } catch (err) {}
  }

  async function loadNovels() {
    try {
      const res = await fetch("/api/novels");
      const data = await res.json();
      setNovels(data.data || []);
    } catch (err) {
      toast.error("Failed to load novels.");
    }
  }

  async function removeUser(id) {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await fetch(`/api/auth/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      if (res.ok) {
        toast.success("User deleted.");
        loadUsers();
      } else {
        toast.error(result.message || "Failed to delete user.");
      }
    } catch (err) {
      toast.error("Something went wrong.");
    }
  }

  async function removeNovel(id) {
    if (!window.confirm("Delete this novel?")) return;
    try {
      const res = await fetch(`/api/novels/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      if (res.ok) {
        toast.success("Novel deleted.");
        loadNovels();
      } else {
        toast.error(result.message || "Failed to delete novel.");
      }
    } catch (err) {
      toast.error("Something went wrong.");
    }
  }

  function exportData(data, filename) {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importJsonFile(e, type) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const importedData = JSON.parse(evt.target.result);
        if (!Array.isArray(importedData)) {
          return toast.error("Invalid file format. Must be an array.");
        }
        const url =
          type === "users"
            ? "/api/auth/import"
            : "/api/novels/import";
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ data: importedData }),
        });
        const result = await res.json();
        if (res.ok) {
          toast.success(`${type} restored successfully.`);
          if (type === "users") loadUsers();
          else loadNovels();
        } else {
          toast.error(result.message || `Failed to restore ${type}.`);
        }
      } catch (err) {
        toast.error("Invalid JSON file.");
      }
    };
    reader.readAsText(file);
  }

  async function toggleBlacklist(user) {
    const next = !user.isBlacklisted;
    try {
      const res = await fetch(`/api/auth/users/${user._id}/blacklist`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isBlacklisted: next })
      });
      const result = await res.json();
      if (res.ok) {
        toast.success(next ? "User blacklisted." : "User unblacklisted.");
        loadUsers();
      } else {
        toast.error(result.message || "Failed to update blacklist.");
      }
    } catch (err) {
      toast.error("Failed to update blacklist.");
    }
  }

  return (
    <div className="max-w-7xl mx-auto p-6 flex flex-col gap-8">
      <h1 className="text-2xl font-bold mb-2">🛠️ Admin Dashboard</h1>
      
      <UsageReport />
      {notifications.length > 0 && (
        <div className="card" style={{ border: '1px solid #f59e0b', background: '#fffbeb', padding: '1rem', borderRadius: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 className="text-xl font-semibold">🔔 Notifications</h2>
            <span style={{ fontWeight: 600, color: '#b45309' }}>{notifications.length} new</span>
          </div>
          <ul style={{ marginTop: '0.5rem' }}>
            {notifications.map(n => (
              <li key={n._id} style={{ padding: '0.5rem 0', borderBottom: '1px dashed #f59e0b' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{n.message}</div>
                    {n.meta && n.meta.title && (
                      <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>Title: {n.meta.title} {n.meta.authorUsername ? `(by ${n.meta.authorUsername})` : ''}</div>
                    )}
                  </div>
                  <button onClick={() => markNotificationRead(n._id)} style={{ background: '#fde68a', color: '#92400e', border: '1px solid #f59e0b', borderRadius: '0.5rem', padding: '0.25rem 0.5rem', fontWeight: 600 }}>Mark read</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
        <div className="card flex flex-col gap-4">
          <h2 className="text-xl font-semibold mb-2">👥 User Management</h2>
          <div className="flex items-center justify-end mb-2 gap-2">
            <button style={{ background: '#38b6ff', color: '#fff', borderRadius: '2rem', fontWeight: 600, padding: '0.5rem 1.5rem', border: 'none', boxShadow: '0 2px 8px #38b6ff22', fontSize: '1rem', cursor: 'pointer' }} onClick={() => exportData(users, "users_backup.json")}>⬇️ Export</button>
            <label style={{ background: '#38b6ff', color: '#fff', borderRadius: '2rem', fontWeight: 600, padding: '0.5rem 1.5rem', border: 'none', boxShadow: '0 2px 8px #38b6ff22', fontSize: '1rem', cursor: 'pointer', marginLeft: '0.5rem', display: 'inline-block' }}>
              <input type="file" accept=".json" onChange={(e) => importJsonFile(e, "users")}
                style={{ display: "none" }} />
              <span>⬆️ Import</span>
            </label>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-[#38b6ff] rounded-lg">
              <thead className="sticky top-0 bg-[#eaf6ff]">
                <tr>
                  <th className="p-2 px-4 border-b">Username</th>
                  <th className="px-4 border-b">Email</th>
                  <th className="px-4 border-b">Role</th>
                  <th className="px-4 border-b">Blacklist</th>
                  <th className="px-4 border-b">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u, idx) => (
                  <tr key={u._id || u.email} className={idx % 2 === 0 ? "bg-white" : "bg-[#f3f8fd]"}>
                    <td className="p-2 px-4 border-b">{u.username}</td>
                    <td className="px-4 border-b">{u.email}</td>
                    <td className="px-4 border-b">{u.role}</td>
                    <td className="px-4 border-b">
                      {u.role === "author" ? (
                        <button onClick={() => toggleBlacklist(u)} style={{ background: u.isBlacklisted ? '#ffe8e8' : '#e8fff0', borderRadius: '1rem', padding: '0.25rem 0.75rem', border: '1px solid #ddd', fontWeight: 600 }}>
                          {u.isBlacklisted ? '🚫 Blacklisted' : '✅ Active'}
                        </button>
                      ) : (
                        <span className="text-gray-500">—</span>
                      )}
                    </td>
                    <td className="px-4 border-b">
                      <button
                        onClick={() => removeUser(u._id)}
                        style={{ color: "#d7263d", background: "none", fontWeight: 600 }}
                      >
                        🗑 Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center p-4 text-gray-500 border border-[#38b6ff]">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card flex flex-col gap-4">
          <h2 className="text-xl font-semibold mb-2">📚 Novel Management</h2>
          <div className="flex items-center justify-end mb-2 gap-2">
            <button style={{ background: '#38b6ff', color: '#fff', borderRadius: '2rem', fontWeight: 600, padding: '0.5rem 1.5rem', border: 'none', boxShadow: '0 2px 8px #38b6ff22', fontSize: '1rem', cursor: 'pointer' }} onClick={() => exportData(novels, "novels_backup.json")}>⬇️ Export</button>
            <label style={{ background: '#38b6ff', color: '#fff', borderRadius: '2rem', fontWeight: 600, padding: '0.5rem 1.5rem', border: 'none', boxShadow: '0 2px 8px #38b6ff22', fontSize: '1rem', cursor: 'pointer', marginLeft: '0.5rem', display: 'inline-block' }}>
              <input type="file" accept=".json" onChange={(e) => importJsonFile(e, "novels")}
                style={{ display: "none" }} />
              <span>⬆️ Import</span>
            </label>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-[#38b6ff] rounded-lg">
              <thead className="sticky top-0 bg-[#eaf6ff]">
                <tr>
                  <th className="p-2 px-4 border-b">Title</th>
                  <th className="px-4 border-b">Author</th>
                  <th className="px-4 border-b">Genre</th>
                  <th className="px-4 border-b">Premium</th>
                  <th className="px-4 border-b">Actions</th>
                </tr>
              </thead>
              <tbody>
                {novels.map((n, idx) => (
                  <tr key={n._id || n.title} className={idx % 2 === 0 ? "bg-white" : "bg-[#f3f8fd]"}>
                    <td className="p-2 px-4 border-b">{n.title}</td>
                    <td className="px-4 border-b">{n.author}</td>
                    <td className="px-4 border-b">{n.genre}</td>
                    <td className="px-4 border-b">{n.premium ? "🔒 Yes" : "No"}</td>
                    <td className="px-4 border-b">
                      <button
                        onClick={() => removeNovel(n._id)}
                        style={{ color: "#d7263d", background: "none", fontWeight: 600 }}
                      >
                        🗑 Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {novels.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center p-4 text-gray-500 border border-[#38b6ff]">
                      No novels found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
