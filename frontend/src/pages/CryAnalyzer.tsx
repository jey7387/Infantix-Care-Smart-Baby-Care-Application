import { useState, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Mic, Upload, AlertCircle } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import { aiService } from '../services/aiService';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import { CryAnalysis } from '../types';

const CryAnalyzer = () => {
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
        <PageHeader title="Cry Analyzer" subtitle={`AI-powered cry analysis for ${selectedBaby.name}`} />

        {/* Recording/Upload */}
        <GlassCard className="mb-8">
          <h3 className="text-lg font-semibold text-text-primary mb-6">Record or Upload Audio</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`glass-button flex items-center justify-center space-x-2 py-6 ${
                isRecording ? 'bg-amber-500/20 border-amber-500/50' : ''
              }`}
            >
              <Mic className={`w-6 h-6 ${isRecording ? 'animate-pulse' : ''}`} />
              <span>{isRecording ? 'Stop Recording' : 'Start Recording'}</span>
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="glass-button flex items-center justify-center space-x-2 py-6"
            >
              <Upload className="w-6 h-6" />
              <span>Upload Audio</span>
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
              <p className="text-text-secondary mb-2">Audio ready</p>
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

        {/* Analysis Result */}
        {analysis && (
          <GlassCard className="mb-8">
            <h3 className="text-lg font-semibold text-text-primary mb-4">Analysis Result</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-text-secondary mb-1">Category</p>
                <p className="text-2xl font-bold text-primary">{analysis.category}</p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-1">Confidence</p>
                <div className="w-full bg-background-light/50 rounded-full h-4">
                  <div
                    className="bg-primary h-4 rounded-full"
                    style={{ width: `${analysis.confidence}%` }}
                  />
                </div>
                <p className="text-sm text-text-secondary mt-1">{analysis.confidence.toFixed(0)}%</p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-2">Recommended Action</p>
                <p className="text-text-primary">{analysis.recommendedAction}</p>
              </div>
            </div>
          </GlassCard>
        )}

        {/* Disclaimer */}
        <GlassCard className="border-amber-500/30">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-amber-400 font-medium mb-1">Medical Disclaimer</p>
              <p className="text-sm text-text-secondary">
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

