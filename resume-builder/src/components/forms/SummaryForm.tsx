import { useResume } from '@/context/ResumeContext';
import { validateSection } from '@/utils/formatEnforcer';
import { FileText, AlertTriangle } from 'lucide-react';

/**
 * Professional Summary Form Component
 * Handles the summary/objective section with character count and validation
 */
export function SummaryForm() {
  const { state, updateSummary, updateSectionConfig } = useResume();
  const { summary, sectionConfigs } = state.resume;
  const config = sectionConfigs.summary;

  const warnings = validateSection(summary, config, 'Summary');
  const lineCount = summary.split('\n').filter((l) => l.trim()).length || 0;
  const charCount = summary.length;

  return (
    <div className="space-y-3">
      <div className="form-group">
        <label htmlFor="summary" className="form-label">
          <FileText size={12} className="inline mr-1.5" />
          Professional Summary
        </label>
        <textarea
          id="summary"
          rows={5}
          className="form-textarea"
          placeholder="Experienced software engineer with 5+ years of expertise in building scalable web applications..."
          value={summary}
          onChange={(e) => updateSummary(e.target.value)}
        />
        
        {/* Character and line count */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex gap-3">
            <span className={`text-xs ${lineCount > config.maxLines ? 'text-accent-warning' : 'text-text-muted'}`}>
              {lineCount}/{config.maxLines} lines
            </span>
            <span className="text-xs text-text-muted">
              {charCount} characters
            </span>
          </div>
        </div>
      </div>

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="space-y-1">
          {warnings.map((warning, index) => (
            <div
              key={index}
              className={`flex items-center gap-2 text-xs px-2 py-1.5 rounded ${
                warning.severity === 'warning'
                  ? 'bg-accent-warning/10 text-accent-warning'
                  : warning.severity === 'error'
                  ? 'bg-accent-danger/10 text-accent-danger'
                  : 'bg-bg-tertiary text-text-muted'
              }`}
            >
              <AlertTriangle size={12} />
              {warning.message}
            </div>
          ))}
        </div>
      )}

      {/* Section settings */}
      <div className="pt-3 border-t border-border-muted">
        <p className="text-xs text-text-muted mb-2">Section Settings</p>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-xs text-text-secondary">Max Lines:</label>
            <input
              type="number"
              min={1}
              max={10}
              className="form-input w-16 py-1 text-xs"
              value={config.maxLines}
              onChange={(e) =>
                updateSectionConfig('summary', { maxLines: parseInt(e.target.value) || 4 })
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

