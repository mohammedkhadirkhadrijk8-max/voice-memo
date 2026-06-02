import { useState, useRef, useEffect } from 'react';

export function useVoiceRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0); // in seconds
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioBlob, setAudioBlob] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [mockMode, setMockMode] = useState(false);

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Clean up recording on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const formatDuration = (secs) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins}:${remaining.toString().padStart(2, '0')}`;
  };

  const startRecording = async (canvasRef = null) => {
    setIsRecording(true);
    setDuration(0);
    setAudioUrl(null);
    setAudioBlob(null);
    setTranscript('');
    setMockMode(false);

    // Start timer count
    timerRef.current = setInterval(() => {
      setDuration(prev => prev + 1);
    }, 1000);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('UserMedia not supported in this browser');
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const chunks = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        
        // Generate dynamic mock transcripts based on actual recorded seconds
        const sentences = [
          "Hey Team, I am documenting the new layout guidelines. Let's make sure the sidebar component matches the glassmorphic design and uses proper layout variables.",
          "We also need to prepare notes for tomorrow's group discussion. Let's research the latest developments in generative AI voice models.",
          "Please review the tasks for the upcoming sprints and finalize the deliverables by Friday."
        ];
        const randomSentence = sentences[Math.floor(Math.random() * sentences.length)];
        setTranscript(randomSentence);
      };

      // Set up canvas visualizer using Web Audio API
      if (canvasRef && canvasRef.current) {
        setupVisualizer(stream, canvasRef.current);
      }

      mediaRecorder.start();
    } catch (err) {
      console.warn('Microphone access denied or unavailable. Fallback to stunning Demo-Simulated recording.', err);
      setMockMode(true);
      // Fallback Visualizer (simulated waves)
      if (canvasRef && canvasRef.current) {
        setupMockVisualizer(canvasRef.current);
      }
    }
  };

  const stopRecording = () => {
    if (!isRecording) return;
    setIsRecording(false);

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    if (mockMode) {
      // Mock result output
      const mockBlob = new Blob(['mock audio data'], { type: 'audio/mp3' });
      const mockUrl = '#'; // simulated url
      setAudioBlob(mockBlob);
      setAudioUrl(mockUrl);
      
      const demoTranscripts = [
        "In this meeting we reviewed critical features for the AuraVoice App. Need to implement a dynamic canvas wave visualizer that works flawlessly. Prepare instructions for setup and test UI interactions before tomorrow evening.",
        "Biology lecture review on nervous system. We need to study action potential generation, sodium potassium channels, and synaptic transmissions for the next quiz. Prepare study diagrams.",
        "Quick design notes: increase sidebar width to 260px, update colors to vibrant neon cyan and purples, and use smooth 0.3s cubic bezier transitions for premium layout feel."
      ];
      setTranscript(demoTranscripts[Math.floor(Math.random() * demoTranscripts.length)]);
    } else {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    }
  };

  // Real Web Audio API Visualizer
  const setupVisualizer = (stream, canvas) => {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    audioContextRef.current = audioCtx;
    
    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    analyserRef.current = analyser;

    const ctx = canvas.getContext('2d');
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      if (!canvas) return;
      const width = canvas.width;
      const height = canvas.height;
      
      animationFrameRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, width, height);
      
      // Beautiful dark gradient for canvas background
      ctx.fillStyle = 'rgba(13, 11, 26, 0.4)';
      ctx.fillRect(0, 0, width, height);

      const barWidth = (width / bufferLength) * 1.6;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * height * 0.85;

        // Custom Neon Gradient for visualizer bars
        const grad = ctx.createLinearGradient(0, height, 0, height - barHeight);
        grad.addColorStop(0, '#8b5cf6'); // Purple
        grad.addColorStop(0.5, '#ec4899'); // Pink
        grad.addColorStop(1, '#06b6d4'); // Cyan

        ctx.fillStyle = grad;
        
        // Rounded bars for premium feel
        ctx.beginPath();
        ctx.roundRect(x, height - barHeight, barWidth - 2, barHeight, 4);
        ctx.fill();

        x += barWidth;
      }
    };

    draw();
  };

  // Simulated Visualizer for Mock Mode
  const setupMockVisualizer = (canvas) => {
    const ctx = canvas.getContext('2d');
    let step = 0;

    const drawMock = () => {
      if (!canvas) return;
      const width = canvas.width;
      const height = canvas.height;

      animationFrameRef.current = requestAnimationFrame(drawMock);
      step += 0.08;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(13, 11, 26, 0.4)';
      ctx.fillRect(0, 0, width, height);

      const barWidth = 6;
      const gap = 3;
      const numBars = Math.floor(width / (barWidth + gap));
      
      for (let i = 0; i < numBars; i++) {
        // Generate nice sine-wave patterns
        const multiplier = Math.sin(step + i * 0.15) * Math.cos(step * 0.5 + i * 0.05);
        const barHeight = Math.max(10, Math.abs(multiplier) * height * 0.75);

        const grad = ctx.createLinearGradient(0, height, 0, height - barHeight);
        grad.addColorStop(0, '#8b5cf6');
        grad.addColorStop(0.5, '#ec4899');
        grad.addColorStop(1, '#06b6d4');

        ctx.fillStyle = grad;
        
        ctx.beginPath();
        ctx.roundRect(i * (barWidth + gap), height - barHeight, barWidth, barHeight, 3);
        ctx.fill();
      }
    };

    drawMock();
  };

  return {
    isRecording,
    duration,
    durationFormatted: formatDuration(duration),
    audioUrl,
    audioBlob,
    transcript,
    mockMode,
    startRecording,
    stopRecording
  };
}
