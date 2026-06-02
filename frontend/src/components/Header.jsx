import React from 'react';
import { Sparkles, Calendar, Zap, Award } from 'lucide-react';

export default function Header({ activeTab, memos = [] }) {
  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Personal Space';
      case 'notes':
        return 'Voice Notes & Transcripts';
      case 'chat':
        return 'Aura AI Cognitive Chat';
      case 'assignments':
        return 'Action Item Center';
      default:
        return 'AuraVoice';
    }
  };

  const getSubtext = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Overview of your cognitive voice repository and study tasks.';
      case 'notes':
        return 'Instantly capture voice, dictate ideas, and generate smart tag summaries.';
      case 'chat':
        return 'Query transcripts, ask for explanations, or construct quiz cards from audio records.';
      case 'assignments':
        return 'Auto-extracted checklist of study homework, tasks, and project timelines.';
      default:
        return 'Voice Memos reinvented.';
    }
  };

  // Compute stats
  const totalMemos = memos.length;
  const completedTasks = memos.reduce((acc, m) => {
    return acc + (m.assignments ? m.assignments.filter(t => t.done).length : 0);
  }, 0);
  const totalTasks = memos.reduce((acc, m) => {
    return acc + (m.assignments ? m.assignments.length : 0);
  }, 0);

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <header style={{
      height: 'var(--header-height)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '32px',
      paddingBottom: '20px',
      borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
    }}>
      <div>
        <h1 style={{
          fontSize: '2rem',
          fontWeight: 700,
          background: 'linear-gradient(to right, #ffffff, #c084fc)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontFamily: 'var(--font-display)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          {getHeaderTitle()}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
          {getSubtext()}
        </p>
      </div>

      {/* Analytics Info Row */}
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
        {/* Date */}
        <div className="glass-panel" style={{
          padding: '8px 16px',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '0.85rem',
          color: 'var(--text-muted)'
        }}>
          <Calendar size={14} color="var(--primary)" />
          {formattedDate}
        </div>

        {/* Telemetry Stat Memos */}
        <div className="glass-panel" style={{
          padding: '8px 16px',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '0.85rem'
        }}>
          <Zap size={14} color="var(--secondary)" />
          <span>Memos: <strong style={{ color: 'var(--secondary)' }}>{totalMemos}</strong></span>
        </div>

        {/* Task Completion Pill */}
        {totalTasks > 0 && (
          <div className="glass-panel" style={{
            padding: '8px 16px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.85rem'
          }}>
            <Award size={14} color="var(--accent)" />
            <span>Tasks: <strong style={{ color: 'var(--accent)' }}>{completedTasks}/{totalTasks}</strong></span>
          </div>
        )}
      </div>
    </header>
  );
}
