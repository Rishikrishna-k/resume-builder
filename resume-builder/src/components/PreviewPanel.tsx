import { useResume } from '@/context/ResumeContext';
import { formatDateRange, formatDate, enforceLineLimit } from '@/utils/formatEnforcer';
import { Mail, Phone, MapPin, Linkedin, Globe, Github } from 'lucide-react';
import { ResumeData, ExperienceItem, EducationItem, ProjectItem, CertificationItem, SkillsSection as SkillsSectionType, SectionConfig } from '@/types';

/**
 * Section render components
 */

function SummarySection({ summary, config }: { summary: string; config: SectionConfig }) {
  if (!summary) return null;
  
  return (
    <section className="resume-section">
      <h2 className="resume-section-title">Professional Summary</h2>
      <p className="text-gray-700 leading-snug">
        {enforceLineLimit(summary.split('\n'), config.maxLines).join(' ')}
      </p>
    </section>
  );
}

function ExperienceSection({ 
  experience, 
  config 
}: { 
  experience: ExperienceItem[]; 
  config: SectionConfig;
}) {
  if (experience.length === 0) return null;
  
  return (
    <section className="resume-section">
      <h2 className="resume-section-title">Professional Experience</h2>
      {experience.slice(0, config.maxItems || 4).map((exp) => (
        <div key={exp.id} className="resume-entry">
          <div className="resume-entry-header">
            <div>
              <span className="resume-entry-title">{exp.position}</span>
              {exp.company && (
                <span className="resume-entry-subtitle"> | {exp.company}</span>
              )}
            </div>
            <span className="resume-entry-date">
              {formatDateRange(exp.startDate, exp.endDate, exp.current)}
            </span>
          </div>
          {exp.location && (
            <div className="resume-entry-location">{exp.location}</div>
          )}
          {exp.description.length > 0 && exp.description[0] && (
            <ul className="resume-bullets">
              {formatBullets(
                exp.description.filter(d => d.trim()),
                config.format,
                config.maxLines
              ).map((bullet, idx) => (
                <li key={idx} className="resume-bullet">{bullet}</li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </section>
  );
}

function EducationSection({ 
  education, 
  config 
}: { 
  education: EducationItem[]; 
  config: SectionConfig;
}) {
  if (education.length === 0) return null;
  
  return (
    <section className="resume-section">
      <h2 className="resume-section-title">Education</h2>
      {education.slice(0, config.maxItems || 3).map((edu) => (
        <div key={edu.id} className="resume-entry">
          <div className="resume-entry-header">
            <div>
              <span className="resume-entry-title">{edu.institution}</span>
            </div>
            <span className="resume-entry-date">
              {formatDateRange(edu.startDate, edu.endDate, false)}
            </span>
          </div>
          <div className="text-gray-700">
            {edu.degree} in {edu.field}
            {edu.gpa && <span className="ml-2">• GPA: {edu.gpa}</span>}
          </div>
          {edu.location && (
            <div className="resume-entry-location">{edu.location}</div>
          )}
          {edu.highlights && edu.highlights.length > 0 && edu.highlights[0] && (
            <div className="text-gray-600 text-xs mt-1">
              {edu.highlights.filter(h => h.trim()).join(' • ')}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}

function SkillsSection({ skills }: { skills: SkillsSectionType }) {
  if (!hasSkills(skills)) return null;
  
  return (
    <section className="resume-section">
      <h2 className="resume-section-title">Skills</h2>
      <div className="space-y-1">
        {skills.technical.length > 0 && (
          <div className="resume-skills-row">
            <span className="resume-skills-label">Technical: </span>
            <span>{skills.technical.join(' • ')}</span>
          </div>
        )}
        {skills.frameworks.length > 0 && (
          <div className="resume-skills-row">
            <span className="resume-skills-label">Frameworks: </span>
            <span>{skills.frameworks.join(' • ')}</span>
          </div>
        )}
        {skills.tools.length > 0 && (
          <div className="resume-skills-row">
            <span className="resume-skills-label">Tools: </span>
            <span>{skills.tools.join(' • ')}</span>
          </div>
        )}
        {skills.soft.length > 0 && (
          <div className="resume-skills-row">
            <span className="resume-skills-label">Soft Skills: </span>
            <span>{skills.soft.join(' • ')}</span>
          </div>
        )}
        {skills.languages && skills.languages.length > 0 && (
          <div className="resume-skills-row">
            <span className="resume-skills-label">Languages: </span>
            <span>{skills.languages.join(' • ')}</span>
          </div>
        )}
      </div>
    </section>
  );
}

function ProjectsSection({ 
  projects, 
  config 
}: { 
  projects: ProjectItem[]; 
  config: SectionConfig;
}) {
  if (projects.length === 0) return null;
  
  return (
    <section className="resume-section">
      <h2 className="resume-section-title">Projects</h2>
      {projects.slice(0, config.maxItems || 3).map((project) => (
        <div key={project.id} className="resume-entry">
          <div className="resume-entry-header">
            <span className="resume-entry-title">{project.name}</span>
            {project.link && (
              <span className="resume-entry-date text-blue-600">{project.link}</span>
            )}
          </div>
          {project.description && (
            <div className="text-gray-700">{project.description}</div>
          )}
          {project.technologies.length > 0 && (
            <div className="text-gray-600 text-xs mt-0.5">
              <span className="font-medium">Technologies:</span> {project.technologies.join(', ')}
            </div>
          )}
          {project.highlights.length > 0 && project.highlights[0] && (
            <ul className="resume-bullets">
              {formatBullets(
                project.highlights.filter(h => h.trim()),
                config.format,
                config.maxLines
              ).map((bullet, idx) => (
                <li key={idx} className="resume-bullet">{bullet}</li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </section>
  );
}

function CertificationsSection({ 
  certifications, 
  config 
}: { 
  certifications: CertificationItem[]; 
  config: SectionConfig;
}) {
  if (certifications.length === 0) return null;
  
  return (
    <section className="resume-section">
      <h2 className="resume-section-title">Certifications</h2>
      <div className="space-y-1">
        {certifications.slice(0, config.maxItems || 6).map((cert) => (
          <div key={cert.id} className="flex justify-between items-baseline">
            <div>
              <span className="font-medium text-gray-900">{cert.name}</span>
              <span className="text-gray-600"> - {cert.issuer}</span>
            </div>
            <span className="text-gray-600 text-xs">{formatDate(cert.date)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * Resume Preview Panel Component
 * Renders a real-time preview of the resume with dynamic section ordering
 */
export function PreviewPanel() {
  const { state } = useResume();
  const { resume } = state;
  const { personalInfo, sectionOrder, sectionConfigs } = resume;

  // Render a section by its ID
  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'summary':
        return (
          <SummarySection 
            key={sectionId}
            summary={resume.summary} 
            config={sectionConfigs.summary} 
          />
        );
      case 'experience':
        return (
          <ExperienceSection 
            key={sectionId}
            experience={resume.experience} 
            config={sectionConfigs.experience} 
          />
        );
      case 'education':
        return (
          <EducationSection 
            key={sectionId}
            education={resume.education} 
            config={sectionConfigs.education} 
          />
        );
      case 'skills':
        return (
          <SkillsSection 
            key={sectionId}
            skills={resume.skills} 
          />
        );
      case 'projects':
        return (
          <ProjectsSection 
            key={sectionId}
            projects={resume.projects} 
            config={sectionConfigs.projects} 
          />
        );
      case 'certifications':
        return (
          <CertificationsSection 
            key={sectionId}
            certifications={resume.certifications} 
            config={sectionConfigs.certifications} 
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="resume-preview-container">
      <div className="resume-preview animate-fade-in" id="resume-preview">
        {/* Header - Personal Information (Always First) */}
        <header className="resume-header">
          <h1 className="resume-name">{personalInfo.fullName || 'Your Name'}</h1>
          <div className="resume-contact">
            {personalInfo.email && (
              <span className="flex items-center gap-1">
                <Mail size={10} />
                {personalInfo.email}
              </span>
            )}
            {personalInfo.phone && (
              <span className="flex items-center gap-1">
                <Phone size={10} />
                {personalInfo.phone}
              </span>
            )}
            {personalInfo.location && (
              <span className="flex items-center gap-1">
                <MapPin size={10} />
                {personalInfo.location}
              </span>
            )}
            {personalInfo.linkedIn && (
              <span className="flex items-center gap-1">
                <Linkedin size={10} />
                {personalInfo.linkedIn}
              </span>
            )}
            {personalInfo.portfolio && (
              <span className="flex items-center gap-1">
                <Globe size={10} />
                {personalInfo.portfolio}
              </span>
            )}
            {personalInfo.github && (
              <span className="flex items-center gap-1">
                <Github size={10} />
                {personalInfo.github}
              </span>
            )}
          </div>
        </header>

        {/* Render sections in the specified order */}
        {sectionOrder
          .filter((id) => id !== 'personal') // Personal info is in header
          .map((sectionId) => renderSection(sectionId))}
      </div>
    </div>
  );
}

/**
 * Helper to check if skills section has content
 */
function hasSkills(skills: SkillsSectionType): boolean {
  return (
    skills.technical.length > 0 ||
    skills.frameworks.length > 0 ||
    skills.tools.length > 0 ||
    skills.soft.length > 0 ||
    (skills.languages && skills.languages.length > 0)
  );
}

/**
 * Format bullets with list format and line limit
 */
function formatBullets(
  bullets: string[],
  format: 'bullet' | 'numbered' | 'none',
  maxLines: number
): string[] {
  const limited = enforceLineLimit(bullets, maxLines);
  
  // For resume preview, we handle formatting via CSS
  // So we just return the clean text
  return limited.map((line) => 
    line.replace(/^[\u2022\u2023\u25E6\u2043\-\*\d+\.]\s*/, '').trim()
  ).filter(line => line);
}
