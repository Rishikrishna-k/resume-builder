import { useState, useMemo } from 'react';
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
  GripVertical,
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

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

const FORM_SECTIONS_MAP: Record<string, FormSection> = {
  personal: {
    id: 'personal',
    title: 'Personal Info',
    icon: User,
    component: PersonalInfoForm,
    description: 'Contact details and social links',
  },
  summary: {
    id: 'summary',
    title: 'Summary',
    icon: FileText,
    component: SummaryForm,
    description: 'Professional summary or objective',
  },
  experience: {
    id: 'experience',
    title: 'Experience',
    icon: Briefcase,
    component: ExperienceForm,
    description: 'Work history and achievements',
  },
  education: {
    id: 'education',
    title: 'Education',
    icon: GraduationCap,
    component: EducationForm,
    description: 'Academic background',
  },
  skills: {
    id: 'skills',
    title: 'Skills',
    icon: Wrench,
    component: SkillsForm,
    description: 'Technical and soft skills',
  },
  projects: {
    id: 'projects',
    title: 'Projects',
    icon: FolderGit2,
    component: ProjectsForm,
    description: 'Personal and professional projects',
  },
  certifications: {
    id: 'certifications',
    title: 'Certifications',
    icon: Award,
    component: CertificationsForm,
    description: 'Professional certifications',
  },
};

// Default section order (personal info is always first and not draggable)
const DEFAULT_SECTION_ORDER = ['personal', 'summary', 'experience', 'education', 'skills', 'projects', 'certifications'];

/**
 * Sortable Section Component with drag handle
 */
function SortableSection({
  section,
  isExpanded,
  onToggle,
  isDraggable = true,
}: {
  section: FormSection;
  isExpanded: boolean;
  onToggle: () => void;
  isDraggable?: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: section.id,
    disabled: !isDraggable,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : undefined,
  };

  const Icon = section.icon;
  const Component = section.component;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`border-b border-border-muted last:border-b-0 ${
        isDragging ? 'bg-bg-tertiary shadow-lg rounded-lg opacity-90' : ''
      }`}
    >
      {/* Section Header - Always visible */}
      <div className="flex items-center">
        {/* Drag Handle */}
        {isDraggable ? (
          <button
            className="px-2 py-4 cursor-grab active:cursor-grabbing text-text-muted hover:text-accent-primary transition-colors touch-none"
            {...attributes}
            {...listeners}
            aria-label={`Drag to reorder ${section.title}`}
          >
            <GripVertical size={16} />
          </button>
        ) : (
          <div className="px-2 py-4 text-text-muted/30">
            <GripVertical size={16} />
          </div>
        )}

        {/* Section Toggle Button */}
        <button
          onClick={onToggle}
          className="flex-1 pr-4 py-3 flex items-center justify-between hover:bg-bg-tertiary/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              isDragging ? 'bg-accent-primary/20' : 'bg-bg-tertiary'
            }`}>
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
      </div>

      {/* Section Content - Collapsible */}
      {isExpanded && !isDragging && (
        <div className="px-4 pb-4 animate-fade-in">
          <Component />
        </div>
      )}
    </div>
  );
}

/**
 * Form Panel Component
 * Main container for all resume form sections with drag-and-drop reordering
 */
export function FormPanel() {
  const { state, dispatch } = useResume();
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['personal', 'summary'])
  );

  // Get section order from state, or use default
  const sectionOrder = state.resume.sectionOrder || DEFAULT_SECTION_ORDER;

  // Draggable sections (all except personal info which stays at top)
  const draggableSectionIds = useMemo(
    () => sectionOrder.filter((id) => id !== 'personal'),
    [sectionOrder]
  );

  // Configure sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px movement before drag starts
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = draggableSectionIds.indexOf(active.id as string);
      const newIndex = draggableSectionIds.indexOf(over.id as string);
      
      const newDraggableOrder = arrayMove(draggableSectionIds, oldIndex, newIndex);
      const newSectionOrder = ['personal', ...newDraggableOrder];
      
      dispatch({ type: 'REORDER_SECTIONS', payload: newSectionOrder });
    }
  };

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
    setExpandedSections(new Set(sectionOrder));
  };

  const collapseAll = () => {
    setExpandedSections(new Set());
  };

  return (
    <div className="h-full flex flex-col">
      {/* Quick Actions Bar */}
      <div className="px-4 py-2 border-b border-border-muted bg-bg-tertiary/30 flex items-center justify-between">
        <span className="text-xs text-text-muted">
          Drag sections to reorder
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

      {/* Sections with Drag and Drop */}
      <div className="flex-1 overflow-y-auto">
        {/* Personal Info - Always first, not draggable */}
        <SortableSection
          section={FORM_SECTIONS_MAP.personal}
          isExpanded={expandedSections.has('personal')}
          onToggle={() => toggleSection('personal')}
          isDraggable={false}
        />

        {/* Draggable Sections */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={draggableSectionIds}
            strategy={verticalListSortingStrategy}
          >
            {draggableSectionIds.map((sectionId) => {
              const section = FORM_SECTIONS_MAP[sectionId];
              if (!section) return null;
              
              return (
                <SortableSection
                  key={section.id}
                  section={section}
                  isExpanded={expandedSections.has(section.id)}
                  onToggle={() => toggleSection(section.id)}
                  isDraggable={true}
                />
              );
            })}
          </SortableContext>
        </DndContext>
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
