import { useResume } from '@/context/ResumeContext';
import { FormPanel } from './FormPanel';
import { PreviewPanel } from './PreviewPanel';
import { AIPanel } from './AIPanel';
import { Header } from './Header';
import { PanelLeft, PanelRight, GripVertical } from 'lucide-react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';

/**
 * Custom resize handle component
 */
function ResizeHandle({ className = '' }: { className?: string }) {
  return (
    <PanelResizeHandle
      className={`group relative flex items-center justify-center w-2 hover:w-3 
                  bg-transparent hover:bg-accent-primary/10 transition-all duration-150 ${className}`}
    >
      <div className="absolute inset-y-0 w-px bg-border-default group-hover:bg-accent-primary/50 transition-colors" />
      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
        <GripVertical size={12} className="text-accent-primary" />
      </div>
    </PanelResizeHandle>
  );
}

export function Layout() {
  const { state, toggleAIPanel } = useResume();
  const { isAIPanelOpen } = state;

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-bg-primary">
      {/* Header */}
      <Header />

      {/* Main Content Area with Resizable Panels */}
      <PanelGroup 
        direction="horizontal" 
        className="flex-1"
        autoSaveId="resume-builder-layout"
      >
        {/* Left Panel - Form Editor */}
        <Panel 
          defaultSize={25} 
          minSize={15} 
          maxSize={40}
          className="flex flex-col bg-bg-secondary"
        >
          <div className="panel-header border-r border-border-default">
            <div className="flex items-center gap-2">
              <PanelLeft size={16} className="text-text-muted" />
              <span className="panel-title">Editor</span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto border-r border-border-default">
            <FormPanel />
          </div>
        </Panel>

        <ResizeHandle />

        {/* Center Panel - Preview */}
        <Panel 
          defaultSize={isAIPanelOpen ? 50 : 75} 
          minSize={30}
          className="flex flex-col bg-bg-primary"
        >
          <header className="panel-header bg-bg-secondary border-b border-border-default">
            <span className="panel-title">Preview</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-muted">8.5" × 11" • 1 Page</span>
            </div>
          </header>
          <div 
            className="flex-1 overflow-auto p-6 flex justify-center items-start bg-[#1a1d21]"
            role="region" 
            aria-label="Resume Preview"
          >
            <PreviewPanel />
          </div>
        </Panel>

        {/* Right Panel - AI Assistant */}
        {isAIPanelOpen && (
          <>
            <ResizeHandle />
            <Panel 
              defaultSize={25} 
              minSize={15} 
              maxSize={40}
              className="flex flex-col bg-bg-secondary"
            >
              <div className="panel-header border-l border-border-default">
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
              <div className="flex-1 overflow-hidden border-l border-border-default">
                <AIPanel />
              </div>
            </Panel>
          </>
        )}
      </PanelGroup>

      {/* Toggle button when AI panel is closed */}
      {!isAIPanelOpen && (
        <button
          onClick={toggleAIPanel}
          className="absolute right-4 bottom-4 btn-primary shadow-glow-md z-10"
          aria-label="Open AI Panel"
        >
          <PanelRight size={16} />
          <span>AI Assistant</span>
        </button>
      )}
    </div>
  );
}
