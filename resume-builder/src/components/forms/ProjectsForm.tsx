import { useState, KeyboardEvent } from 'react';
import { useResume } from '@/context/ResumeContext';
import { ProjectItem } from '@/types';
import { 
  FolderGit2, 
  Plus, 
  Trash2, 
  ChevronDown, 
  ChevronUp,
  GripVertical,
  Link,
  X
} from 'lucide-react';

/**
 * Technology Tag Input Component
 */
function TechTagInput({
  technologies,
  onChange,
}: {
  technologies: string[];
  onChange: (techs: string[]) => void;
}) {
  const [input, setInput] = useState('');

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const value = input.trim();
      if (value && !technologies.includes(value)) {
        onChange([...technologies, value]);
        setInput('');
      }
    } else if (e.key === 'Backspace' && !input && technologies.length > 0) {
      onChange(technologies.slice(0, -1));
    }
  };

  const removeTech = (index: number) => {
    onChange(technologies.filter((_, i) => i !== index));
  };

  return (
    <div className="form-input min-h-[36px] flex flex-wrap gap-1 p-1.5 focus-within:border-accent-primary">
      {technologies.map((tech, index) => (
        <span
          key={index}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-accent-primary/20 text-accent-primary text-xs rounded"
        >
          {tech}
          <button onClick={() => removeTech(index)} className="hover:text-accent-danger">
            <X size={10} />
          </button>
        </span>
      ))}
      <input
        type="text"
        className="flex-1 min-w-[80px] bg-transparent border-none outline-none text-xs"
        placeholder={technologies.length === 0 ? 'React, Node.js...' : ''}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
}

/**
 * Project Entry Component
 */
function ProjectEntry({
  project,
  isExpanded,
  onToggle,
  onUpdate,
  onRemove,
}: {
  project: ProjectItem;
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (data: Partial<ProjectItem>) => void;
  onRemove: () => void;
}) {
  const handleHighlightChange = (index: number, value: string) => {
    const newHighlights = [...project.highlights];
    newHighlights[index] = value;
    onUpdate({ highlights: newHighlights });
  };

  const addHighlight = () => {
    onUpdate({ highlights: [...project.highlights, ''] });
  };

  const removeHighlight = (index: number) => {
    const newHighlights = project.highlights.filter((_, i) => i !== index);
    onUpdate({ highlights: newHighlights.length > 0 ? newHighlights : [''] });
  };

  return (
    <div className="section-card">
      <div className="section-card-header">
        <div className="flex items-center gap-2">
          <GripVertical size={14} className="text-text-muted cursor-grab" />
          <div>
            <div className="section-card-title">
              {project.name || 'New Project'}
            </div>
            <div className="text-xs text-text-muted">
              {project.technologies.slice(0, 3).join(', ') || 'Technologies'}
              {project.technologies.length > 3 && ` +${project.technologies.length - 3}`}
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
          {/* Project Name */}
          <div className="form-group">
            <label className="form-label">
              <FolderGit2 size={12} className="inline mr-1" />
              Project Name
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="My Awesome Project"
              value={project.name}
              onChange={(e) => onUpdate({ name: e.target.value })}
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Description</label>
            <input
              type="text"
              className="form-input"
              placeholder="Brief description of the project"
              value={project.description}
              onChange={(e) => onUpdate({ description: e.target.value })}
            />
          </div>

          {/* Technologies */}
          <div className="form-group">
            <label className="form-label">Technologies Used</label>
            <TechTagInput
              technologies={project.technologies}
              onChange={(techs) => onUpdate({ technologies: techs })}
            />
          </div>

          {/* Link */}
          <div className="form-group">
            <label className="form-label">
              <Link size={12} className="inline mr-1" />
              Project Link (Optional)
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="github.com/user/project"
              value={project.link || ''}
              onChange={(e) => onUpdate({ link: e.target.value })}
            />
          </div>

          {/* Highlights */}
          <div className="form-group">
            <label className="form-label">Key Highlights</label>
            <div className="space-y-2">
              {project.highlights.map((highlight, index) => (
                <div key={index} className="flex gap-2">
                  <span className="text-text-muted mt-2.5">•</span>
                  <input
                    type="text"
                    className="form-input flex-1"
                    placeholder="Describe key achievement..."
                    value={highlight}
                    onChange={(e) => handleHighlightChange(index, e.target.value)}
                  />
                  {project.highlights.length > 1 && (
                    <button
                      onClick={() => removeHighlight(index)}
                      className="btn-icon text-text-muted hover:text-accent-danger"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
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
 * Projects Form Component
 */
export function ProjectsForm() {
  const { state, addProject, updateProject, removeProject, updateSectionConfig } = useResume();
  const { projects, sectionConfigs } = state.resume;
  const config = sectionConfigs.projects;

  const [expandedId, setExpandedId] = useState<string | null>(
    projects[0]?.id || null
  );

  return (
    <div className="space-y-3">
      {projects.map((project) => (
        <ProjectEntry
          key={project.id}
          project={project}
          isExpanded={expandedId === project.id}
          onToggle={() => setExpandedId(expandedId === project.id ? null : project.id)}
          onUpdate={(data) => updateProject(project.id, data)}
          onRemove={() => removeProject(project.id)}
        />
      ))}

      <button onClick={() => addProject()} className="btn-secondary w-full">
        <Plus size={14} />
        Add Project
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
                updateSectionConfig('projects', {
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
              max={5}
              className="form-input w-16 py-1 text-xs"
              value={config.maxItems || 3}
              onChange={(e) =>
                updateSectionConfig('projects', { maxItems: parseInt(e.target.value) || 3 })
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

