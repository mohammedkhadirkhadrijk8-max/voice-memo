import React from 'react';
import { Sparkles, Mic, FileText, CheckCircle2, Clock, Brain, ArrowRight } from 'lucide-react';
import NoteCard from '../components/NoteCard';
import VoiceRecorder from '../components/VoiceRecorder';

export default function Dashboard({ memos = [], user, onSaveMemo, onDeleteMemo, onSelectForChat, setActiveTab }) {
  // Calculations
  const memoCount = memos.length;
  const totalTasks = memos.reduce((acc, m) => acc + (m.assignments ? m.assignments.length : 0), 0);
  const completedTasks = memos.reduce((acc, m) => acc + (m.assignments ? m.assignments.filter(t => t.done).length : 0), 0);
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      {/* Premium Welcome Banner */}
      <div className="glass-panel" style={{
        padding: '30px',
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(6, 182, 212, 0.1) 100%)',
        border: '1px solid rgba(139, 92, 246, 0.15)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <span style={{
            fontSize: '0.75rem',
            color: 'var(--secondary)',
            background: 'rgba(6, 182, 212, 0.1)',
            padding: '4px 10px',
            borderRadius: '20px',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            SYSTEM ACTIVE
          </span>
          <h2 style={{ fontSize: '1.75rem', color: '#fff', marginTop: '10px', fontFamily: 'var(--font-display)' }}>
            Welcome Back, {user ? user.username : 'Alex'}!
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '6px', maxWidth: '520px' }}>
            Your voice repository has parsed all lecture and standup meetings. AI extracted study assignments, code feedback points, and is ready for cognitive conversation.
          </p>
        </div>

        <button 
          onClick={() => setActiveTab('notes')}
          className="btn-primary"
          style={{ gap: '8px' }}
        >
          Capture Voice Memo
          <ArrowRight size={16} />
        </button>
      </div>

      {/* Grid Status Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        {/* Metric 1 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(139, 92, 246, 0.1)', padding: '12px', borderRadius: '12px' }}>
            <FileText size={24} color="var(--primary)" />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Transcribed Memos</span>
            <strong style={{ fontSize: '1.8rem', color: '#fff' }}>{memoCount}</strong>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(6, 182, 212, 0.1)', padding: '12px', borderRadius: '12px' }}>
            <CheckCircle2 size={24} color="var(--secondary)" />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Completed Tasks</span>
            <strong style={{ fontSize: '1.8rem', color: '#fff' }}>{completedTasks} / {totalTasks}</strong>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'rgba(236, 72, 153, 0.1)', padding: '12px', borderRadius: '12px' }}>
            <Brain size={24} color="var(--accent)" />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Extraction Accuracy</span>
            <strong style={{ fontSize: '1.8rem', color: '#fff' }}>{completionRate}%</strong>
          </div>
        </div>
      </div>

      {/* Main Workspace Splits */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px', alignItems: 'flex-start' }}>
        
        {/* Left Side: Recorder Embed & Recent Memos */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          <VoiceRecorder onSaveMemo={onSaveMemo} />
          
          <div>
            <h3 style={{ fontSize: '1.2rem', color: '#fff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              Recent Transcriptions <Sparkles size={16} color="var(--secondary)" />
            </h3>
            
            {memos.length === 0 ? (
              <div className="glass-panel" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
                No voice records generated yet. Click "Start Recording" above to begin.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {memos.slice(0, 2).map((memo) => (
                  <NoteCard 
                    key={memo.id} 
                    memo={memo} 
                    onDelete={onDeleteMemo} 
                    onSelectForChat={onSelectForChat} 
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Smart Task Tracker Preview */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', color: '#fff' }}>Task Quick-Board</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Checklist of tasks parsed from your transcripts.
            </p>
          </div>

          {totalTasks === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No tasks found. Record voice notes detailing study steps like "I need to review slides" to auto-extract items.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {memos.flatMap(m => m.assignments.map(a => ({ ...a, memoTitle: m.title, memoId: m.id }))).slice(0, 5).map((task) => (
                <div 
                  key={task.id} 
                  style={{
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.04)',
                    borderRadius: '10px',
                    padding: '12px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    opacity: task.done ? 0.6 : 1
                  }}
                >
                  <input 
                    type="checkbox" 
                    checked={task.done} 
                    readOnly
                    style={{ marginTop: '3px', accentColor: 'var(--primary)' }}
                  />
                  <div>
                    <span style={{ 
                      display: 'block', 
                      fontSize: '0.85rem', 
                      color: '#fff',
                      textDecoration: task.done ? 'line-through' : 'none'
                    }}>
                      {task.text}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px', display: 'block' }}>
                      Ref: {task.memoTitle}
                    </span>
                  </div>
                </div>
              ))}
              
              <button 
                onClick={() => setActiveTab('assignments')}
                className="btn-glass"
                style={{ width: '100%', justifyContent: 'center', fontSize: '0.8rem' }}
              >
                Go to Assignments Center
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
