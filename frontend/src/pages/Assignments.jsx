import React, { useState } from 'react';
import { CheckSquare, Square, Calendar, Plus, Tag, Trash2, ArrowRight } from 'lucide-react';

export default function Assignments({ memos = [], onUpdateAssignments }) {
  const [taskText, setTaskText] = useState('');
  const [targetMemoId, setTargetMemoId] = useState(memos[0]?.id || '');
  const [dueDate, setDueDate] = useState('');

  const handleToggleTask = (memoId, taskId) => {
    const memo = memos.find(m => m.id === memoId);
    if (!memo) return;

    const updated = memo.assignments.map(t => {
      if (t.id === taskId) {
        return { ...t, done: !t.done };
      }
      return t;
    });

    onUpdateAssignments(memoId, updated);
  };

  const handleDeleteTask = (memoId, taskId) => {
    const memo = memos.find(m => m.id === memoId);
    if (!memo) return;

    const updated = memo.assignments.filter(t => t.id !== taskId);
    onUpdateAssignments(memoId, updated);
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!taskText.trim() || !targetMemoId) return;

    const memo = memos.find(m => m.id === targetMemoId);
    if (!memo) return;

    const newTask = {
      id: `task-${Date.now()}`,
      text: taskText,
      done: false,
      dueDate: dueDate || new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
    };

    const updated = [...memo.assignments, newTask];
    onUpdateAssignments(targetMemoId, updated);

    // Reset input
    setTaskText('');
    setDueDate('');
  };

  // Compile all tasks across all memos
  const allTasks = memos.flatMap(memo => 
    memo.assignments.map(task => ({
      ...task,
      memoId: memo.id,
      memoTitle: memo.title
    }))
  );

  const pendingTasks = allTasks.filter(t => !t.done);
  const completedTasks = allTasks.filter(t => t.done);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1.2fr', gap: '30px', alignItems: 'flex-start' }}>
      
      {/* Left panel: Task board lists */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        {/* Pending Tasks */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', color: '#fff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            Pending Items ({pendingTasks.length})
          </h3>

          {pendingTasks.length === 0 ? (
            <div style={{ padding: '40px 10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Excellent! No pending assignments or tasks left in the queue.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {pendingTasks.map((task) => (
                <div 
                  key={task.id} 
                  style={{
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.04)',
                    borderRadius: '12px',
                    padding: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <button 
                      onClick={() => handleToggleTask(task.memoId, task.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginTop: '2px' }}
                    >
                      <Square size={20} color="var(--primary)" />
                    </button>
                    <div>
                      <span style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 500 }}>{task.text}</span>
                      <div style={{ display: 'flex', gap: '12px', marginTop: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Calendar size={12} color="var(--secondary)" /> Due: {task.dueDate}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Tag size={12} color="var(--primary)" /> Ref: {task.memoTitle}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => handleDeleteTask(task.memoId, task.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    <Trash2 size={16} color="var(--danger)" style={{ opacity: 0.6 }} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Completed items lists */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', color: '#fff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            Completed Tasks ({completedTasks.length})
          </h3>

          {completedTasks.length === 0 ? (
            <div style={{ padding: '20px 10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Completed action items will show up here.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {completedTasks.map((task) => (
                <div 
                  key={task.id} 
                  style={{
                    background: 'rgba(16, 185, 129, 0.03)',
                    border: '1px solid rgba(16, 185, 129, 0.08)',
                    borderRadius: '12px',
                    padding: '14px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    opacity: 0.75
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <button 
                      onClick={() => handleToggleTask(task.memoId, task.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginTop: '2px' }}
                    >
                      <CheckSquare size={20} color="var(--success)" />
                    </button>
                    <div>
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                        {task.text}
                      </span>
                      <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-dark)', marginTop: '4px' }}>
                        Origin Memo: {task.memoTitle}
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={() => handleDeleteTask(task.memoId, task.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    <Trash2 size={16} color="var(--danger)" style={{ opacity: 0.6 }} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Right panel: Add manual assignment form */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', color: '#fff' }}>Add Custom Task</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Manually bind a homework assignment to any recorded audio transcription context.
          </p>
        </div>

        {memos.length === 0 ? (
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0' }}>
            Create a voice memo first to enable binding tasks.
          </div>
        ) : (
          <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                Task Details
              </label>
              <input 
                type="text" 
                className="glass-input" 
                placeholder="e.g. Draw chemical structures" 
                value={taskText}
                onChange={(e) => setTaskText(e.target.value)}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                Assign to Voice Memo Context
              </label>
              <select
                value={targetMemoId}
                onChange={(e) => setTargetMemoId(e.target.value)}
                className="glass-input"
                style={{ background: 'var(--bg-main)', cursor: 'pointer' }}
                required
              >
                {memos.map(m => (
                  <option key={m.id} value={m.id}>{m.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                Due Date
              </label>
              <input 
                type="date" 
                className="glass-input" 
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                style={{ background: 'rgba(255,255,255,0.03)' }}
              />
            </div>

            <button 
              type="submit" 
              className="btn-primary" 
              style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
            >
              <Plus size={16} /> Save Task
            </button>
          </form>
        )}
      </div>

    </div>
  );
}
