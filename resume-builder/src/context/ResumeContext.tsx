import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import {
  ResumeData,
  PersonalInfo,
  ExperienceItem,
  EducationItem,
  ProjectItem,
  CertificationItem,
  SkillsSection,
  SectionConfig,
  SAMPLE_RESUME,
  ChatMessage,
} from '@/types';
import { v4 as uuidv4 } from 'uuid';

/**
 * State shape
 */
interface ResumeState {
  resume: ResumeData;
  chatMessages: ChatMessage[];
  activeSection: string | null;
  isDirty: boolean;
  isAIPanelOpen: boolean;
}

/**
 * Action types
 */
type ResumeAction =
  | { type: 'SET_RESUME'; payload: ResumeData }
  | { type: 'UPDATE_PERSONAL_INFO'; payload: Partial<PersonalInfo> }
  | { type: 'UPDATE_SUMMARY'; payload: string }
  | { type: 'ADD_EXPERIENCE'; payload?: Partial<ExperienceItem> }
  | { type: 'UPDATE_EXPERIENCE'; payload: { id: string; data: Partial<ExperienceItem> } }
  | { type: 'REMOVE_EXPERIENCE'; payload: string }
  | { type: 'REORDER_EXPERIENCE'; payload: ExperienceItem[] }
  | { type: 'ADD_EDUCATION'; payload?: Partial<EducationItem> }
  | { type: 'UPDATE_EDUCATION'; payload: { id: string; data: Partial<EducationItem> } }
  | { type: 'REMOVE_EDUCATION'; payload: string }
  | { type: 'UPDATE_SKILLS'; payload: Partial<SkillsSection> }
  | { type: 'ADD_PROJECT'; payload?: Partial<ProjectItem> }
  | { type: 'UPDATE_PROJECT'; payload: { id: string; data: Partial<ProjectItem> } }
  | { type: 'REMOVE_PROJECT'; payload: string }
  | { type: 'ADD_CERTIFICATION'; payload?: Partial<CertificationItem> }
  | { type: 'UPDATE_CERTIFICATION'; payload: { id: string; data: Partial<CertificationItem> } }
  | { type: 'REMOVE_CERTIFICATION'; payload: string }
  | { type: 'UPDATE_SECTION_CONFIG'; payload: { section: string; config: Partial<SectionConfig> } }
  | { type: 'REORDER_SECTIONS'; payload: string[] }
  | { type: 'SET_ACTIVE_SECTION'; payload: string | null }
  | { type: 'ADD_CHAT_MESSAGE'; payload: ChatMessage }
  | { type: 'UPDATE_CHAT_MESSAGE'; payload: { id: string; content: string } }
  | { type: 'CLEAR_CHAT'; }
  | { type: 'TOGGLE_AI_PANEL'; }
  | { type: 'LOAD_SAMPLE_DATA'; };

/**
 * Initial state - start with sample data for MVP demo
 */
const initialState: ResumeState = {
  resume: SAMPLE_RESUME,
  chatMessages: [
    {
      id: '1',
      role: 'system',
      content: 'Welcome to ResumeForge AI! I can help you:\n\n• Fill in sections based on your job description\n• Rewrite content to be more impactful\n• Tailor your resume for specific roles\n• Suggest improvements\n\nHow can I assist you today?',
      timestamp: new Date(),
    },
  ],
  activeSection: null,
  isDirty: false,
  isAIPanelOpen: true,
};

/**
 * Reducer
 */
