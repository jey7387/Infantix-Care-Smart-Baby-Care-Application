import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Send, MessageCircle, ExternalLink, ArrowLeft, AlertCircle } from 'lucide-react';
import { useBaby } from '../context/BabyContext';
import { aiService } from '../services/aiService';
import PageHeader from '../components/PageHeader';
import GlassCard from '../components/GlassCard';

const Guide = () => {
  const navigate = useNavigate();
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
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-text-secondary hover:text-text-primary mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Home</span>
        </button>

        <PageHeader
          title="Parent Guide"
          subtitle={`AI-powered guidance for ${selectedBaby.name}`}
        />

        <GlassCard className="mb-6">
          <h3 className="text-sm font-medium text-text-primary mb-3">Suggested Questions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {suggestedQuestions.map((suggested) => (
              <button
                key={suggested}
                onClick={() => setQuestion(suggested)}
                className="text-left p-2.5 rounded-md bg-background-light border border-border hover:border-border-light transition-colors text-sm text-text-primary"
              >
                {suggested}
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="mb-6">
          <div className="flex items-center space-x-2 mb-3">
            <MessageCircle className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-medium text-text-primary">Ask a Question</h3>
          </div>
          <form onSubmit={handleSubmit} className="flex space-x-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about feeding, sleep, diapers, or anything else..."
              className="input-field flex-1"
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

        {history.length > 0 && (
          <div className="space-y-3 mb-6">
            {history.map((item, index) => (
              <div key={index} className="space-y-3">
                <GlassCard>
                  <p className="text-sm text-text-primary font-medium mb-2">Q: {item.question}</p>
                  <p className="text-sm text-text-secondary whitespace-pre-wrap">{item.answer}</p>
                </GlassCard>
                {item.articles && item.articles.length > 0 && (
                  <GlassCard>
                    <h4 className="text-xs font-medium text-text-primary mb-2">Helpful Resources</h4>
                    <div className="space-y-1.5">
                      {item.articles.map((article, articleIndex) => (
                        <a
                          key={articleIndex}
                          href={article.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center space-x-2 p-2 rounded-md bg-background-light border border-border hover:border-border-light transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-primary" />
                          <div>
                            <p className="text-xs text-text-primary">{article.title}</p>
                            <p className="text-xs text-text-muted">{article.source}</p>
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

        <GlassCard className="border-accent-warning/30">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-4 h-4 text-accent-warning flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-accent-warning font-medium mb-1">Medical Disclaimer</p>
              <p className="text-xs text-text-secondary">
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