import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { useResume } from '@/context/ResumeContext';
import { aiService, executeToolCall, AIToolCall } from '@/services/aiService';
import { 
  Send, 
  Sparkles, 
  Trash2, 
  FileText,
  Briefcase,
  Wand2,
  Target,
  Bot,
  User,
  Settings,
  Key,
  X,
  Check,
  AlertCircle,
  Loader2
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
 * API Key Configuration Modal
 */
function APIKeyModal({
  isOpen,
  onClose,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (apiKey: string, provider: string) => void;
}) {
  const [apiKey, setApiKey] = useState('');
  const [provider, setProvider] = useState('groq');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    if (!apiKey.trim()) {
      setError('API key is required');
      return;
    }
    onSave(apiKey.trim(), provider);
    onClose();
  };

  return (
    <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-bg-secondary border border-border-default rounded-lg p-4 w-full max-w-sm mx-4 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
            <Key size={16} className="text-accent-primary" />
            Configure AI
          </h3>
          <button onClick={onClose} className="btn-icon">
            <X size={16} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-text-secondary mb-1 block">AI Provider</label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="form-input text-sm"
            >
              <option value="groq">Groq (Free - Llama 3.1)</option>
              <option value="openai">OpenAI (GPT-4o Mini)</option>
              <option value="together">Together AI (Llama 3)</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-text-secondary mb-1 block">API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                setError('');
              }}
              placeholder={`Enter your ${provider === 'groq' ? 'Groq' : provider === 'openai' ? 'OpenAI' : 'Together'} API key`}
              className="form-input text-sm"
            />
            {error && (
              <p className="text-xs text-accent-danger mt-1 flex items-center gap-1">
                <AlertCircle size={12} />
                {error}
              </p>
            )}
          </div>

          <div className="text-xs text-text-muted">
            {provider === 'groq' && (
              <p>Get a free API key at <a href="https://console.groq.com" target="_blank" rel="noopener noreferrer" className="text-accent-primary hover:underline">console.groq.com</a></p>
            )}
            {provider === 'openai' && (
              <p>Get your API key at <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-accent-primary hover:underline">platform.openai.com</a></p>
            )}
            {provider === 'together' && (
              <p>Get a free API key at <a href="https://api.together.xyz" target="_blank" rel="noopener noreferrer" className="text-accent-primary hover:underline">api.together.xyz</a></p>
            )}
          </div>

          <button onClick={handleSave} className="btn-primary w-full text-sm">
            <Check size={14} />
            Save Configuration
          </button>
        </div>
      </div>
    </div>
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
 * Tool execution result indicator
 */
function ToolCallIndicator({ toolCall }: { toolCall: AIToolCall }) {
  const getToolLabel = (name: string) => {
    const labels: Record<string, string> = {
      'update_skills': '✓ Updated skills',
      'update_summary': '✓ Updated summary',
      'add_experience': '✓ Added experience',
      'update_experience': '✓ Updated experience',
      'add_project': '✓ Added project',
      'update_project': '✓ Updated project',
      'update_personal_info': '✓ Updated personal info',
    };
    return labels[name] || `✓ ${name}`;
  };

  return (
    <div className="text-xs text-accent-secondary bg-accent-secondary/10 px-2 py-1 rounded inline-block">
      {getToolLabel(toolCall.name)}
    </div>
  );
}

/**
 * AI Panel Component
 * Chat interface for AI assistance with resume building
 */
