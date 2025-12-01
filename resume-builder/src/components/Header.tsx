import { useState } from 'react';
import { useResume } from '@/context/ResumeContext';
import { exportResumeAsPDF } from '@/utils/pdfExport';
import { 
  FileDown, 
  RefreshCw, 
  Settings, 
  Sparkles,
  FileText,
  Moon,
  Loader2,
  Check
} from 'lucide-react';

export function Header() {
  const { loadSampleData, state } = useResume();
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const handleExport = async () => {
    if (isExporting) return;
    
    setIsExporting(true);
    setExportSuccess(false);
    
    try {
      // Get the user's name for the filename
      const fullName = state.resume.personalInfo.fullName;
      await exportResumeAsPDF(fullName || undefined);
      
      // Show success state briefly
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 2000);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <header className="h-14 border-b border-border-default bg-bg-secondary flex items-center justify-between px-4">
      {/* Logo and Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-primary to-accent-purple flex items-center justify-center">
            <FileText size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-display font-bold text-text-primary tracking-tight">
              ResumeForge
            </h1>
          </div>
        </div>
        <span className="badge-primary text-[10px]">MVP</span>
      </div>

      {/* Center Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={loadSampleData}
          className="btn-ghost text-xs"
          title="Load sample resume data"
        >
          <RefreshCw size={14} />
          <span>Load Sample</span>
        </button>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2">
        {state.isDirty && (
          <span className="text-xs text-accent-warning flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-warning animate-pulse-subtle" />
            Unsaved
          </span>
        )}
        
        <button className="btn-ghost text-xs" title="Settings">
          <Settings size={14} />
        </button>

        <button className="btn-ghost text-xs" title="Theme">
          <Moon size={14} />
        </button>
        
        <div className="w-px h-6 bg-border-default mx-1" />
        
        <button className="btn-secondary text-xs" title="Generate with AI">
          <Sparkles size={14} />
          <span>Generate</span>
        </button>
        
        <button 
          onClick={handleExport} 
          disabled={isExporting}
          className={`btn-primary text-xs min-w-[100px] ${
            exportSuccess ? 'bg-accent-secondary hover:bg-accent-secondary' : ''
          }`}
          title="Export as PDF"
        >
          {isExporting ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              <span>Exporting...</span>
            </>
          ) : exportSuccess ? (
            <>
              <Check size={14} />
              <span>Downloaded!</span>
            </>
          ) : (
            <>
              <FileDown size={14} />
              <span>Export PDF</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
