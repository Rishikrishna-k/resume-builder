import { useState } from 'react';
import { useResume } from '@/context/ResumeContext';
import { ExperienceItem } from '@/types';
import { 
  Briefcase, 
  Plus, 
  Trash2, 
  ChevronDown, 
  ChevronUp,
  GripVertical,
  Building2,
  MapPin,
  Calendar
} from 'lucide-react';

/**
 * Experience Entry Component
 * Handles a single work experience entry with expandable details
 */
function ExperienceEntry({
  experience,
  isExpanded,
  onToggle,
  onUpdate,
  onRemove,
}: {
  experience: ExperienceItem;
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (data: Partial<ExperienceItem>) => void;
  onRemove: () => void;
}) {
  const handleDescriptionChange = (index: number, value: string) => {
    const newDescription = [...experience.description];
    newDescription[index] = value;
    onUpdate({ description: newDescription });
  };

  const addBulletPoint = () => {
    onUpdate({ description: [...experience.description, ''] });
  };

  const removeBulletPoint = (index: number) => {
    const newDescription = experience.description.filter((_, i) => i !== index);
    onUpdate({ description: newDescription.length > 0 ? newDescription : [''] });
  };

  return (
    <div className="section-card">
      {/* Header - Always visible */}
      <div className="section-card-header">
        <div className="flex items-center gap-2">
          <GripVertical size={14} className="text-text-muted cursor-grab" />
          <div>
            <div className="section-card-title">
              {experience.position || 'New Position'}
            </div>
            <div className="text-xs text-text-muted">
              {experience.company || 'Company Name'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onRemove}
            className="btn-icon text-text-muted hover:text-accent-danger"
            title="Remove"
          >
            <Trash2 size={14} />
          </button>
          <button onClick={onToggle} className="btn-icon">
            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {/* Expandable Content */}
      {isExpanded && (
        <div className="space-y-3 mt-3 animate-fade-in">
          {/* Position & Company */}
          <div className="grid grid-cols-2 gap-3">
            <div className="form-group">
              <label className="form-label">
                <Briefcase size={12} className="inline mr-1" />
                Position
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="Software Engineer"
                value={experience.position}
                onChange={(e) => onUpdate({ position: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                <Building2 size={12} className="inline mr-1" />
                Company
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="Tech Corp"
                value={experience.company}
                onChange={(e) => onUpdate({ company: e.target.value })}
              />
            </div>
          </div>

          {/* Location */}
          <div className="form-group">
            <label className="form-label">
              <MapPin size={12} className="inline mr-1" />
              Location
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="San Francisco, CA"
              value={experience.location}
              onChange={(e) => onUpdate({ location: e.target.value })}
            />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div className="form-group">
              <label className="form-label">
                <Calendar size={12} className="inline mr-1" />
                Start Date
              </label>
              <input
                type="month"
                className="form-input"
                value={experience.startDate}
                onChange={(e) => onUpdate({ startDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                <Calendar size={12} className="inline mr-1" />
                End Date
              </label>
              <div className="space-y-2">
                <input
                  type="month"
                  className="form-input"
                  value={experience.endDate}
                  onChange={(e) => onUpdate({ endDate: e.target.value })}
                  disabled={experience.current}
                />
                <label className="flex items-center gap-2 text-xs text-text-secondary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={experience.current}
                    onChange={(e) => onUpdate({ current: e.target.checked, endDate: '' })}
                    className="rounded border-border-default bg-bg-tertiary text-accent-primary focus:ring-accent-primary"
                  />
                  Current position
                </label>
              </div>
            </div>
          </div>

          {/* Description Bullets */}
          <div className="form-group">
            <label className="form-label">Key Achievements</label>
            <div className="space-y-2">
              {experience.description.map((bullet, index) => (
                <div key={index} className="flex gap-2">
                  <span className="text-text-muted mt-2.5">•</span>
                  <input
                    type="text"
                    className="form-input flex-1"
                    placeholder="Describe your achievement..."
                    value={bullet}
                    onChange={(e) => handleDescriptionChange(index, e.target.value)}
                  />
                  {experience.description.length > 1 && (
                    <button
                      onClick={() => removeBulletPoint(index)}
                      className="btn-icon text-text-muted hover:text-accent-danger"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              onClick={addBulletPoint}
              className="btn-ghost text-xs mt-2"
            >
              <Plus size={12} />
              Add bullet point
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Experience Form Component
 * Manages multiple work experience entries
 */
export function ExperienceForm() {
  const { state, addExperience, updateExperience, removeExperience, updateSectionConfig } = useResume();
  const { experience, sectionConfigs } = state.resume;
  const config = sectionConfigs.experience;

  const [expandedId, setExpandedId] = useState<string | null>(
    experience[0]?.id || null
  );

  const handleToggle = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-3">
      {/* Experience entries */}
      {experience.map((exp) => (
        <ExperienceEntry
          key={exp.id}
          experience={exp}
          isExpanded={expandedId === exp.id}
          onToggle={() => handleToggle(exp.id)}
          onUpdate={(data) => updateExperience(exp.id, data)}
          onRemove={() => removeExperience(exp.id)}
        />
      ))}

      {/* Add button */}
      <button onClick={() => addExperience()} className="btn-secondary w-full">
        <Plus size={14} />
        Add Experience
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
                updateSectionConfig('experience', {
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
              value={config.maxItems || 4}
              onChange={(e) =>
                updateSectionConfig('experience', { maxItems: parseInt(e.target.value) || 4 })
              }
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-text-secondary">Max Bullets:</label>
            <input
              type="number"
              min={1}
              max={10}
              className="form-input w-16 py-1 text-xs"
              value={config.maxLines}
              onChange={(e) =>
                updateSectionConfig('experience', { maxLines: parseInt(e.target.value) || 4 })
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

