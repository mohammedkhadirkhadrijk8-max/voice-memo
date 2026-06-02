import React, { useState, useRef, useEffect } from 'react';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { Mic, Square, Trash2, Save, Tags, AlertCircle, Sparkles } from 'lucide-react';

export default function VoiceRecorder({ onSaveMemo }) {
  const canvasRef = useRef(null);
  const {
    isRecording,
    durationFormatted,
    audioUrl,
    transcript,
    mockMode,
    startRecording,
    stopRecording
  } = useVoiceRecorder();

  const [title, setTitle] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [saveStatus, setSaveStatus] = useState('');

  // Handle canvas ref tracking when recording starts
  const handleToggleRecord = async () => {
    if (isRecording) {
      stopRecording();
    } else {
      setSaveStatus('');
      await startRecording(canvasRef);
    }
  };

  const handleSave = () => {
    if (!transcript) return;
    
    // Parse tags
    const tags = tagInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    onSaveMemo({
      title: title || `Audio Note (${new Date().toLocaleDateString()})`,
      transcript,
      duration: durationFormatted,
      tags: tags.length ? tags : ['Voice Recording']
    });

    // Reset fields
    setTitle('');
    setTagInput('');
    setSaveStatus('success');
    
    setTimeout(() => {
      setSaveStatus('');
    }, 3000);
  };

  return (
    <div className="glass-panel" style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            AuraVoice Recorder <Sparkles size={16} color="var(--primary)" />
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Speak freely. Aura extracts transcripts, actionable tasks, and tags automatically.
          </p>
        </div>

        {isRecording && (
          <span style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '8px', 
            background: 'rgba(239, 68, 68, 0.1)', 
            border: '1px solid rgba(239, 68, 68, 0.2)',
            padding: '6px 12px',
            borderRadius: '8px',
            color: 'var(--danger)',
            fontSize: '0.85rem',
            fontWeight: '600'
          }}>
            <span className="pulse-recording" style={{ width: '8px', height: '8px', background: 'var(--danger)', borderRadius: '50%' }} />
            {durationFormatted}
          </span>
        )}
      </div>

      {/* Stunning Canvas visualizer container */}
      <div style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', height: '140px', background: 'rgba(13, 11, 26, 0.4)' }}>
        <canvas 
          ref={canvasRef} 
          width={600} 
          height={140} 
          style={{ width: '100%', height: '140px', display: 'block' }}
        />
        {!isRecording && !audioUrl && (
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: '8px',
            color: 'var(--text-muted)',
            fontSize: '0.9rem'
          }}>
            <Mic size={28} style={{ color: 'rgba(255,255,255,0.15)' }} />
            <span>Ready to capture voice input</span>
          </div>
        )}
      </div>

      {/* Microphone Status Notice (if offline fallback active) */}
      {mockMode && isRecording && (
        <div style={{
          display: 'flex',
          gap: '8px',
          background: 'rgba(6, 182, 212, 0.08)',
          border: '1px solid rgba(6, 182, 212, 0.15)',
          padding: '10px 14px',
          borderRadius: '10px',
          color: 'var(--secondary)',
          fontSize: '0.8rem'
        }}>
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>Using Simulated Voice Engine. The visualizer and speech-to-text transcription are running flawlessly in demo mode.</span>
        </div>
      )}

      {/* Control Buttons */}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
        <button
          onClick={handleToggleRecord}
          className={isRecording ? 'btn-secondary' : 'btn-primary'}
          style={{
            minWidth: '180px',
            justifyContent: 'center',
            background: isRecording ? 'linear-gradient(135deg, var(--accent) 0%, #be185d 100%)' : undefined,
            boxShadow: isRecording ? '0 4px 14px var(--accent-glow)' : undefined
          }}
        >
          {isRecording ? (
            <>
              <Square size={16} fill="#fff" /> Stop Capturing
            </>
          ) : (
            <>
              <Mic size={16} /> Start Recording
            </>
          )}
        </button>
      </div>

      {/* Form Fields after recording completes */}
      {transcript && !isRecording && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          paddingTop: '20px',
          animation: 'fadeIn 0.4s ease-out'
        }}>
          <h3 style={{ fontSize: '1rem', color: '#fff' }}>Configure Voice Memo Metadata</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Title</label>
              <input 
                type="text" 
                className="glass-input" 
                placeholder="e.g. Chemistry Lecture notes" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                Tags <span style={{ fontSize: '0.7rem' }}>(comma-separated)</span>
              </label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  className="glass-input" 
                  placeholder="e.g. Biology, Exam1, Draft" 
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Transcript preview prior to save */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255,255,255,0.04)',
            padding: '16px',
            borderRadius: '10px'
          }}>
            <h4 style={{ fontSize: '0.8rem', color: 'var(--secondary)', marginBottom: '6px' }}>Generated Voice Transcript</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontStyle: 'italic', lineHeight: '1.5' }}>
              "{transcript}"
            </p>
          </div>

          {/* Save / Discard Actions */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button 
              onClick={handleSave} 
              className="btn-secondary"
              style={{ padding: '10px 20px', fontSize: '0.9rem' }}
            >
              <Save size={16} /> Save Voice Memo
            </button>
          </div>
        </div>
      )}

      {saveStatus === 'success' && (
        <div style={{
          textAlign: 'center',
          color: 'var(--success)',
          fontSize: '0.85rem',
          background: 'rgba(16, 185, 129, 0.08)',
          border: '1px solid rgba(16, 185, 129, 0.15)',
          padding: '10px',
          borderRadius: '8px'
        }}>
          🎉 Voice Memo successfully stored! AI has automatically extracted actionable study tasks.
        </div>
      )}
    </div>
  );
}
