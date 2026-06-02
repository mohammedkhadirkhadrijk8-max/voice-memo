import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  Trash2, 
  MessageSquare, 
  Calendar, 
  Clock, 
  ChevronDown, 
  ChevronUp, 
  Sparkles,
  CheckCircle2
} from 'lucide-react';

export default function NoteCard({ memo, onDelete, onSelectForChat }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [progress, setProgress] = useState(0);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
    if (!isPlaying) {
      // Simulate progress bar updating
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            setIsPlaying(false);
            clearInterval(interval);
            return 0;
          }
          return prev + 5;
        });
      }, 250);
    }
  };

  const formatDate = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <article className="glass-panel" style={{
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Top section: Title and Action Buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
        <div>
          <h3 style={{ fontSize: '1.2rem', color: '#fff', fontWeight: '600' }}>
            {memo.title}
          </h3>
          <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginTop: '6px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Calendar size={12} />
              {formatDate(memo.createdAt)}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Clock size={12} />
              {memo.duration}
            </span>
          </div>
        </div>

        {/* Buttons right */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            onClick={() => onSelectForChat(memo.id)}
            className="btn-glass"
            style={{ padding: '8px 12px', fontSize: '0.8rem', gap: '6px' }}
            title="Chat with AI"
          >
            <MessageSquare size={14} color="var(--secondary)" />
            AI Chat
          </button>
          <button 
            onClick={() => onDelete(memo.id)}
            className="btn-glass"
            style={{ 
              padding: '8px 12px', 
              fontSize: '0.8rem', 
              borderColor: 'rgba(239, 68, 68, 0.2)' 
            }}
            title="Delete Recording"
          >
            <Trash2 size={14} color="var(--danger)" />
          </button>
        </div>
      </div>

      {/* Tags Row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {memo.tags && memo.tags.map((tag, idx) => (
          <span 
            key={idx} 
            style={{
              fontSize: '0.75rem',
              color: '#fff',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              padding: '2px 8px',
              borderRadius: '6px',
              fontWeight: 500
            }}
          >
            #{tag}
          </span>
        ))}
      </div>

      {/* Audio Player bar emulation */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.03)',
        borderRadius: '12px',
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        border: '1px solid rgba(255,255,255,0.04)'
      }}>
        <button 
          onClick={togglePlay}
          style={{
            background: isPlaying ? 'var(--accent)' : 'var(--primary)',
            color: '#fff',
            border: 'none',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'var(--transition-smooth)',
            boxShadow: isPlaying ? '0 0 10px var(--accent-glow)' : '0 0 10px var(--primary-glow)'
          }}
        >
          {isPlaying ? <Pause size={14} fill="#fff" /> : <Play size={14} fill="#fff" style={{ marginLeft: '2px' }} />}
        </button>

        {/* Progress simulator */}
        <div style={{ flexGrow: 1 }}>
          <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', position: 'relative' }}>
            <div style={{ 
              position: 'absolute', 
              left: 0, 
              top: 0, 
              height: '100%', 
              width: `${progress}%`, 
              background: 'var(--secondary)', 
              borderRadius: '2px',
              transition: 'width 0.25s linear'
            }} />
          </div>
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {isPlaying ? 'Playing' : 'Idle'}
        </span>
      </div>

      {/* Extracted Tasks Count Preview */}
      {memo.assignments && memo.assignments.length > 0 && (
        <div style={{ 
          fontSize: '0.8rem', 
          color: 'var(--success)', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '6px',
          background: 'rgba(16, 185, 129, 0.08)',
          padding: '6px 12px',
          borderRadius: '8px',
          border: '1px solid rgba(16, 185, 129, 0.12)'
        }}>
          <CheckCircle2 size={13} />
          {memo.assignments.filter(a => a.done).length} / {memo.assignments.length} Tasks Complete
        </div>
      )}

      {/* Expand / Collapse Details Button */}
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--primary)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          fontSize: '0.85rem',
          fontWeight: 600,
          marginTop: '4px',
          alignSelf: 'flex-start'
        }}
      >
        {isExpanded ? (
          <>Hide AI Summary & Transcript <ChevronUp size={16} /></>
        ) : (
          <>View AI Summary & Transcript <ChevronDown size={16} /></>
        )}
      </button>

      {/* Expanded Transcript & Summary */}
      {isExpanded && (
        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.06)',
          paddingTop: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          animation: 'fadeIn 0.3s ease-out'
        }}>
          {/* Summary Box */}
          <div style={{
            background: 'rgba(139, 92, 246, 0.05)',
            border: '1px solid rgba(139, 92, 246, 0.1)',
            padding: '14px',
            borderRadius: '10px'
          }}>
            <h4 style={{ 
              fontSize: '0.85rem', 
              color: 'var(--primary)', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px', 
              marginBottom: '6px' 
            }}>
              <Sparkles size={14} /> AI Executive Summary
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>
              {memo.summary}
            </p>
          </div>

          {/* Transcript Box */}
          <div>
            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Transcript</h4>
            <p style={{ 
              fontSize: '0.85rem', 
              color: 'var(--text-primary)', 
              lineHeight: '1.5',
              background: 'rgba(255,255,255,0.02)',
              padding: '12px',
              borderRadius: '10px',
              border: '1px solid rgba(255,255,255,0.04)',
              maxHeight: '150px',
              overflowY: 'auto'
            }}>
              "{memo.transcript}"
            </p>
          </div>
        </div>
      )}
    </article>
  );
}
