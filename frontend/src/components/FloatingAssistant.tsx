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
      <motion.button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-4 md:right-6 w-11 h-11 rounded-lg bg-surface border border-border flex items-center justify-center hover:bg-surface-light hover:border-border-light transition-colors z-40"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <MessageCircle className="w-5 h-5 text-primary" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed bottom-6 right-4 md:right-6 w-[92vw] max-w-md h-[540px] bg-surface border border-border rounded-lg z-50 flex flex-col"
          >
            <div className="flex items-center justify-between p-3 border-b border-border">
              <div className="flex items-center space-x-2">
                <MessageCircle className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-medium text-text-primary">Infantix Care+ Assistant</h3>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setConversation([]);
                }}
                className="p-1 rounded-md hover:bg-background-light transition-colors"
              >
                <X className="w-4 h-4 text-text-secondary" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {conversation.length === 0 && (
                <div className="text-center py-6">
                  <p className="text-sm text-text-secondary mb-4">How can I help you today?</p>
                  <div className="space-y-2">
                    <button
                      onClick={() => setMessage('Tell me about feeding patterns')}
                      className="w-full text-left p-2 rounded-md bg-background-light border border-border hover:border-border-light transition-colors text-sm text-text-primary"
                    >
                      Tell me about feeding patterns
                    </button>
                    <button
                      onClick={() => setMessage('Explain sleep analytics')}
                      className="w-full text-left p-2 rounded-md bg-background-light border border-border hover:border-border-light transition-colors text-sm text-text-primary"
                    >
                      Explain sleep analytics
                    </button>
                    <button
                      onClick={() => setMessage('What can you do?')}
                      className="w-full text-left p-2 rounded-md bg-background-light border border-border hover:border-border-light transition-colors text-sm text-text-primary"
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
                    className={`max-w-[80%] rounded-md p-2.5 ${
                      msg.role === 'user'
                        ? 'bg-primary/15 text-text-primary'
                        : 'bg-background-light text-text-primary'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}
              {askMutation.isPending && (
                <div className="flex justify-start">
                  <div className="bg-background-light rounded-md p-2.5">
                    <Loader className="w-4 h-4 text-primary animate-spin" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-3 border-t border-border bg-surface-light/50">
              <div className="flex items-start space-x-2">
                <AlertCircle className="w-3.5 h-3.5 text-accent-warning flex-shrink-0 mt-0.5" />
                <p className="text-xs text-text-muted">
                  Infantix Care+ offers guidance but is not a medical diagnosis tool. Please consult your pediatrician for medical concerns.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-3 border-t border-border">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask me anything..."
                  className="input-field flex-1"
                />
                <button
                  type="submit"
                  disabled={!message.trim() || askMutation.isPending}
                  className="px-3 py-2 bg-primary hover:bg-primary-dark disabled:opacity-50 rounded-md transition-colors"
                >
                  <Send className="w-4 h-4 text-white" />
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
