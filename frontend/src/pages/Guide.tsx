import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Send, MessageCircle, ExternalLink } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import { aiService } from '../services/aiService';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';
import { AlertCircle } from 'lucide-react';

const Guide = () => {
  const { selectedBaby } = useBaby();
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState<Array<{ question: string; answer: string; articles?: Array<{ title: string; source: string; url: string }> }>>([]);

  const askMutation = useMutation({
    mutationFn: (q: string) => selectedBaby ? aiService.askGuide(selectedBaby.id, q) : Promise.reject(),
    onSuccess: (data, question) => {
      setHistory([...history, { question, answer: data.answer, articles: data.articles }]);
      setQuestion('');
    },
  });

  const suggestedQuestions = [
    'Is my baby feeding enough?',
    'Why does my baby wake often at night?',
    'How many diapers are normal per day?',
    'When should I introduce solids?',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim() && selectedBaby) {
      askMutation.mutate(question);
    }
  };

  if (!selectedBaby) {
    return (
      <div className="pt-20 px-4">
        <PageHeader title="Parent Guide" subtitle="Select a baby profile to get guidance" />
      </div>
    );
  }

  return (
    <div className="pt-20 px-4 pb-8">
      <div className="max-w-4xl mx-auto">
        <PageHeader
          title="Parent Guide"
          subtitle={`AI-powered guidance for ${selectedBaby.name}`}
        />

        {/* Suggested Questions */}
        <GlassCard className="mb-8">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Suggested Questions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {suggestedQuestions.map((suggested) => (
              <button
                key={suggested}
                onClick={() => setQuestion(suggested)}
                className="text-left p-3 rounded-lg bg-background-light/50 border border-primary/20 hover:border-primary/50 transition-colors text-text-primary"
              >
                {suggested}
              </button>
            ))}
          </div>
        </GlassCard>

        {/* Chat Interface */}
        <GlassCard className="mb-8">
          <div className="flex items-center space-x-2 mb-4">
            <MessageCircle className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-text-primary">Ask a Question</h3>
          </div>
          <form onSubmit={handleSubmit} className="flex space-x-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about feeding, sleep, diapers, or anything else..."
              className="flex-1 px-4 py-2 bg-background-light/50 border border-primary/30 rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <button
              type="submit"
              disabled={!question.trim() || askMutation.isPending}
              className="glass-button flex items-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>{askMutation.isPending ? 'Asking...' : 'Ask'}</span>
            </button>
          </form>
        </GlassCard>

        {/* History */}
        {history.length > 0 && (
          <div className="space-y-4 mb-8">
            {history.map((item, index) => (
              <div key={index} className="space-y-4">
                <GlassCard>
                  <p className="text-text-primary font-medium mb-2">Q: {item.question}</p>
                  <p className="text-text-secondary whitespace-pre-wrap">{item.answer}</p>
                </GlassCard>
                {item.articles && item.articles.length > 0 && (
                  <GlassCard className="border-primary/30">
                    <h4 className="text-sm font-semibold text-text-primary mb-2">Helpful Resources</h4>
                    <div className="space-y-2">
                      {item.articles.map((article, articleIndex) => (
                        <a
                          key={articleIndex}
                          href={article.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center space-x-2 p-2 rounded-lg bg-background-light/50 hover:bg-background-light transition-colors"
                        >
                          <ExternalLink className="w-4 h-4 text-primary" />
                          <div>
                            <p className="text-sm text-text-primary">{article.title}</p>
                            <p className="text-xs text-text-secondary">{article.source}</p>
                          </div>
                        </a>
                      ))}
                    </div>
                  </GlassCard>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Disclaimer */}
        <GlassCard className="border-amber-500/30">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-amber-400 font-medium mb-1">Medical Disclaimer</p>
              <p className="text-sm text-text-secondary">
                Information here does not replace medical advice. Please consult your pediatrician for specific concerns.
              </p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Guide;

