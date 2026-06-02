import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Notes from './pages/Notes';
import Chat from './pages/Chat';
import Assignments from './pages/Assignments';
import Login from './pages/Login';
import { useAuth } from './hooks/useAuth';
import { api } from './services/api';

export default function App() {
  const { user, token, loading, login, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [memos, setMemos] = useState([]);
  const [selectedMemoId, setSelectedMemoId] = useState('');

  // Fetch initial memos list from API service
  useEffect(() => {
    async function loadData() {
      if (user) {
        const list = await api.getMemos();
        setMemos(list);
        if (list.length > 0) {
          setSelectedMemoId(list[0].id);
        }
      }
    }
    loadData();
  }, [user]);

  // Auth logins
  const handleLogin = async (username, password) => {
    await login(username, password);
  };

  // Memo Actions
  const handleSaveMemo = async (memoPayload) => {
    const { title, transcript, duration, tags } = memoPayload;
    const newMemo = await api.createMemo(title, transcript, duration, tags);
    
    setMemos(prev => [newMemo, ...prev]);
    setSelectedMemoId(newMemo.id);
  };

  const handleDeleteMemo = async (id) => {
    const confirmed = window.confirm('Are you sure you want to delete this voice memo and all extracted tasks?');
    if (!confirmed) return;

    await api.deleteMemo(id);
    setMemos(prev => prev.filter(m => m.id !== id));
    
    if (selectedMemoId === id) {
      const remaining = memos.filter(m => m.id !== id);
      setSelectedMemoId(remaining.length > 0 ? remaining[0].id : '');
    }
  };

  const handleUpdateAssignments = async (memoId, updatedTasks) => {
    await api.updateMemoAssignments(memoId, updatedTasks);
    // Refresh memos in state
    setMemos(prev => prev.map(m => {
      if (m.id === memoId) {
        return { ...m, assignments: updatedTasks };
      }
      return m;
    }));
  };

  const handleSelectForChat = (id) => {
    setSelectedMemoId(id);
    setActiveTab('chat');
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px'
      }}>
        <div className="glow-spin-purple" style={{
          width: '50px',
          height: '50px',
          border: '4px solid rgba(139, 92, 246, 0.1)',
          borderTop: '4px solid var(--primary)',
          borderRadius: '50%'
        }} />
        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Initializing Aura cognitive link...</span>
      </div>
    );
  }

  if (!token) {
    return <Login onLoginSuccess={handleLogin} />;
  }

  // Active page selection
  const renderActivePage = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            memos={memos}
            user={user}
            onSaveMemo={handleSaveMemo}
            onDeleteMemo={handleDeleteMemo}
            onSelectForChat={handleSelectForChat}
            setActiveTab={setActiveTab}
          />
        );
      case 'notes':
        return (
          <Notes 
            memos={memos}
            onSaveMemo={handleSaveMemo}
            onDeleteMemo={handleDeleteMemo}
            onSelectForChat={handleSelectForChat}
          />
        );
      case 'chat':
        return (
          <Chat 
            memos={memos}
            selectedMemoId={selectedMemoId}
            onSelectMemo={setSelectedMemoId}
          />
        );
      case 'assignments':
        return (
          <Assignments 
            memos={memos}
            onUpdateAssignments={handleUpdateAssignments}
          />
        );
      default:
        return <div>Tab not implemented.</div>;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', padding: '20px' }}>
      
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        onLogout={logout} 
      />

      {/* Main content viewport */}
      <main style={{
        marginLeft: 'var(--sidebar-width)',
        flexGrow: 1,
        paddingLeft: '32px',
        maxWidth: '1200px',
        width: '100%',
        margin: '0 auto',
        paddingTop: '10px'
      }}>
        <Header activeTab={activeTab} memos={memos} />
        <div style={{ marginTop: '10px' }}>
          {renderActivePage()}
        </div>
      </main>
      
    </div>
  );
}
