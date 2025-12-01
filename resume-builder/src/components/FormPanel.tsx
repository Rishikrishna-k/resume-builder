import { useState } from 'react';
import { useResume } from '@/context/ResumeContext';
import {
  PersonalInfoForm,
  SummaryForm,
  ExperienceForm,
  EducationForm,
  SkillsForm,
  ProjectsForm,
  CertificationsForm,
} from './forms';
import {
  User,
  FileText,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderGit2,
  Award,
  ChevronDown,
  ChevronUp,
  Settings,
} from 'lucide-react';

/**
 * Section definition for form organization
 */
interface FormSection {
  id: string;
  title: string;
  icon: typeof User;
  component: React.ComponentType;
  description: string;
}

const FORM_SECTIONS: FormSection[] = [
  {
    id: 'personal',
    title: 'Personal Info',
    icon: User,
    component: PersonalInfoForm,
    description: 'Contact details and social links',
  },
  {
    id: 'summary',
    title: 'Summary',
    icon: FileText,
    component: SummaryForm,
    description: 'Professional summary or objective',
  },
  {
    id: 'experience',
    title: 'Experience',
    icon: Briefcase,
    component: ExperienceForm,
    description: 'Work history and achievements',
  },
  {
    id: 'education',
    title: 'Education',
    icon: GraduationCap,
    component: EducationForm,
    description: 'Academic background',
  },
  {
    id: 'skills',
    title: 'Skills',
    icon: Wrench,
    component: SkillsForm,
    description: 'Technical and soft skills',
  },
  {
    id: 'projects',
    title: 'Projects',
    icon: FolderGit2,
    component: ProjectsForm,
    description: 'Personal and professional projects',
  },
  {
    id: 'certifications',
    title: 'Certifications',
    icon: Award,
    component: CertificationsForm,
    description: 'Professional certifications',
  },
];

/**
 * Collapsible Section Component
 */
function CollapsibleSection({
  section,
  isExpanded,
  onToggle,
}: {
  section: FormSection;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const Icon = section.icon;
  const Component = section.component;

  return (
    <div className="border-b border-border-muted last:border-b-0">
      {/* Section Header - Always visible */}
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-bg-tertiary/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-bg-tertiary flex items-center justify-center">
            <Icon size={16} className="text-accent-primary" />
          </div>
          <div className="text-left">
            <div className="text-sm font-medium text-text-primary">{section.title}</div>
            <div className="text-xs text-text-muted">{section.description}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isExpanded ? (
            <ChevronUp size={16} className="text-text-muted" />
          ) : (
            <ChevronDown size={16} className="text-text-muted" />
          )}
        </div>
      </button>

      {/* Section Content - Collapsible */}
      {isExpanded && (
        <div className="px-4 pb-4 animate-fade-in">
          <Component />
        </div>
      )}
    </div>
  );
}

/**
 * Form Panel Component
 * Main container for all resume form sections
 */
export function FormPanel() {
  const { state } = useResume();
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['personal', 'summary'])
  );

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  const expandAll = () => {
    setExpandedSections(new Set(FORM_SECTIONS.map((s) => s.id)));
  };

  const collapseAll = () => {
    setExpandedSections(new Set());
  };

  return (
    <div className="h-full flex flex-col">
      {/* Quick Actions Bar */}
      <div className="px-4 py-2 border-b border-border-muted bg-bg-tertiary/30 flex items-center justify-between">
        <span className="text-xs text-text-muted">
          {expandedSections.size} of {FORM_SECTIONS.length} sections open
        </span>
        <div className="flex gap-2">
          <button onClick={expandAll} className="text-xs text-text-secondary hover:text-text-primary">
            Expand All
          </button>
          <span className="text-text-muted">|</span>
          <button onClick={collapseAll} className="text-xs text-text-secondary hover:text-text-primary">
            Collapse All
          </button>
        </div>
      </div>

      {/* Sections */}
      <div className="flex-1 overflow-y-auto">
        {FORM_SECTIONS.map((section) => (
          <CollapsibleSection
            key={section.id}
            section={section}
            isExpanded={expandedSections.has(section.id)}
            onToggle={() => toggleSection(section.id)}
          />
        ))}
      </div>

      {/* Footer with completion indicator */}
      <div className="px-4 py-3 border-t border-border-muted bg-bg-tertiary/30">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-text-secondary">Resume Completion</span>
          <span className="text-xs font-medium text-accent-primary">
            {calculateCompletion(state.resume)}%
          </span>
        </div>
        <div className="w-full h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-accent-primary to-accent-purple transition-all duration-300"
            style={{ width: `${calculateCompletion(state.resume)}%` }}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Calculate resume completion percentage
 */
function calculateCompletion(resume: typeof import('@/types').SAMPLE_RESUME): number {
  let filled = 0;
  let total = 0;

  // Personal Info (7 fields)
  const personalFields = Object.values(resume.personalInfo);
  total += personalFields.length;
  filled += personalFields.filter((v) => v && v.length > 0).length;

  // Summary
  total += 1;
  if (resume.summary.length > 50) filled += 1;

  // Experience
  total += 1;
  if (resume.experience.length > 0) filled += 1;

  // Education
  total += 1;
  if (resume.education.length > 0) filled += 1;

  // Skills (at least 2 categories)
  total += 1;
  const filledSkillCategories = Object.values(resume.skills).filter(
    (arr) => arr && arr.length > 0
  ).length;
  if (filledSkillCategories >= 2) filled += 1;

  return Math.round((filled / total) * 100);
}

