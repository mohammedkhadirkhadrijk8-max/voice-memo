import React from 'react';
import ChatPanel from '../components/ChatPanel';
import { Bot, FileText, Calendar, Clock, Sparkles } from 'lucide-react';

export default function Chat({ memos = [], selectedMemoId, onSelectMemo }) {
  const activeMemo = memos.find(m => m.id === selectedMemoId);

  const formatDate = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '30px', alignItems: 'flex-start' }}>
      
      {/* Left panel: Active memo context info card */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '16px' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '600', textTransform: 'uppercase' }}>
            Reference Voice Context
          </span>
          <h2 style={{ fontSize: '1.4rem', color: '#fff', marginTop: '6px' }}>
            {activeMemo ? activeMemo.title : 'No Recording Active'}
          </h2>
          {activeMemo && (
            <div style={{ display: 'flex', gap: '12px', marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={12} /> {formatDate(activeMemo.createdAt)}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={12} /> {activeMemo.duration}
              </span>
            </div>
          )}
        </div>

        {activeMemo ? (
          <>
            {/* Tags preview */}
            <div>
              <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Metadata Tags</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {activeMemo.tags.map((t, i) => (
                  <span 
                    key={i} 
                    style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.04)', padding: '2px 8px', borderRadius: '4px', color: '#fff' }}
                  >
                    #{t}
                  </span>
                ))}
              </div>
            </div>

            {/* Smart Summary Box */}
            <div style={{
              background: 'rgba(139, 92, 246, 0.04)',
              border: '1px solid rgba(139, 92, 246, 0.1)',
              padding: '16px',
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
                <Sparkles size={14} /> Smart AI Summary
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: '1.5' }}>
                {activeMemo.summary}
              </p>
            </div>

            {/* Complete Audio Transcripts preview */}
            <div>
              <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FileText size={14} /> Transcription Content
              </h4>
              <p style={{
                fontSize: '0.85rem',
                color: 'var(--text-primary)',
                lineHeight: '1.5',
                background: 'rgba(255,255,255,0.02)',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.04)',
                maxHeight: '180px',
                overflowY: 'auto'
              }}>
                "{activeMemo.transcript}"
              </p>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 10px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Please select a voice recording from the dropdown on the right side to inspect summaries and query the audio transcripts.
          </div>
        )}
      </div>

      {/* Right panel: Live Chat Panel */}
      <ChatPanel
        memos={memos}
        selectedMemoId={selectedMemoId}
        onSelectMemo={onSelectMemo}
      />

    </div>
  );
}
