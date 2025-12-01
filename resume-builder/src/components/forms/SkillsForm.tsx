import { useResume } from '@/context/ResumeContext';
import { SkillsSection } from '@/types';
import { Wrench, Code, Boxes, Users, Languages, X, Plus } from 'lucide-react';
import { useState, KeyboardEvent } from 'react';

/**
 * Skill Tag Input Component
 */
function SkillTagInput({
  skills,
  onChange,
  placeholder,
}: {
  skills: string[];
  onChange: (skills: string[]) => void;
  placeholder: string;
}) {
  const [input, setInput] = useState('');

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const value = input.trim();
      if (value && !skills.includes(value)) {
        onChange([...skills, value]);
        setInput('');
      }
    } else if (e.key === 'Backspace' && !input && skills.length > 0) {
      onChange(skills.slice(0, -1));
    }
  };

  const removeSkill = (index: number) => {
    onChange(skills.filter((_, i) => i !== index));
  };

  return (
    <div className="form-input min-h-[42px] flex flex-wrap gap-1.5 p-2 focus-within:border-accent-primary focus-within:ring-1 focus-within:ring-accent-primary">
      {skills.map((skill, index) => (
        <span
          key={index}
          className="inline-flex items-center gap-1 px-2 py-0.5 bg-bg-elevated text-text-primary text-xs rounded-md group"
        >
          {skill}
          <button
            onClick={() => removeSkill(index)}
            className="text-text-muted hover:text-accent-danger transition-colors"
          >
            <X size={12} />
          </button>
        </span>
      ))}
      <input
        type="text"
        className="flex-1 min-w-[120px] bg-transparent border-none outline-none text-sm text-text-primary placeholder-text-muted"
        placeholder={skills.length === 0 ? placeholder : 'Add more...'}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
}

/**
 * Skills Form Component
 */
export function SkillsForm() {
  const { state, updateSkills, updateSectionConfig } = useResume();
  const { skills, sectionConfigs } = state.resume;
  const config = sectionConfigs.skills;

  const handleCategoryChange = (category: keyof SkillsSection, newSkills: string[]) => {
    updateSkills({ [category]: newSkills });
  };

  const skillCategories = [
    {
      key: 'technical' as keyof SkillsSection,
      label: 'Technical Skills',
      icon: Code,
      placeholder: 'JavaScript, Python, SQL...',
      description: 'Programming languages and technical abilities',
    },
    {
      key: 'frameworks' as keyof SkillsSection,
      label: 'Frameworks & Libraries',
      icon: Boxes,
      placeholder: 'React, Node.js, Django...',
      description: 'Frameworks and libraries you work with',
    },
    {
      key: 'tools' as keyof SkillsSection,
      label: 'Tools & Platforms',
      icon: Wrench,
      placeholder: 'Git, Docker, AWS...',
      description: 'Development tools and platforms',
    },
    {
      key: 'soft' as keyof SkillsSection,
      label: 'Soft Skills',
      icon: Users,
      placeholder: 'Leadership, Communication...',
      description: 'Interpersonal and professional skills',
    },
    {
      key: 'languages' as keyof SkillsSection,
      label: 'Languages',
      icon: Languages,
      placeholder: 'English (Native), Spanish...',
      description: 'Languages you speak (optional)',
    },
  ];

  return (
    <div className="space-y-4">
      {skillCategories.map(({ key, label, icon: Icon, placeholder, description }) => (
        <div key={key} className="form-group">
          <label className="form-label">
            <Icon size={12} className="inline mr-1.5" />
            {label}
          </label>
          <p className="text-xs text-text-muted mb-2">{description}</p>
          <SkillTagInput
            skills={skills[key] || []}
            onChange={(newSkills) => handleCategoryChange(key, newSkills)}
            placeholder={placeholder}
          />
        </div>
      ))}

      {/* Tips */}
      <div className="p-3 bg-bg-tertiary/50 rounded-lg border border-border-muted">
        <p className="text-xs text-text-secondary">
          <strong className="text-text-primary">Tips:</strong> Press Enter or comma to add a skill. 
          Skills will be displayed in categories on your resume. Add relevant skills that match the 
          job description.
        </p>
      </div>

      {/* Section settings */}
      <div className="pt-3 border-t border-border-muted">
        <p className="text-xs text-text-muted mb-2">Section Settings</p>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-xs text-text-secondary">Max Lines:</label>
            <input
              type="number"
              min={1}
              max={6}
              className="form-input w-16 py-1 text-xs"
              value={config.maxLines}
              onChange={(e) =>
                updateSectionConfig('skills', { maxLines: parseInt(e.target.value) || 3 })
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

