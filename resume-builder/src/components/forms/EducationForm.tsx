import { useState } from 'react';
import { useResume } from '@/context/ResumeContext';
import { EducationItem } from '@/types';
import { 
  GraduationCap, 
  Plus, 
  Trash2, 
  ChevronDown, 
  ChevronUp,
  GripVertical,
  Building2,
  MapPin,
  Calendar,
  Award
} from 'lucide-react';

/**
 * Education Entry Component
 */
function EducationEntry({
  education,
  isExpanded,
  onToggle,
  onUpdate,
  onRemove,
}: {
  education: EducationItem;
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (data: Partial<EducationItem>) => void;
  onRemove: () => void;
}) {
  const handleHighlightChange = (index: number, value: string) => {
    const newHighlights = [...(education.highlights || [])];
    newHighlights[index] = value;
    onUpdate({ highlights: newHighlights });
  };

  const addHighlight = () => {
    onUpdate({ highlights: [...(education.highlights || []), ''] });
  };

  const removeHighlight = (index: number) => {
    const newHighlights = (education.highlights || []).filter((_, i) => i !== index);
    onUpdate({ highlights: newHighlights });
  };

  return (
    <div className="section-card">
      {/* Header */}
      <div className="section-card-header">
        <div className="flex items-center gap-2">
          <GripVertical size={14} className="text-text-muted cursor-grab" />
          <div>
            <div className="section-card-title">
              {education.degree ? `${education.degree} in ${education.field}` : 'New Education'}
            </div>
            <div className="text-xs text-text-muted">
              {education.institution || 'Institution Name'}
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

      {/* Expandable Content */}
      {isExpanded && (
        <div className="space-y-3 mt-3 animate-fade-in">
          {/* Institution */}
          <div className="form-group">
            <label className="form-label">
              <Building2 size={12} className="inline mr-1" />
              Institution
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="University of California"
              value={education.institution}
              onChange={(e) => onUpdate({ institution: e.target.value })}
            />
          </div>

          {/* Degree & Field */}
          <div className="grid grid-cols-2 gap-3">
            <div className="form-group">
              <label className="form-label">
                <GraduationCap size={12} className="inline mr-1" />
                Degree
              </label>
              <select
                className="form-input"
                value={education.degree}
                onChange={(e) => onUpdate({ degree: e.target.value })}
              >
                <option value="">Select Degree</option>
                <option value="Bachelor of Science">Bachelor of Science</option>
                <option value="Bachelor of Arts">Bachelor of Arts</option>
                <option value="Master of Science">Master of Science</option>
                <option value="Master of Arts">Master of Arts</option>
                <option value="Master of Business Administration">MBA</option>
                <option value="Doctor of Philosophy">PhD</option>
                <option value="Associate">Associate</option>
                <option value="Certificate">Certificate</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Field of Study</label>
              <input
                type="text"
                className="form-input"
                placeholder="Computer Science"
                value={education.field}
                onChange={(e) => onUpdate({ field: e.target.value })}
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
              placeholder="Berkeley, CA"
              value={education.location}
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
                value={education.startDate}
                onChange={(e) => onUpdate({ startDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                <Calendar size={12} className="inline mr-1" />
                End Date
              </label>
              <input
                type="month"
                className="form-input"
                value={education.endDate}
                onChange={(e) => onUpdate({ endDate: e.target.value })}
              />
            </div>
          </div>

          {/* GPA */}
          <div className="form-group">
            <label className="form-label">
              <Award size={12} className="inline mr-1" />
              GPA (Optional)
            </label>
            <input
              type="text"
              className="form-input w-24"
              placeholder="3.8"
              value={education.gpa || ''}
              onChange={(e) => onUpdate({ gpa: e.target.value })}
            />
          </div>

          {/* Highlights */}
          <div className="form-group">
            <label className="form-label">Highlights (Optional)</label>
            <div className="space-y-2">
              {(education.highlights || []).map((highlight, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    className="form-input flex-1"
                    placeholder="Dean's List, Awards, Activities..."
                    value={highlight}
                    onChange={(e) => handleHighlightChange(index, e.target.value)}
                  />
                  <button
                    onClick={() => removeHighlight(index)}
                    className="btn-icon text-text-muted hover:text-accent-danger"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            <button onClick={addHighlight} className="btn-ghost text-xs mt-2">
              <Plus size={12} />
              Add highlight
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Education Form Component
 */
export function EducationForm() {
  const { state, addEducation, updateEducation, removeEducation, updateSectionConfig } = useResume();
  const { education, sectionConfigs } = state.resume;
  const config = sectionConfigs.education;

  const [expandedId, setExpandedId] = useState<string | null>(
    education[0]?.id || null
  );

  return (
    <div className="space-y-3">
      {education.map((edu) => (
        <EducationEntry
          key={edu.id}
          education={edu}
          isExpanded={expandedId === edu.id}
          onToggle={() => setExpandedId(expandedId === edu.id ? null : edu.id)}
          onUpdate={(data) => updateEducation(edu.id, data)}
          onRemove={() => removeEducation(edu.id)}
        />
      ))}

      <button onClick={() => addEducation()} className="btn-secondary w-full">
        <Plus size={14} />
        Add Education
      </button>

      {/* Section settings */}
      <div className="pt-3 border-t border-border-muted">
        <p className="text-xs text-text-muted mb-2">Section Settings</p>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-xs text-text-secondary">Max Items:</label>
            <input
              type="number"
              min={1}
              max={5}
              className="form-input w-16 py-1 text-xs"
              value={config.maxItems || 3}
              onChange={(e) =>
                updateSectionConfig('education', { maxItems: parseInt(e.target.value) || 3 })
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

