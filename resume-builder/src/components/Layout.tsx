import { useResume } from '@/context/ResumeContext';
import { FormPanel } from './FormPanel';
import { PreviewPanel } from './PreviewPanel';
import { AIPanel } from './AIPanel';
import { Header } from './Header';
import { PanelLeft, PanelRight } from 'lucide-react';

export function Layout() {
  const { state, toggleAIPanel } = useResume();
  const { isAIPanelOpen } = state;

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-bg-primary">
      {/* Header */}
      <Header />

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Form Editor */}
        <aside className="w-[420px] min-w-[380px] max-w-[500px] flex flex-col border-r border-border-default bg-bg-secondary overflow-hidden">
          <div className="panel-header">
            <div className="flex items-center gap-2">
              <PanelLeft size={16} className="text-text-muted" />
              <span className="panel-title">Editor</span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            <FormPanel />
          </div>
        </aside>

        {/* Center Panel - Preview */}
        <main className="flex-1 flex flex-col overflow-hidden bg-bg-primary" role="region" aria-label="Resume Preview">
          <header className="panel-header bg-bg-secondary border-b border-border-default">
            <span className="panel-title">Preview</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-muted">8.5" × 11" • 1 Page</span>
            </div>
          </header>
          <div className="flex-1 overflow-auto p-6 flex justify-center items-start bg-[#1a1d21]">
            <PreviewPanel />
          </div>
        </main>

        {/* Right Panel - AI Assistant */}
        <aside
          className={`transition-panel border-l border-border-default bg-bg-secondary overflow-hidden flex flex-col ${
            isAIPanelOpen ? 'w-[380px] min-w-[320px]' : 'w-0 min-w-0 border-l-0'
          }`}
        >
          {isAIPanelOpen && (
            <>
              <div className="panel-header">
                <div className="flex items-center gap-2">
                  <PanelRight size={16} className="text-text-muted" />
                  <span className="panel-title">AI Assistant</span>
                </div>
                <button
                  onClick={toggleAIPanel}
                  className="btn-icon"
                  aria-label="Close AI Panel"
                >
                  <PanelRight size={16} />
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                <AIPanel />
              </div>
            </>
          )}
        </aside>

        {/* Toggle button when AI panel is closed */}
        {!isAIPanelOpen && (
          <button
            onClick={toggleAIPanel}
            className="absolute right-4 bottom-4 btn-primary shadow-glow-md"
            aria-label="Open AI Panel"
          >
            <PanelRight size={16} />
            <span>AI Assistant</span>
          </button>
        )}
      </div>
    </div>
  );
}