export function AIPanel() {
  const { state, addChatMessage, dispatch } = useResume();
  const { chatMessages, resume } = state;
  
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [isConfigured, setIsConfigured] = useState(aiService.isConfigured());
  const [executedTools, setExecutedTools] = useState<AIToolCall[]>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Check configuration on mount
  useEffect(() => {
    setIsConfigured(aiService.isConfigured());
  }, []);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, executedTools]);

  // Handle API key save
  const handleSaveConfig = (apiKey: string, provider: string) => {
    const baseURLs: Record<string, string> = {
      groq: 'https://api.groq.com/openai/v1',
      openai: 'https://api.openai.com/v1',
      together: 'https://api.together.xyz/v1',
    };
    const models: Record<string, string> = {
      groq: 'llama-3.1-8b-instant',
      openai: 'gpt-4o-mini',
      together: 'meta-llama/Llama-3-8b-chat-hf',
    };

    aiService.configure({
      apiKey,
      baseURL: baseURLs[provider],
      model: models[provider],
    });
    
    setIsConfigured(true);
    addChatMessage('system', '✓ AI configured successfully! I can now help you with your resume.');
  };

  // Handle message submission
  const handleSubmit = async () => {
    if (!input.trim() || isProcessing) return;

    const userMessage = input.trim();
    setInput('');
    setExecutedTools([]);
    
    // Add user message
    addChatMessage('user', userMessage);

    // Check if AI is configured
    if (!isConfigured) {
      addChatMessage(
        'assistant',
        'I need an API key to help you. Please click the settings icon (⚙️) to configure your AI provider.\n\n💡 Tip: Groq offers free API access with Llama 3.1!'
      );
      return;
    }
    
    setIsProcessing(true);
    
    try {
      // Call AI service
      const { response, toolCalls } = await aiService.chat(userMessage, resume);
      
      // Execute tool calls if any
      const executed: AIToolCall[] = [];
      if (toolCalls && toolCalls.length > 0) {
        for (const toolCall of toolCalls) {
          const action = executeToolCall(toolCall, resume);
          if (action) {
            dispatch(action as any);
            executed.push(toolCall);
          }
        }
      }
      
      setExecutedTools(executed);
      
      // Build response message
      let fullResponse = response;
      if (executed.length > 0) {
        const toolSummary = executed.map(tc => {
          const labels: Record<string, string> = {
            'update_skills': 'Updated your skills',
            'update_summary': 'Updated your professional summary',
            'add_experience': 'Added a new experience entry',
            'update_experience': 'Updated an experience entry',
            'add_project': 'Added a new project',
            'update_project': 'Updated a project',
            'update_personal_info': 'Updated your personal information',
          };
          return `• ${labels[tc.name] || tc.name}`;
        }).join('\n');
        
        fullResponse = `${response}\n\n**Changes made:**\n${toolSummary}`;
      }
      
      addChatMessage('assistant', fullResponse);
      
    } catch (error: any) {
      console.error('AI chat error:', error);
      addChatMessage(
        'assistant',
        `Sorry, I encountered an error: ${error.message}\n\nPlease check your API key configuration and try again.`
      );
    } finally {
      setIsProcessing(false);
    }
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
      'tailor': 'I want to tailor my resume for a specific job. Here\'s the job description:\n\n[Paste job description here]',
      'improve': 'Please review my current resume and suggest improvements to make it more impactful.',
      'bullets': 'Rewrite my experience bullet points to be more impactful using strong action verbs and quantifiable achievements.',
      'summary': 'Generate a professional summary based on my current experience and skills.',
    };
    
    setInput(actions[action] || '');
    inputRef.current?.focus();
  };

  // Clear chat
  const handleClearChat = () => {
    dispatch({ type: 'CLEAR_CHAT' });
    aiService.clearHistory();
    setExecutedTools([]);
  };

  return (
    <div className="h-full flex flex-col relative">
      {/* API Key Configuration Modal */}
      <APIKeyModal
        isOpen={showConfig}
        onClose={() => setShowConfig(false)}
        onSave={handleSaveConfig}
      />

      {/* Quick Actions */}
      <div className="p-3 border-b border-border-muted">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-text-muted">Quick Actions</p>
          <button
            onClick={() => setShowConfig(true)}
            className={`btn-icon ${isConfigured ? 'text-accent-secondary' : 'text-accent-warning'}`}
            title={isConfigured ? 'AI Configured' : 'Configure AI'}
          >
            {isConfigured ? <Check size={14} /> : <Settings size={14} />}
          </button>
        </div>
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

      {/* Not Configured Banner */}
      {!isConfigured && (
        <div className="mx-3 mt-3 p-3 bg-accent-warning/10 border border-accent-warning/30 rounded-lg">
          <div className="flex items-start gap-2">
            <Key size={16} className="text-accent-warning flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-medium text-text-primary">API Key Required</p>
              <p className="text-xs text-text-secondary mt-1">
                Configure your AI provider to get started. 
                <button 
                  onClick={() => setShowConfig(true)}
                  className="text-accent-primary hover:underline ml-1"
                >
                  Set up now →
                </button>
              </p>
            </div>
          </div>
        </div>
      )}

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
                <Loader2 size={12} className="text-accent-primary animate-spin" />
              </div>
              <span className="text-sm text-text-secondary">Analyzing and updating your resume...</span>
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
              placeholder={isConfigured ? "Ask AI to help with your resume..." : "Configure AI to get started..."}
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
