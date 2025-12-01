/**
 * Core Resume Data Types
 * These types define the structure of resume data and section configurations
 */

export type ListFormat = 'bullet' | 'numbered' | 'none';
export type FontFamily = 'serif' | 'sans-serif' | 'mono';
export type FontWeight = 'light' | 'normal' | 'semibold' | 'bold';

/**
 * Section configuration - rules that enforce consistent formatting
 */
export interface SectionConfig {
  format: ListFormat;
  maxLines: number;
  maxItems?: number;
  fontSize: number; // in pt for resume
  fontWeight: FontWeight;
  lineSpacing: number; // multiplier (1, 1.15, 1.5, etc.)
  showBorder: boolean;
  customPrompt?: string; // AI guidance for this section
}

/**
 * Default section configurations
 */
export const DEFAULT_SECTION_CONFIGS: Record<string, SectionConfig> = {
  summary: {
    format: 'none',
    maxLines: 4,
    fontSize: 10,
    fontWeight: 'normal',
    lineSpacing: 1.15,
    showBorder: false,
  },
  experience: {
    format: 'bullet',
    maxLines: 4,
    maxItems: 4,
    fontSize: 10,
    fontWeight: 'normal',
    lineSpacing: 1.15,
    showBorder: false,
  },
  education: {
    format: 'none',
    maxLines: 3,
    maxItems: 3,
    fontSize: 10,
    fontWeight: 'normal',
    lineSpacing: 1.15,
    showBorder: false,
  },
  skills: {
    format: 'none',
    maxLines: 3,
    fontSize: 10,
    fontWeight: 'normal',
    lineSpacing: 1.15,
    showBorder: false,
  },
  projects: {
    format: 'bullet',
    maxLines: 3,
    maxItems: 3,
    fontSize: 10,
    fontWeight: 'normal',
    lineSpacing: 1.15,
    showBorder: false,
  },
  certifications: {
    format: 'bullet',
    maxLines: 4,
    maxItems: 6,
    fontSize: 10,
    fontWeight: 'normal',
    lineSpacing: 1.15,
    showBorder: false,
  },
};

/**
 * Personal information
 */
export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedIn?: string;
  portfolio?: string;
  github?: string;
}

/**
 * Work experience entry
 */
export interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string[]; // Array of bullet points
}

/**
 * Education entry
 */
export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  location: string;
  startDate: string;
  endDate: string;
  gpa?: string;
  highlights?: string[];
}

/**
 * Project entry
 */
export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  link?: string;
  highlights: string[];
}

/**
 * Certification entry
 */
export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  link?: string;
}

/**
 * Skills grouped by category
 */
export interface SkillsSection {
  technical: string[];
  frameworks: string[];
  tools: string[];
  soft: string[];
  languages?: string[];
}

/**
 * Complete resume data structure
 */
export interface ResumeData {
  personalInfo: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillsSection;
  projects: ProjectItem[];
  certifications: CertificationItem[];
  sectionConfigs: Record<string, SectionConfig>;
  sectionOrder: string[];
}

/**
 * Resume template metadata
 */
export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  preview: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    background: string;
  };
  fonts: {
    heading: FontFamily;
    body: FontFamily;
  };
  spacing: {
    margins: number; // in inches
    sectionGap: number; // in pt
    itemGap: number; // in pt
  };
}

/**
 * AI Chat message
 */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

/**
 * AI Agent action
 */
export interface AgentAction {
  type: 'fill_section' | 'rewrite' | 'suggest' | 'format';
  targetSection?: string;
  payload?: Record<string, unknown>;
}

/**
 * Default empty resume
 */
export const createEmptyResume = (): ResumeData => ({
  personalInfo: {
    fullName: '',
    email: '',
    phone: '',
    location: '',
    linkedIn: '',
    portfolio: '',
    github: '',
  },
  summary: '',
  experience: [],
  education: [],
  skills: {
    technical: [],
    frameworks: [],
    tools: [],
    soft: [],
    languages: [],
  },
  projects: [],
  certifications: [],
  sectionConfigs: { ...DEFAULT_SECTION_CONFIGS },
  sectionOrder: ['summary', 'experience', 'education', 'skills', 'projects', 'certifications'],
});

/**
 * Sample resume data for testing
 */
export const SAMPLE_RESUME: ResumeData = {
  personalInfo: {
    fullName: 'Alex Johnson',
    email: 'alex.johnson@email.com',
    phone: '(555) 123-4567',
    location: 'San Francisco, CA',
    linkedIn: 'linkedin.com/in/alexjohnson',
    portfolio: 'alexjohnson.dev',
    github: 'github.com/alexjohnson',
  },
  summary: 'Senior Software Engineer with 6+ years of experience building scalable web applications and leading cross-functional teams. Expertise in React, Node.js, and cloud architecture. Passionate about creating elegant solutions to complex problems and mentoring junior developers.',
  experience: [
    {
      id: '1',
      company: 'TechCorp Inc.',
      position: 'Senior Software Engineer',
      location: 'San Francisco, CA',
      startDate: '2021-03',
      endDate: '',
      current: true,
      description: [
        'Led development of microservices architecture serving 2M+ daily active users',
        'Reduced API response time by 40% through optimization and caching strategies',
        'Mentored team of 5 junior developers, conducting code reviews and pair programming',
        'Implemented CI/CD pipeline reducing deployment time from 2 hours to 15 minutes',
      ],
    },
    {
      id: '2',
      company: 'StartupXYZ',
      position: 'Full Stack Developer',
      location: 'Remote',
      startDate: '2019-01',
      endDate: '2021-02',
      current: false,
      description: [
        'Built real-time collaboration features using WebSocket and Redis pub/sub',
        'Developed responsive React components following atomic design principles',
        'Integrated third-party APIs including Stripe, Twilio, and AWS services',
      ],
    },
  ],
  education: [
    {
      id: '1',
      institution: 'University of California, Berkeley',
      degree: 'Bachelor of Science',
      field: 'Computer Science',
      location: 'Berkeley, CA',
      startDate: '2014-08',
      endDate: '2018-05',
      gpa: '3.8',
      highlights: ['Dean\'s List', 'ACM Programming Competition Winner'],
    },
  ],
  skills: {
    technical: ['JavaScript', 'TypeScript', 'Python', 'Go', 'SQL'],
    frameworks: ['React', 'Node.js', 'Next.js', 'Express', 'FastAPI'],
    tools: ['Git', 'Docker', 'Kubernetes', 'AWS', 'PostgreSQL', 'Redis'],
    soft: ['Leadership', 'Communication', 'Problem Solving', 'Agile/Scrum'],
    languages: ['English (Native)', 'Spanish (Conversational)'],
  },
  projects: [
    {
      id: '1',
      name: 'Open Source CLI Tool',
      description: 'Developer productivity tool with 2k+ GitHub stars',
      technologies: ['Go', 'Cobra', 'SQLite'],
      link: 'github.com/alexjohnson/cli-tool',
      highlights: [
        'Featured in Hacker News front page',
        'Used by 500+ developers daily',
      ],
    },
  ],
  certifications: [
    {
      id: '1',
      name: 'AWS Solutions Architect Professional',
      issuer: 'Amazon Web Services',
      date: '2023-06',
      link: '',
    },
    {
      id: '2',
      name: 'Google Cloud Professional Data Engineer',
      issuer: 'Google Cloud',
      date: '2022-11',
      link: '',
    },
  ],
  sectionConfigs: { ...DEFAULT_SECTION_CONFIGS },
  sectionOrder: ['summary', 'experience', 'education', 'skills', 'projects', 'certifications'],
};

