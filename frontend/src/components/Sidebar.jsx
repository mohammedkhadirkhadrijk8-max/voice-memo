import React from 'react';
import { 
  LayoutDashboard, 
  Mic, 
  MessageSquare, 
  CheckSquare, 
  LogOut, 
  Sparkles, 
  FileText
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, user, onLogout }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'notes', label: 'Voice Memos', icon: FileText },
    { id: 'chat', label: 'AI Chat Panel', icon: MessageSquare },
    { id: 'assignments', label: 'Assignments', icon: CheckSquare },
  ];

  return (
    <aside className="glass-panel" style={{
      width: 'var(--sidebar-width)',
      height: 'calc(100vh - 40px)',
      position: 'fixed',
      left: '20px',
      top: '20px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '24px',
      zIndex: 100,
      borderRight: '1px solid var(--panel-border)'
    }}>
      {/* Brand Logo */}
      <div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '40px'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
            padding: '10px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px var(--primary-glow)'
          }}>
            <Mic size={22} color="#fff" />
          </div>
          <div>
            <h2 style={{ 
              fontSize: '1.25rem', 
              color: '#fff',
              fontFamily: 'var(--font-display)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              AuraVoice <Sparkles size={14} color="var(--secondary)" className="glow-spin-purple" />
            </h2>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>AI Voice Workspace</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  border: 'none',
                  background: isActive ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  width: '100%',
                  textAlign: 'left',
                  fontSize: '0.95rem',
                  fontWeight: isActive ? '600' : '400',
                  borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
                  transition: 'var(--transition-smooth)'
                }}
              >
                <Icon size={18} color={isActive ? 'var(--primary)' : 'var(--text-muted)'} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Section / Logout */}
      <div style={{
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        paddingTop: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}>
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img 
              src={user.avatar || "https://api.dicebear.com/7.x/bottts/svg?seed=Aura"} 
              alt="Avatar" 
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)'
              }}
            />
            <div style={{ overflow: 'hidden' }}>
              <h4 style={{ fontSize: '0.85rem', color: '#fff', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {user.username}
              </h4>
              <span style={{ 
                fontSize: '0.7rem', 
                color: 'var(--secondary)', 
                background: 'rgba(6, 182, 212, 0.1)', 
                padding: '2px 6px', 
                borderRadius: '4px',
                display: 'inline-block',
                marginTop: '2px'
              }}>
                {user.role}
              </span>
            </div>
          </div>
        )}

        <button
          onClick={onLogout}
          className="btn-glass"
          style={{
            width: '100%',
            justifyContent: 'center',
            padding: '10px',
            fontSize: '0.85rem'
          }}
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </aside>
  );
}
