import React, { useState } from 'react';
import { Search, Sparkles, Filter, ListCollapse } from 'lucide-react';
import NoteCard from '../components/NoteCard';
import VoiceRecorder from '../components/VoiceRecorder';

export default function Notes({ memos = [], onSaveMemo, onDeleteMemo, onSelectForChat }) {
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('');

  // Collect all unique tags for filtering
  const allTags = Array.from(
    new Set(memos.flatMap(m => m.tags || []))
  );

  const filteredMemos = memos.filter(memo => {
    const matchesSearch = memo.title.toLowerCase().includes(search.toLowerCase()) || 
                          memo.transcript.toLowerCase().includes(search.toLowerCase());
    const matchesTag = selectedTag ? memo.tags.includes(selectedTag) : true;
    return matchesSearch && matchesTag;
  });

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '30px', alignItems: 'flex-start' }}>
      
      {/* Left side: Voice recorder panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', position: 'sticky', top: '30px' }}>
        <VoiceRecorder onSaveMemo={onSaveMemo} />
        
        {/* Dynamic Tag Filters Panel */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1rem', color: '#fff', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Filter size={16} color="var(--primary)" /> Tag Repositories
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button 
              onClick={() => setSelectedTag('')}
              className="btn-glass"
              style={{
                padding: '6px 12px',
                fontSize: '0.75rem',
                borderRadius: '8px',
                background: selectedTag === '' ? 'var(--primary)' : undefined,
                color: selectedTag === '' ? '#fff' : undefined,
                border: 'none'
              }}
            >
              All Tags
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className="btn-glass"
                style={{
                  padding: '6px 12px',
                  fontSize: '0.75rem',
                  borderRadius: '8px',
                  background: selectedTag === tag ? 'var(--primary)' : undefined,
                  color: selectedTag === tag ? '#fff' : undefined,
                  border: 'none'
                }}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right side: Search & Memo cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Search Panel bar */}
        <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Search size={18} color="var(--text-muted)" style={{ marginLeft: '4px' }} />
          <input
            type="text"
            className="glass-input"
            placeholder="Search words in transcripts, titles, or tags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ border: 'none', background: 'transparent', padding: '4px 8px' }}
          />
        </div>

        {/* Card Lists */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {filteredMemos.length === 0 ? (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No recordings found matching your query. Record a new memo or reset the filters.
            </div>
          ) : (
            filteredMemos.map((memo) => (
              <NoteCard
                key={memo.id}
                memo={memo}
                onDelete={onDeleteMemo}
                onSelectForChat={onSelectForChat}
              />
            ))
          )}
        </div>
      </div>

    </div>
  );
}
