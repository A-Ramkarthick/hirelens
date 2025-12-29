import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Sparkles, MessageCircle, X, AlertCircle } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isError?: boolean;
}

export default function ChatAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hi! I can help you talk to your document. Upload your hiring data and I'll analyze it, identify potential biases, and provide recommendations. What would you like to know?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const conversationHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: input,
          conversation_history: conversationHistory
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        role: 'assistant',
        content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}. Please make sure you have uploaded your hiring data first by going to the Analysis page and uploading a CSV file.`,
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const suggestedQuestions = [
    "What biases do you see in my data?",
    "How is the gender distribution?",
    "Are there any age-related disparities?",
    "What recommendations do you have?",
    "Show me selection rates by department"
  ];

  if (!isOpen) {
    return (
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 text-white p-4 rounded-full shadow-xl hover:shadow-2xl z-[9999] transition-all duration-300 relative overflow-hidden group"
        style={{
          background: 'linear-gradient(135deg, #070a13, #0f172a, #1e293b)',
          animation: 'dark-pulse 3s ease-in-out infinite'
        }}
      >
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" 
             style={{ 
               background: 'linear-gradient(135deg, #1e293b, #334155, #475569)',
               animation: 'dark-glow 2s linear infinite'
             }} />
        <MessageCircle className="w-6 h-6 relative z-10" />
      </motion.button>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className="fixed bottom-8 right-8 w-96 h-[600px] bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl shadow-2xl flex flex-col z-[9999] backdrop-blur-xl relative overflow-hidden"
      style={{
        border: '2px solid transparent',
        backgroundImage: 'linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #4facfe 75%, #00f2fe 100%)',
        backgroundOrigin: 'border-box',
        backgroundClip: 'padding-box, border-box'
      }}
    >
      {/* Animated dark border */}
      <div className="absolute inset-0 rounded-2xl opacity-75 blur-sm" 
           style={{
             background: 'linear-gradient(90deg, #070a13, #1e293b, #334155, #1e293b, #070a13)',
             backgroundSize: '200% 200%',
             animation: 'rainbow-border 3s linear infinite',
             zIndex: -1
           }} />
      
      {/* Header */}
      <div className="text-white p-4 rounded-t-2xl flex items-center justify-between relative overflow-hidden"
           style={{
             background: 'linear-gradient(90deg, #070a13, #0f172a, #1e293b, #334155, #1e293b, #0f172a, #070a13)',
             backgroundSize: '200% 200%',
             animation: 'rainbow-flow 4s linear infinite'
           }}>
        <div className="absolute inset-0 opacity-30"
             style={{
               background: 'linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.3) 50%, transparent 70%)',
               backgroundSize: '200% 200%',
               animation: 'shimmer 2s infinite'
             }} />
        <div className="flex items-center gap-3 relative z-10">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="bg-white/20 p-2 rounded-lg backdrop-blur-sm"
          >
            <Bot className="w-5 h-5" />
          </motion.div>
          <div>
            <h3 className="font-bold text-lg">Talk to Your Document</h3>
            <p className="text-xs opacity-90 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              AI Powered
            </p>
          </div>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="hover:bg-white/20 p-2 rounded-lg transition-all duration-200 relative z-10 hover:rotate-90 transform"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-900/50 backdrop-blur-sm">
        <AnimatePresence>
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className={`flex gap-2 ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {message.role === 'assistant' && (
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", damping: 15 }}
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg relative overflow-hidden"
                  style={{
                    background: 'linear-gradient(90deg, #070a13, #0f172a, #1e293b, #334155, #1e293b, #0f172a, #070a13)',
                    backgroundSize: '200% 200%',
                    animation: 'rainbow-flow 3s linear infinite'
                  }}
                >
                  {message.isError ? (
                    <AlertCircle className="w-5 h-5 text-white relative z-10" />
                  ) : (
                    <Bot className="w-5 h-5 text-white relative z-10" />
                  )}
                </motion.div>
              )}
              <motion.div
                whileHover={{ scale: 1.02 }}
                className={`max-w-[75%] p-3 rounded-2xl backdrop-blur-sm transition-all duration-200 relative overflow-hidden ${
                  message.role === 'user'
                    ? 'text-white rounded-br-none shadow-lg'
                    : message.isError
                    ? 'bg-gradient-to-br from-orange-500/20 to-red-500/20 text-orange-300 rounded-bl-none border border-orange-500/30'
                    : 'bg-gradient-to-br from-gray-800 to-gray-700 text-gray-100 rounded-bl-none shadow-lg border border-gray-600/20'
                }`}
                style={message.role === 'user' ? {
                  background: 'linear-gradient(135deg, #070a13 0%, #0f172a 25%, #1e293b 50%, #334155 75%, #475569 100%)',
                  backgroundSize: '200% 200%',
                  animation: 'rainbow-flow 4s linear infinite'
                } : {}}
              >
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
                <p className="text-xs opacity-60 mt-2 flex items-center gap-1">
                  <span className="w-1 h-1 bg-current rounded-full"></span>
                  {message.timestamp.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </motion.div>
              {message.role === 'user' && (
                <motion.div
                  initial={{ scale: 0, rotate: 180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", damping: 15 }}
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg relative overflow-hidden"
                  style={{
                    background: 'linear-gradient(90deg, #070a13, #0f172a, #1e293b, #334155, #1e293b, #0f172a, #070a13)',
                    backgroundSize: '200% 200%',
                    animation: 'rainbow-flow 3s linear infinite reverse'
                  }}
                >
                  <User className="w-5 h-5 text-white relative z-10" />
                </motion.div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-2 justify-start"
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg relative overflow-hidden"
                 style={{
                   background: 'linear-gradient(90deg, #070a13, #0f172a, #1e293b, #334155, #1e293b, #0f172a, #070a13)',
                   backgroundSize: '200% 200%',
                   animation: 'rainbow-flow 3s linear infinite'
                 }}>
              <Bot className="w-5 h-5 text-white relative z-10" />
            </div>
            <div className="bg-gradient-to-br from-gray-800 to-gray-700 p-4 rounded-2xl rounded-bl-none shadow-lg border border-gray-600/20">
              <div className="flex gap-2">
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut" }}
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, #0f172a, #1e293b)',
                  }}
                />
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, #1e293b, #334155)',
                  }}
                />
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, #334155, #475569)',
                  }}
                />
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions */}
      {messages.length === 1 && !isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 py-3 border-t border-gray-700/20 bg-gradient-to-br from-gray-800 to-gray-900"
        >
          <p className="text-xs text-gray-300 mb-2 flex items-center gap-1 font-semibold">
            <Sparkles className="w-3 h-3 animate-pulse" />
            Suggested questions:
          </p>
          <div className="space-y-2">
            {suggestedQuestions.slice(0, 3).map((question, index) => (
              <motion.button
                key={index}
                whileHover={{ scale: 1.02, x: 4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setInput(question)}
                className="text-xs text-left text-gray-300 hover:text-gray-100 hover:bg-gray-700/30 p-2.5 rounded-lg w-full transition-all duration-200 border border-gray-700/20 hover:border-gray-600/40 backdrop-blur-sm"
              >
                💡 {question}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-gray-700/20 bg-gradient-to-br from-gray-900 to-gray-800 rounded-b-2xl">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about your hiring data..."
            disabled={isLoading}
            className="flex-1 px-4 py-3 bg-gray-800/50 border border-gray-600/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-gray-500 text-sm text-gray-100 placeholder-gray-500 disabled:opacity-50 backdrop-blur-sm transition-all duration-200"
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            className="text-white p-3 rounded-xl hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 relative overflow-hidden"
            style={{
              background: 'linear-gradient(90deg, #070a13, #0f172a, #1e293b, #334155, #1e293b, #0f172a, #070a13)',
              backgroundSize: '200% 200%',
              animation: 'rainbow-flow 3s linear infinite'
            }}
          >
            <Send className="w-5 h-5 relative z-10" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