function resumeReducer(state: ResumeState, action: ResumeAction): ResumeState {
  switch (action.type) {
    case 'SET_RESUME':
      return { ...state, resume: action.payload, isDirty: true };

    case 'UPDATE_PERSONAL_INFO':
      return {
        ...state,
        resume: {
          ...state.resume,
          personalInfo: { ...state.resume.personalInfo, ...action.payload },
        },
        isDirty: true,
      };

    case 'UPDATE_SUMMARY':
      return {
        ...state,
        resume: { ...state.resume, summary: action.payload },
        isDirty: true,
      };

    case 'ADD_EXPERIENCE': {
      const newExp: ExperienceItem = {
        id: uuidv4(),
        company: '',
        position: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        description: [''],
        ...action.payload,
      };
      return {
        ...state,
        resume: {
          ...state.resume,
          experience: [...state.resume.experience, newExp],
        },
        isDirty: true,
      };
    }

    case 'UPDATE_EXPERIENCE':
      return {
        ...state,
        resume: {
          ...state.resume,
          experience: state.resume.experience.map((exp) =>
            exp.id === action.payload.id ? { ...exp, ...action.payload.data } : exp
          ),
        },
        isDirty: true,
      };

    case 'REMOVE_EXPERIENCE':
      return {
        ...state,
        resume: {
          ...state.resume,
          experience: state.resume.experience.filter((exp) => exp.id !== action.payload),
        },
        isDirty: true,
      };

    case 'REORDER_EXPERIENCE':
      return {
        ...state,
        resume: { ...state.resume, experience: action.payload },
        isDirty: true,
      };

    case 'ADD_EDUCATION': {
      const newEdu: EducationItem = {
        id: uuidv4(),
        institution: '',
        degree: '',
        field: '',
        location: '',
        startDate: '',
        endDate: '',
        gpa: '',
        highlights: [],
        ...action.payload,
      };
      return {
        ...state,
        resume: {
          ...state.resume,
          education: [...state.resume.education, newEdu],
        },
        isDirty: true,
      };
    }

    case 'UPDATE_EDUCATION':
      return {
        ...state,
        resume: {
          ...state.resume,
          education: state.resume.education.map((edu) =>
            edu.id === action.payload.id ? { ...edu, ...action.payload.data } : edu
          ),
        },
        isDirty: true,
      };

    case 'REMOVE_EDUCATION':
      return {
        ...state,
        resume: {
          ...state.resume,
          education: state.resume.education.filter((edu) => edu.id !== action.payload),
        },
        isDirty: true,
      };

    case 'UPDATE_SKILLS':
      return {
        ...state,
        resume: {
          ...state.resume,
          skills: { ...state.resume.skills, ...action.payload },
        },
        isDirty: true,
      };

    case 'ADD_PROJECT': {
      const newProj: ProjectItem = {
        id: uuidv4(),
        name: '',
        description: '',
        technologies: [],
        link: '',
        highlights: [''],
        ...action.payload,
      };
      return {
        ...state,
        resume: {
          ...state.resume,
          projects: [...state.resume.projects, newProj],
        },
        isDirty: true,
      };
    }

    case 'UPDATE_PROJECT':
      return {
        ...state,
        resume: {
          ...state.resume,
          projects: state.resume.projects.map((proj) =>
            proj.id === action.payload.id ? { ...proj, ...action.payload.data } : proj
          ),
        },
        isDirty: true,
      };

    case 'REMOVE_PROJECT':
      return {
        ...state,
        resume: {
          ...state.resume,
          projects: state.resume.projects.filter((proj) => proj.id !== action.payload),
        },
        isDirty: true,
      };

    case 'ADD_CERTIFICATION': {
      const newCert: CertificationItem = {
        id: uuidv4(),
        name: '',
        issuer: '',
        date: '',
        link: '',
        ...action.payload,
      };
      return {
        ...state,
        resume: {
          ...state.resume,
          certifications: [...state.resume.certifications, newCert],
        },
        isDirty: true,
      };
    }

    case 'UPDATE_CERTIFICATION':
      return {
        ...state,
        resume: {
          ...state.resume,
          certifications: state.resume.certifications.map((cert) =>
            cert.id === action.payload.id ? { ...cert, ...action.payload.data } : cert
          ),
        },
        isDirty: true,
      };

    case 'REMOVE_CERTIFICATION':
      return {
        ...state,
        resume: {
          ...state.resume,
          certifications: state.resume.certifications.filter((cert) => cert.id !== action.payload),
        },
        isDirty: true,
      };

    case 'UPDATE_SECTION_CONFIG':
      return {
        ...state,
        resume: {
          ...state.resume,
          sectionConfigs: {
            ...state.resume.sectionConfigs,
            [action.payload.section]: {
              ...state.resume.sectionConfigs[action.payload.section],
              ...action.payload.config,
            },
          },
        },
        isDirty: true,
      };

    case 'REORDER_SECTIONS':
      return {
        ...state,
        resume: { ...state.resume, sectionOrder: action.payload },
        isDirty: true,
      };

    case 'SET_ACTIVE_SECTION':
      return { ...state, activeSection: action.payload };

    case 'ADD_CHAT_MESSAGE':
      return {
        ...state,
        chatMessages: [...state.chatMessages, action.payload],
      };

    case 'UPDATE_CHAT_MESSAGE':
      return {
        ...state,
        chatMessages: state.chatMessages.map((msg) =>
          msg.id === action.payload.id ? { ...msg, content: action.payload.content } : msg
        ),
      };

    case 'CLEAR_CHAT':
      return {
        ...state,
        chatMessages: [state.chatMessages[0]], // Keep welcome message
      };

    case 'TOGGLE_AI_PANEL':
      return { ...state, isAIPanelOpen: !state.isAIPanelOpen };

    case 'LOAD_SAMPLE_DATA':
      return { ...state, resume: SAMPLE_RESUME, isDirty: false };

    default:
      return state;
  }
}

/**
 * Context
 */
