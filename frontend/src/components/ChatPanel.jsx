import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, MessageSquare, Bot, ArrowRight, User } from 'lucide-react';
import { api } from '../services/api';

export default function ChatPanel({ memos = [], selectedMemoId, onSelectMemo }) {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hi! Select any Voice Memo above, and I can summarize it, extract homework/tasks, or answer deep questions directly from your verbal transcripts.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  // Auto scroll to bottom when messages list changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const activeMemo = memos.find(m => m.id === selectedMemoId);

  const handleSend = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    if (!selectedMemoId) {
      setMessages(prev => [
        ...prev,
        { role: 'user', text },
        { role: 'assistant', text: '⚠️ Please select a specific Voice Memo context from the dropdown above to converse with Aura AI.' }
      ]);
      setInput('');
      return;
    }

    const newHistory = [...messages, { role: 'user', text }];
    setMessages(newHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await api.askAI(selectedMemoId, text, newHistory);
      setMessages(prev => [...prev, { role: 'assistant', text: response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Apologies, my neural link had an interruption. Let\'s try that again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestion = (promptText) => {
    handleSend(promptText);
  };

  return (
    <div className="glass-panel" style={{
      height: '600px',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    }}>
      {/* Context Selection Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        background: 'rgba(255, 255, 255, 0.01)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Bot size={18} color="var(--primary)" />
          <span style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 600 }}>Active Workspace Context</span>
        </div>

        <select
          value={selectedMemoId || ''}
          onChange={(e) => onSelectMemo(e.target.value)}
          className="glass-input"
          style={{
            width: '260px',
            padding: '8px 12px',
            fontSize: '0.85rem',
            background: 'var(--bg-main)',
            cursor: 'pointer'
          }}
        >
          <option value="" disabled>-- Select a Recording --</option>
          {memos.map(m => (
            <option key={m.id} value={m.id}>{m.title} ({m.duration})</option>
          ))}
        </select>
      </div>

      {/* Message List Area */}
      <div style={{
        flexGrow: 1,
        padding: '20px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}>
        {messages.map((msg, index) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={index}
              style={{
                display: 'flex',
                justifyContent: isUser ? 'flex-end' : 'flex-start',
                alignItems: 'flex-start',
                gap: '10px'
              }}
            >
              {!isUser && (
                <div style={{
                  background: 'rgba(139, 92, 246, 0.1)',
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Sparkles size={14} color="var(--primary)" />
                </div>
              )}

              <div
                style={{
                  maxWidth: '75%',
                  padding: '12px 16px',
                  borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  background: isUser ? 'linear-gradient(135deg, var(--primary) 0%, #6d28d9 100%)' : 'rgba(255, 255, 255, 0.03)',
                  border: isUser ? 'none' : '1px solid rgba(255, 255, 255, 0.05)',
                  boxShadow: isUser ? '0 4px 12px var(--primary-glow)' : 'none',
                  fontSize: '0.9rem',
                  lineHeight: '1.5',
                  color: isUser ? '#fff' : 'var(--text-primary)',
                  whiteSpace: 'pre-line'
                }}
              >
                {msg.text}
              </div>

              {isUser && (
                <div style={{
                  background: 'rgba(6, 182, 212, 0.1)',
                  border: '1px solid rgba(6, 182, 212, 0.2)',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <User size={14} color="var(--secondary)" />
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <div style={{
              background: 'rgba(139, 92, 246, 0.1)',
              border: '1px solid rgba(139, 92, 246, 0.2)',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Sparkles size={14} color="var(--primary)" className="glow-spin-purple" />
            </div>
            <div style={{
              background: 'rgba(255, 255, 255, 0.03)',
              padding: '12px 16px',
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              fontSize: '0.85rem',
              color: 'var(--text-muted)'
            }}>
              Aura AI is studying transcript records...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggested Quick Prompts */}
      {selectedMemoId && (
        <div style={{
          padding: '10px 20px',
          display: 'flex',
          gap: '8px',
          flexWrap: 'wrap',
          background: 'rgba(0,0,0,0.1)',
          borderTop: '1px solid rgba(255,255,255,0.03)'
        }}>
          <button 
            onClick={() => handleSuggestion('Summarize the voice recording')}
            className="btn-glass"
            style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '20px' }}
          >
            Summarize Memos
          </button>
          <button 
            onClick={() => handleSuggestion('Extract all key todo tasks')}
            className="btn-glass"
            style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '20px' }}
          >
            Extract Assignments
          </button>
          <button 
            onClick={() => handleSuggestion('Give me the full transcripts details')}
            className="btn-glass"
            style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '20px' }}
          >
            Show Transcripts
          </button>
        </div>
      )}

      {/* Bottom input area */}
      <form
        onSubmit={(e) => { e.preventDefault(); handleSend(); }}
        style={{
          padding: '16px 20px',
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          display: 'flex',
          gap: '12px',
          background: 'rgba(255, 255, 255, 0.01)'
        }}
      >
        <input
          type="text"
          className="glass-input"
          placeholder={activeMemo ? `Ask about "${activeMemo.title}"...` : 'Select a recording context first...'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          type="submit"
          className="btn-primary"
          style={{ padding: '12px', borderRadius: '10px', flexShrink: 0 }}
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
