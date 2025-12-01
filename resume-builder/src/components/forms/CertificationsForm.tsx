import { useState } from 'react';
import { useResume } from '@/context/ResumeContext';
import { CertificationItem } from '@/types';
import { 
  Award, 
  Plus, 
  Trash2, 
  ChevronDown, 
  ChevronUp,
  GripVertical,
  Building2,
  Calendar,
  Link
} from 'lucide-react';

/**
 * Certification Entry Component
 */
function CertificationEntry({
  certification,
  isExpanded,
  onToggle,
  onUpdate,
  onRemove,
}: {
  certification: CertificationItem;
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (data: Partial<CertificationItem>) => void;
  onRemove: () => void;
}) {
  return (
    <div className="section-card">
      <div className="section-card-header">
        <div className="flex items-center gap-2">
          <GripVertical size={14} className="text-text-muted cursor-grab" />
          <div>
            <div className="section-card-title">
              {certification.name || 'New Certification'}
            </div>
            <div className="text-xs text-text-muted">
              {certification.issuer || 'Issuer'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onRemove}
            className="btn-icon text-text-muted hover:text-accent-danger"
          >
            <Trash2 size={14} />
          </button>
          <button onClick={onToggle} className="btn-icon">
            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-3 mt-3 animate-fade-in">
          {/* Certification Name */}
          <div className="form-group">
            <label className="form-label">
              <Award size={12} className="inline mr-1" />
              Certification Name
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="AWS Solutions Architect"
              value={certification.name}
              onChange={(e) => onUpdate({ name: e.target.value })}
            />
          </div>

          {/* Issuer */}
          <div className="form-group">
            <label className="form-label">
              <Building2 size={12} className="inline mr-1" />
              Issuing Organization
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="Amazon Web Services"
              value={certification.issuer}
              onChange={(e) => onUpdate({ issuer: e.target.value })}
            />
          </div>

          {/* Date */}
          <div className="form-group">
            <label className="form-label">
              <Calendar size={12} className="inline mr-1" />
              Date Obtained
            </label>
            <input
              type="month"
              className="form-input"
              value={certification.date}
              onChange={(e) => onUpdate({ date: e.target.value })}
            />
          </div>

          {/* Credential Link */}
          <div className="form-group">
            <label className="form-label">
              <Link size={12} className="inline mr-1" />
              Credential URL (Optional)
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="https://www.credly.com/..."
              value={certification.link || ''}
              onChange={(e) => onUpdate({ link: e.target.value })}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Certifications Form Component
 */
export function CertificationsForm() {
  const { state, addCertification, updateCertification, removeCertification, updateSectionConfig } = useResume();
  const { certifications, sectionConfigs } = state.resume;
  const config = sectionConfigs.certifications;

  const [expandedId, setExpandedId] = useState<string | null>(
    certifications[0]?.id || null
  );

  return (
    <div className="space-y-3">
      {certifications.map((cert) => (
        <CertificationEntry
          key={cert.id}
          certification={cert}
          isExpanded={expandedId === cert.id}
          onToggle={() => setExpandedId(expandedId === cert.id ? null : cert.id)}
          onUpdate={(data) => updateCertification(cert.id, data)}
          onRemove={() => removeCertification(cert.id)}
        />
      ))}

      <button onClick={() => addCertification()} className="btn-secondary w-full">
        <Plus size={14} />
        Add Certification
      </button>

      {/* Section settings */}
      <div className="pt-3 border-t border-border-muted">
        <p className="text-xs text-text-muted mb-2">Section Settings</p>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <label className="text-xs text-text-secondary">Format:</label>
            <select
              className="form-input w-28 py-1 text-xs"
              value={config.format}
              onChange={(e) =>
                updateSectionConfig('certifications', {
                  format: e.target.value as 'bullet' | 'numbered' | 'none',
                })
              }
            >
              <option value="bullet">Bullet</option>
              <option value="numbered">Numbered</option>
              <option value="none">Plain</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-text-secondary">Max Items:</label>
            <input
              type="number"
              min={1}
              max={10}
              className="form-input w-16 py-1 text-xs"
              value={config.maxItems || 6}
              onChange={(e) =>
                updateSectionConfig('certifications', { maxItems: parseInt(e.target.value) || 6 })
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

