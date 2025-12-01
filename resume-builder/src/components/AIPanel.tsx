import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { useResume } from '@/context/ResumeContext';
import { 
  Send, 
  Sparkles, 
  Trash2, 
  FileText,
  Briefcase,
  Wand2,
  Target,
  RotateCcw,
  Bot,
  User
} from 'lucide-react';

/**
 * Quick Action Button Component
 */
function QuickAction({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof Sparkles;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-3 py-2 bg-bg-tertiary/50 hover:bg-bg-tertiary 
                 border border-border-muted hover:border-border-default rounded-lg 
                 text-xs text-text-secondary hover:text-text-primary transition-all"
    >
      <Icon size={12} className="text-accent-primary" />
      {label}
    </button>
  );
}

/**
 * Chat Message Component
 */
function ChatMessage({ message }: { message: import('@/types').ChatMessage }) {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  return (
    <div
      className={`${
        isUser
          ? 'chat-message-user'
          : isSystem
          ? 'chat-message-system'
          : 'chat-message-assistant'
      }`}
    >
      <div className="flex items-start gap-2">
        {!isUser && (
          <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
            isSystem ? 'bg-accent-purple/20' : 'bg-accent-primary/20'
          }`}>
            <Bot size={12} className={isSystem ? 'text-accent-purple' : 'text-accent-primary'} />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="text-sm whitespace-pre-wrap">{message.content}</div>
          <div className="text-[10px] text-text-muted mt-1">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
        {isUser && (
          <div className="w-6 h-6 rounded-full bg-accent-secondary/20 flex items-center justify-center flex-shrink-0">
            <User size={12} className="text-accent-secondary" />
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * AI Panel Component
 * Chat interface for AI assistance with resume building
 */
export function AIPanel() {
  const { state, addChatMessage, dispatch } = useResume();
  const { chatMessages } = state;
  
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Handle message submission
  const handleSubmit = async () => {
    if (!input.trim() || isProcessing) return;

    const userMessage = input.trim();
    setInput('');
    
    // Add user message
    addChatMessage('user', userMessage);
    
    // Simulate AI processing (will be replaced with actual AI logic)
    setIsProcessing(true);
    
    // Simulate delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Add placeholder AI response
    addChatMessage(
      'assistant',
      `I understand you want to: "${userMessage}"\n\nThis is a placeholder response. In the full implementation, I'll be able to:\n\n• Fill in sections based on your job description\n• Rewrite content to be more impactful\n• Suggest improvements based on best practices\n• Tailor your resume for specific roles\n\nThe AI agent integration is coming in Phase 2!`
    );
    
    setIsProcessing(false);
  };

  // Handle key press
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Quick action handlers
  const handleQuickAction = (action: string) => {
    const actions: Record<string, string> = {
      'tailor': 'Help me tailor my resume for a specific job description',
      'improve': 'Suggest improvements for my current resume',
      'bullets': 'Rewrite my experience bullet points to be more impactful',
      'summary': 'Generate a professional summary based on my experience',
    };
    
    setInput(actions[action] || '');
    inputRef.current?.focus();
  };

  // Clear chat
  const handleClearChat = () => {
    dispatch({ type: 'CLEAR_CHAT' });
  };

  return (
    <div className="h-full flex flex-col">
      {/* Quick Actions */}
      <div className="p-3 border-b border-border-muted">
        <p className="text-xs text-text-muted mb-2">Quick Actions</p>
        <div className="flex flex-wrap gap-2">
          <QuickAction
            icon={Target}
            label="Tailor Resume"
            onClick={() => handleQuickAction('tailor')}
          />
          <QuickAction
            icon={Wand2}
            label="Improve"
            onClick={() => handleQuickAction('improve')}
          />
          <QuickAction
            icon={Briefcase}
            label="Rewrite Bullets"
            onClick={() => handleQuickAction('bullets')}
          />
          <QuickAction
            icon={FileText}
            label="Generate Summary"
            onClick={() => handleQuickAction('summary')}
          />
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {chatMessages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
        
        {/* Processing indicator */}
        {isProcessing && (
          <div className="chat-message-assistant">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-accent-primary/20 flex items-center justify-center">
                <Sparkles size={12} className="text-accent-primary animate-pulse" />
              </div>
              <span className="text-sm text-text-secondary">Thinking...</span>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 border-t border-border-muted">
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask AI to help with your resume..."
              className="form-textarea min-h-[44px] max-h-[120px] pr-10 resize-none"
              rows={1}
              disabled={isProcessing}
            />
          </div>
          <div className="flex gap-1">
            <button
              onClick={handleClearChat}
              className="btn-icon text-text-muted hover:text-accent-danger"
              title="Clear chat"
            >
              <Trash2 size={16} />
            </button>
            <button
              onClick={handleSubmit}
              disabled={!input.trim() || isProcessing}
              className="btn-primary px-3"
              title="Send message"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
        <p className="text-[10px] text-text-muted mt-2">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}

