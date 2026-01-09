import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Mic, Upload, AlertCircle, ArrowLeft } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import { aiService } from '../services/aiService';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import { CryAnalysis } from '../types';

const CryAnalyzer = () => {
  const navigate = useNavigate();
  const { selectedBaby } = useBaby();
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [analysis, setAnalysis] = useState<CryAnalysis | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const analyzeMutation = useMutation({
    mutationFn: ({ babyId, file }: { babyId: string; file: File }) =>
      aiService.analyzeCry(babyId, file),
    onSuccess: (data) => {
      setAnalysis(data.analysis);
    },
  });

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      setIsRecording(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedBaby) {
      setAudioBlob(file);
    }
  };

  const analyzeAudio = () => {
    if (audioBlob && selectedBaby) {
      const file = audioBlob instanceof File ? audioBlob : new File([audioBlob], 'recording.webm', { type: 'audio/webm' });
      analyzeMutation.mutate({ babyId: selectedBaby.id, file });
    }
  };

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-4">
        <PageHeader title="Cry Analyzer" subtitle="Select a baby profile to analyze cries" />
      </div>
    );
  }

  return (
    <div className="pt-20 px-4 pb-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-text-secondary hover:text-text-primary mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Home</span>
        </button>

        <PageHeader title="Cry Analyzer" subtitle={`AI-powered cry analysis for ${selectedBaby.name}`} />

        <GlassCard className="mb-6">
          <h3 className="text-sm font-medium text-text-primary mb-4">Record or Upload Audio</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`p-4 rounded-md border transition-colors flex items-center justify-center space-x-2 ${
                isRecording 
                  ? 'bg-accent-warning/10 border-accent-warning/40 text-accent-warning' 
                  : 'bg-background-light border-border hover:border-border-light text-text-primary'
              }`}
            >
              <Mic className={`w-5 h-5 ${isRecording ? 'animate-pulse' : ''}`} />
              <span className="text-sm font-medium">{isRecording ? 'Stop Recording' : 'Start Recording'}</span>
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-4 rounded-md bg-background-light border border-border hover:border-border-light transition-colors flex items-center justify-center space-x-2"
            >
              <Upload className="w-5 h-5" />
              <span className="text-sm font-medium text-text-primary">Upload Audio</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
          {audioBlob && (
            <div className="mt-4">
              <p className="text-sm text-text-secondary mb-2">Audio ready</p>
              <button
                onClick={analyzeAudio}
                disabled={analyzeMutation.isPending}
                className="glass-button w-full"
              >
                {analyzeMutation.isPending ? 'Analyzing...' : 'Analyze Cry'}
              </button>
            </div>
          )}
        </GlassCard>

        {analysis && (
          <GlassCard className="mb-6">
            <h3 className="text-sm font-medium text-text-primary mb-4">Analysis Result</h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-text-secondary mb-1">Category</p>
                <p className="text-xl font-medium text-primary">{analysis.category}</p>
              </div>
              <div>
                <p className="text-xs text-text-secondary mb-1">Confidence</p>
                <div className="w-full bg-background-light rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full"
                    style={{ width: `${analysis.confidence}%` }}
                  />
                </div>
                <p className="text-xs text-text-secondary mt-1">{analysis.confidence.toFixed(0)}%</p>
              </div>
              <div>
                <p className="text-xs text-text-secondary mb-1">Recommended Action</p>
                <p className="text-sm text-text-primary">{analysis.recommendedAction}</p>
              </div>
            </div>
          </GlassCard>
        )}

        <GlassCard className="border-accent-warning/30">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-4 h-4 text-accent-warning flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-accent-warning font-medium mb-1">Medical Disclaimer</p>
              <p className="text-xs text-text-secondary">
                This analysis is for guidance only and not a medical diagnosis. Please consult your pediatrician for medical concerns.
              </p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default CryAnalyzer;