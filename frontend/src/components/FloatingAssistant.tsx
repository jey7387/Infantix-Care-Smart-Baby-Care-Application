import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { MessageCircle, X, Send, Loader } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBaby } from '../context/BabyContext';
import { aiService } from '../services/aiService';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';

const FloatingAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [conversation, setConversation] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const { selectedBaby } = useBaby();
  const navigate = useNavigate();

  const askMutation = useMutation({
    mutationFn: (msg: string) => aiService.askAssistant(selectedBaby?.id, msg),
    onSuccess: (response) => {
      setConversation([
        ...conversation,
        { role: 'user', content: message },
        { role: 'assistant', content: response.message },
      ]);
      setMessage('');
      
      // Handle navigation if suggested
      if (response.navigation) {
        setTimeout(() => {
          if (confirm(response.navigation!.label + '?')) {
            navigate(response.navigation!.route);
            setIsOpen(false);
          }
        }, 500);
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      askMutation.mutate(message);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-4 md:right-6 w-14 h-14 rounded-full bg-primary/15 border border-primary/60 flex items-center justify-center hover:bg-primary/25 transition-colors z-40 shadow-lg shadow-primary/25"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
      >
        <span className="absolute inline-flex h-full w-full rounded-full bg-primary/20 opacity-60 animate-ping" />
        <MessageCircle className="w-6 h-6 text-primary relative" />
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed bottom-6 right-4 md:right-6 w-[92vw] max-w-md h-[540px] glass-card border border-primary/30 z-50 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-primary/20">
              <div className="flex items-center space-x-2">
                <MessageCircle className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-semibold text-text-primary">Infantix Care+ Assistant</h3>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setConversation([]);
                }}
                className="p-1 rounded-lg hover:bg-background-light/50 transition-colors"
              >
                <X className="w-5 h-5 text-text-secondary" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {conversation.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-text-secondary mb-4">How can I help you today?</p>
                  <div className="space-y-2">
                    <button
                      onClick={() => setMessage('Tell me about feeding patterns')}
                      className="w-full text-left p-2 rounded-lg bg-background-light/50 hover:bg-background-light transition-colors text-sm text-text-primary"
                    >
                      Tell me about feeding patterns
                    </button>
                    <button
                      onClick={() => setMessage('Explain sleep analytics')}
                      className="w-full text-left p-2 rounded-lg bg-background-light/50 hover:bg-background-light transition-colors text-sm text-text-primary"
                    >
                      Explain sleep analytics
                    </button>
                    <button
                      onClick={() => setMessage('What can you do?')}
                      className="w-full text-left p-2 rounded-lg bg-background-light/50 hover:bg-background-light transition-colors text-sm text-text-primary"
                    >
                      What can you do?
                    </button>
                  </div>
                </div>
              )}
              {conversation.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      msg.role === 'user'
                        ? 'bg-primary/20 text-text-primary'
                        : 'bg-background-light/50 text-text-primary'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}
              {askMutation.isPending && (
                <div className="flex justify-start">
                  <div className="bg-background-light/50 rounded-lg p-3">
                    <Loader className="w-4 h-4 text-primary animate-spin" />
                  </div>
                </div>
              )}
            </div>

            {/* Disclaimer */}
            <div className="p-3 border-t border-primary/20 bg-background-light/30">
              <div className="flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-text-secondary">
                  Infantix Care+ offers guidance but is not a medical diagnosis tool. Please consult your pediatrician for medical concerns.
                </p>
              </div>
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="p-4 border-t border-primary/20">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask me anything..."
                  className="flex-1 px-4 py-2 bg-background-light/50 border border-primary/30 rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <button
                  type="submit"
                  disabled={!message.trim() || askMutation.isPending}
                  className="glass-button p-2"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FloatingAssistant;