interface ResumeContextType {
  state: ResumeState;
  dispatch: React.Dispatch<ResumeAction>;
  // Convenience methods
  updatePersonalInfo: (data: Partial<PersonalInfo>) => void;
  updateSummary: (summary: string) => void;
  addExperience: (data?: Partial<ExperienceItem>) => void;
  updateExperience: (id: string, data: Partial<ExperienceItem>) => void;
  removeExperience: (id: string) => void;
  addEducation: (data?: Partial<EducationItem>) => void;
  updateEducation: (id: string, data: Partial<EducationItem>) => void;
  removeEducation: (id: string) => void;
  updateSkills: (data: Partial<SkillsSection>) => void;
  addProject: (data?: Partial<ProjectItem>) => void;
  updateProject: (id: string, data: Partial<ProjectItem>) => void;
  removeProject: (id: string) => void;
  addCertification: (data?: Partial<CertificationItem>) => void;
  updateCertification: (id: string, data: Partial<CertificationItem>) => void;
  removeCertification: (id: string) => void;
  updateSectionConfig: (section: string, config: Partial<SectionConfig>) => void;
  setActiveSection: (section: string | null) => void;
  addChatMessage: (role: 'user' | 'assistant', content: string) => void;
  toggleAIPanel: () => void;
  loadSampleData: () => void;
}

const ResumeContext = createContext<ResumeContextType | undefined>(undefined);

/**
 * Provider component
 */
export function ResumeProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(resumeReducer, initialState);

  const updatePersonalInfo = useCallback(
    (data: Partial<PersonalInfo>) => dispatch({ type: 'UPDATE_PERSONAL_INFO', payload: data }),
    []
  );

  const updateSummary = useCallback(
    (summary: string) => dispatch({ type: 'UPDATE_SUMMARY', payload: summary }),
    []
  );

  const addExperience = useCallback(
    (data?: Partial<ExperienceItem>) => dispatch({ type: 'ADD_EXPERIENCE', payload: data }),
    []
  );

  const updateExperience = useCallback(
    (id: string, data: Partial<ExperienceItem>) =>
      dispatch({ type: 'UPDATE_EXPERIENCE', payload: { id, data } }),
    []
  );

  const removeExperience = useCallback(
    (id: string) => dispatch({ type: 'REMOVE_EXPERIENCE', payload: id }),
    []
  );

  const addEducation = useCallback(
    (data?: Partial<EducationItem>) => dispatch({ type: 'ADD_EDUCATION', payload: data }),
    []
  );

  const updateEducation = useCallback(
    (id: string, data: Partial<EducationItem>) =>
      dispatch({ type: 'UPDATE_EDUCATION', payload: { id, data } }),
    []
  );

  const removeEducation = useCallback(
    (id: string) => dispatch({ type: 'REMOVE_EDUCATION', payload: id }),
    []
  );

  const updateSkills = useCallback(
    (data: Partial<SkillsSection>) => dispatch({ type: 'UPDATE_SKILLS', payload: data }),
    []
  );

  const addProject = useCallback(
    (data?: Partial<ProjectItem>) => dispatch({ type: 'ADD_PROJECT', payload: data }),
    []
  );

  const updateProject = useCallback(
    (id: string, data: Partial<ProjectItem>) =>
      dispatch({ type: 'UPDATE_PROJECT', payload: { id, data } }),
    []
  );

  const removeProject = useCallback(
    (id: string) => dispatch({ type: 'REMOVE_PROJECT', payload: id }),
    []
  );

  const addCertification = useCallback(
    (data?: Partial<CertificationItem>) => dispatch({ type: 'ADD_CERTIFICATION', payload: data }),
    []
  );

  const updateCertification = useCallback(
    (id: string, data: Partial<CertificationItem>) =>
      dispatch({ type: 'UPDATE_CERTIFICATION', payload: { id, data } }),
    []
  );

  const removeCertification = useCallback(
    (id: string) => dispatch({ type: 'REMOVE_CERTIFICATION', payload: id }),
    []
  );

  const updateSectionConfig = useCallback(
    (section: string, config: Partial<SectionConfig>) =>
      dispatch({ type: 'UPDATE_SECTION_CONFIG', payload: { section, config } }),
    []
  );

  const setActiveSection = useCallback(
    (section: string | null) => dispatch({ type: 'SET_ACTIVE_SECTION', payload: section }),
    []
  );

  const addChatMessage = useCallback((role: 'user' | 'assistant', content: string) => {
    dispatch({
      type: 'ADD_CHAT_MESSAGE',
      payload: { id: uuidv4(), role, content, timestamp: new Date() },
    });
  }, []);

  const toggleAIPanel = useCallback(() => dispatch({ type: 'TOGGLE_AI_PANEL' }), []);

  const loadSampleData = useCallback(() => dispatch({ type: 'LOAD_SAMPLE_DATA' }), []);

  const value: ResumeContextType = {
    state,
    dispatch,
    updatePersonalInfo,
    updateSummary,
    addExperience,
    updateExperience,
    removeExperience,
    addEducation,
    updateEducation,
    removeEducation,
    updateSkills,
    addProject,
    updateProject,
    removeProject,
    addCertification,
    updateCertification,
    removeCertification,
    updateSectionConfig,
    setActiveSection,
    addChatMessage,
    toggleAIPanel,
    loadSampleData,
  };

  return <ResumeContext.Provider value={value}>{children}</ResumeContext.Provider>;
}

/**
 * Hook to use the resume context
 */
export function useResume() {
  const context = useContext(ResumeContext);
  if (!context) {
    throw new Error('useResume must be used within a ResumeProvider');
  }
  return context;
}

