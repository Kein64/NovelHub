import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const username = localStorage.getItem("username");
  const isBlacklisted = localStorage.getItem("isBlacklisted") === "true";
  const blacklistReason = localStorage.getItem("blacklistReason") || "";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    localStorage.removeItem("isBlacklisted");
    localStorage.removeItem("blacklistReason");
    navigate("/login");
  };

  function capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }

  return (
    <nav className="navbar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <img src="/logo.svg" alt="NovelHub Logo" style={{ height: '3rem', filter: 'drop-shadow(0 2px 8px #2563eb88)' }} />
        <span style={{ fontWeight: 'bold', fontSize: '1.5rem', color: '#fff', letterSpacing: '-0.03em' }}>NovelHub</span>
      </div>
      <ul className="navbar-list" style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: 0 }}>
        <li><Link to="/">Home</Link></li>
        <li><Link to="/library">Library</Link></li>
        <li><Link to="/forum">Forum</Link></li>
        <li><Link to="/about">About</Link></li>
        {role === "author" && <li><Link to="/author-dashboard">Author Dashboard</Link></li>}
        {role === "admin" && <li><Link to="/admin-dashboard">Admin Dashboard</Link></li>}
        {role === "reader" && <li><Link to="/my-purchases">My Purchases</Link></li>}
        {!token && <li><Link to="/login">Login</Link></li>}
        {!token && <li><Link to="/signup">Sign Up</Link></li>}
        {token && <li><button className="navbar-logout" onClick={handleLogout}>Logout</button></li>}
      </ul>
      {token && (
        <div
          className="navbar-profile"
          style={{
            marginLeft: '1.5rem',
            background: 'white',
            border: '1.5px solid #2563eb',
            borderRadius: '2rem',
            padding: '0.5rem 1.5rem 0.5rem 1rem',
            fontSize: '1rem',
            display: 'flex',
            alignItems: 'center',
            boxShadow: '0 2px 8px rgba(37,99,235,0.07)',
            transition: 'box-shadow 0.2s',
            cursor: 'pointer',
            gap: '0.75rem',
          }}
          onMouseOver={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(37,99,235,0.15)'}
          onMouseOut={e => e.currentTarget.style.boxShadow = '0 2px 8px rgba(37,99,235,0.07)'}
        >
          <span style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '2.2rem',
            height: '2.2rem',
            borderRadius: '50%',
            background: '#2563eb',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '1.25rem',
            marginRight: '0.5rem',
            boxShadow: '0 1px 4px rgba(37,99,235,0.10)'
          }}>
            {username ? username[0].toUpperCase() : 'U'}
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span style={{ fontWeight: 'bold', color: '#2563eb', fontSize: '1.05rem' }}>{capitalize(username)}</span>
            <span style={{ color: '#374151', fontSize: '0.95rem', letterSpacing: '0.01em' }}>{capitalize(role)}</span>
          </div>
        </div>
      )}
      {token && role === "author" && isBlacklisted && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          background: '#fde8e8',
          color: '#991b1b',
          borderBottom: '2px solid #fca5a5',
          padding: '0.75rem 1rem',
          textAlign: 'center',
          fontWeight: 600,
          zIndex: 1000
        }}>
          Your author account is blacklisted. {blacklistReason ? `Reason: ${blacklistReason}` : ''}
        </div>
      )}
    </nav>
  );
} 