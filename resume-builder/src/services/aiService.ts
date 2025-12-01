/**
 * AI Service for Resume Builder
 * Uses OpenAI-compatible API (works with Groq, OpenAI, Together AI, etc.)
 */

import OpenAI from 'openai';
import { ResumeData, ExperienceItem, EducationItem, ProjectItem, CertificationItem, SkillsSection as SkillsSectionType, SectionConfig } from '@/types';

// Types for AI tools
export interface AIToolCall {
  name: string;
  arguments: Record<string, unknown>;
}

export interface AIResponse {
  message: string;
  toolCalls?: AIToolCall[];
}

// Configuration - user can set their own API key
export interface AIConfig {
  apiKey: string;
  baseURL?: string;
  model?: string;
}

// Default to Groq with Llama
const DEFAULT_CONFIG: Partial<AIConfig> = {
  baseURL: 'https://api.groq.com/openai/v1',
  model: 'llama-3.1-8b-instant',
};

// Tool definitions for function calling
const RESUME_TOOLS: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'update_skills',
      description: 'Update the skills section of the resume. Use this when user wants to add, modify, or tailor skills.',
      parameters: {
        type: 'object',
        properties: {
          technical: {
            type: 'array',
            items: { type: 'string' },
            description: 'Technical skills like programming languages (e.g., Python, JavaScript, SQL)',
          },
          frameworks: {
            type: 'array',
            items: { type: 'string' },
            description: 'Frameworks and libraries (e.g., React, Node.js, Django)',
          },
          tools: {
            type: 'array',
            items: { type: 'string' },
            description: 'Tools and platforms (e.g., Git, Docker, AWS)',
          },
          soft: {
            type: 'array',
            items: { type: 'string' },
            description: 'Soft skills (e.g., Leadership, Communication)',
          },
          languages: {
            type: 'array',
            items: { type: 'string' },
            description: 'Spoken languages (e.g., English, Spanish)',
          },
        },
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_summary',
      description: 'Update the professional summary. Use this to write or rewrite the resume summary.',
      parameters: {
        type: 'object',
        properties: {
          summary: {
            type: 'string',
            description: 'The professional summary text (2-4 sentences highlighting key qualifications)',
          },
        },
        required: ['summary'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'add_experience',
      description: 'Add a new work experience entry to the resume.',
      parameters: {
        type: 'object',
        properties: {
          company: { type: 'string', description: 'Company name' },
          position: { type: 'string', description: 'Job title/position' },
          location: { type: 'string', description: 'Job location (city, state or remote)' },
          startDate: { type: 'string', description: 'Start date (YYYY-MM format)' },
          endDate: { type: 'string', description: 'End date (YYYY-MM format) or empty if current' },
          current: { type: 'boolean', description: 'Is this the current job?' },
          description: {
            type: 'array',
            items: { type: 'string' },
            description: 'Array of bullet points describing responsibilities and achievements',
          },
        },
        required: ['company', 'position', 'description'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_experience',
      description: 'Update an existing work experience entry. Use this to tailor or improve experience descriptions.',
      parameters: {
        type: 'object',
        properties: {
          index: {
            type: 'number',
            description: 'Index of the experience to update (0 = most recent)',
          },
          company: { type: 'string', description: 'Company name' },
          position: { type: 'string', description: 'Job title/position' },
          location: { type: 'string', description: 'Job location' },
          description: {
            type: 'array',
            items: { type: 'string' },
            description: 'Array of bullet points describing responsibilities and achievements',
          },
        },
        required: ['index'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'add_project',
      description: 'Add a new project to the resume.',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Project name' },
          description: { type: 'string', description: 'Brief project description' },
          technologies: {
            type: 'array',
            items: { type: 'string' },
            description: 'Technologies used in the project',
          },
          highlights: {
            type: 'array',
            items: { type: 'string' },
            description: 'Key achievements or features of the project',
          },
          link: { type: 'string', description: 'Project link (optional)' },
        },
        required: ['name', 'description', 'technologies'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_project',
      description: 'Update an existing project entry.',
      parameters: {
        type: 'object',
        properties: {
          index: {
            type: 'number',
            description: 'Index of the project to update (0 = first)',
          },
          name: { type: 'string', description: 'Project name' },
          description: { type: 'string', description: 'Brief project description' },
          technologies: {
            type: 'array',
            items: { type: 'string' },
            description: 'Technologies used',
          },
          highlights: {
            type: 'array',
            items: { type: 'string' },
            description: 'Key achievements or features',
          },
        },
        required: ['index'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'update_personal_info',
      description: 'Update personal contact information.',
      parameters: {
        type: 'object',
        properties: {
          fullName: { type: 'string', description: 'Full name' },
          email: { type: 'string', description: 'Email address' },
          phone: { type: 'string', description: 'Phone number' },
          location: { type: 'string', description: 'Location (city, state)' },
          linkedIn: { type: 'string', description: 'LinkedIn profile URL' },
          github: { type: 'string', description: 'GitHub profile URL' },
          portfolio: { type: 'string', description: 'Portfolio website URL' },
        },
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'tailor_resume_for_job',
      description: 'Analyze a job description and tailor the entire resume. Returns suggestions for all sections.',
      parameters: {
        type: 'object',
        properties: {
          jobDescription: {
            type: 'string',
            description: 'The job description to tailor the resume for',
          },
          focusSections: {
            type: 'array',
            items: { type: 'string' },
            description: 'Specific sections to focus on (e.g., ["skills", "experience"])',
          },
        },
        required: ['jobDescription'],
      },
    },
  },
];

/**
 * AI Service class
 */
export class AIService {
  private client: OpenAI | null = null;
  private config: AIConfig | null = null;
  private conversationHistory: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];

  constructor() {
    // Initialize with stored config if available
    const storedKey = localStorage.getItem('ai_api_key');
    const storedProvider = localStorage.getItem('ai_provider') || 'groq';
    
    if (storedKey) {
      this.configure({
        apiKey: storedKey,
        baseURL: this.getBaseURL(storedProvider),
        model: this.getModel(storedProvider),
      });
    }
  }

  private getBaseURL(provider: string): string {
    switch (provider) {
      case 'groq':
        return 'https://api.groq.com/openai/v1';
      case 'openai':
        return 'https://api.openai.com/v1';
      case 'together':
        return 'https://api.together.xyz/v1';
      default:
        return 'https://api.groq.com/openai/v1';
    }
  }

  private getModel(provider: string): string {
    switch (provider) {
      case 'groq':
        return 'llama-3.1-8b-instant';
      case 'openai':
        return 'gpt-4o-mini';
      case 'together':
        return 'meta-llama/Llama-3-8b-chat-hf';
      default:
        return 'llama-3.1-8b-instant';
    }
  }

  /**
   * Configure the AI service with API credentials
   */
  configure(config: AIConfig): void {
    this.config = {
      ...DEFAULT_CONFIG,
      ...config,
    };
    
    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: this.config.baseURL,
      dangerouslyAllowBrowser: true, // Required for client-side usage
    });

    // Store for persistence
    localStorage.setItem('ai_api_key', config.apiKey);
    if (config.baseURL?.includes('groq')) {
      localStorage.setItem('ai_provider', 'groq');
    } else if (config.baseURL?.includes('openai')) {
      localStorage.setItem('ai_provider', 'openai');
    } else if (config.baseURL?.includes('together')) {
      localStorage.setItem('ai_provider', 'together');
    }
  }

  /**
   * Check if the service is configured
   */
  isConfigured(): boolean {
    return this.client !== null && this.config !== null;
  }

  /**
   * Clear configuration
   */
  clearConfig(): void {
    this.client = null;
    this.config = null;
    localStorage.removeItem('ai_api_key');
    localStorage.removeItem('ai_provider');
  }

  /**
   * Clear conversation history
   */
  clearHistory(): void {
    this.conversationHistory = [];
  }

  /**
   * Build system prompt with current resume context
   */
  private buildSystemPrompt(resume: ResumeData): string {
    return `You are an expert resume writing assistant. Your job is to help users improve, tailor, and optimize their resumes.

CURRENT RESUME DATA:
- Name: ${resume.personalInfo.fullName || 'Not set'}
- Summary: ${resume.summary || 'Not set'}
- Experience: ${resume.experience.length} entries
- Education: ${resume.education.length} entries  
- Skills: Technical (${resume.skills.technical.length}), Frameworks (${resume.skills.frameworks.length}), Tools (${resume.skills.tools.length})
- Projects: ${resume.projects.length} entries
- Certifications: ${resume.certifications.length} entries

SECTION RULES TO FOLLOW:
- Summary: Max ${resume.sectionConfigs.summary.maxLines} lines
- Experience bullets: ${resume.sectionConfigs.experience.format} format, max ${resume.sectionConfigs.experience.maxLines} bullets per entry
- Projects bullets: ${resume.sectionConfigs.projects.format} format, max ${resume.sectionConfigs.projects.maxLines} bullets per entry

GUIDELINES:
1. When updating content, follow the section rules above
2. Use strong action verbs for experience bullets (Led, Developed, Implemented, etc.)
3. Include quantifiable achievements when possible (%, $, numbers)
4. Keep bullets concise and impactful
5. Tailor content to match job requirements when a job description is provided
6. Be specific about technologies and skills

When the user asks to modify the resume, use the available tools to make changes. Always explain what changes you're making.`;
  }

  /**
   * Send a message to the AI and get a response
   */
  async chat(
    userMessage: string,
    resume: ResumeData
  ): Promise<{ response: string; toolCalls: AIToolCall[] }> {
    if (!this.client || !this.config) {
      throw new Error('AI service not configured. Please set your API key.');
    }

    // Add user message to history
    this.conversationHistory.push({
      role: 'user',
      content: userMessage,
    });

    try {
      const completion = await this.client.chat.completions.create({
        model: this.config.model!,
        messages: [
          { role: 'system', content: this.buildSystemPrompt(resume) },
          ...this.conversationHistory,
        ],
        tools: RESUME_TOOLS,
        tool_choice: 'auto',
        temperature: 0.7,
        max_tokens: 2000,
      });

      const message = completion.choices[0]?.message;
      
      if (!message) {
        throw new Error('No response from AI');
      }

      // Extract tool calls if any
      const toolCalls: AIToolCall[] = [];
      if (message.tool_calls) {
        for (const toolCall of message.tool_calls) {
          try {
            toolCalls.push({
              name: toolCall.function.name,
              arguments: JSON.parse(toolCall.function.arguments),
            });
          } catch (e) {
            console.error('Failed to parse tool call arguments:', e);
          }
        }
      }

      // Add assistant response to history
      const responseText = message.content || 
        (toolCalls.length > 0 
          ? `I'll help you with that. Making ${toolCalls.length} update(s) to your resume.`
          : 'I understand. How can I help you with your resume?');

      this.conversationHistory.push({
        role: 'assistant',
        content: responseText,
      });

      return {
        response: responseText,
        toolCalls,
      };
    } catch (error: any) {
      // Remove the failed user message from history
      this.conversationHistory.pop();
      
      if (error.status === 401) {
        throw new Error('Invalid API key. Please check your configuration.');
      } else if (error.status === 429) {
        throw new Error('Rate limit exceeded. Please wait a moment and try again.');
      } else {
        throw new Error(error.message || 'Failed to get AI response');
      }
    }
  }
}

// Singleton instance
export const aiService = new AIService();

/**
 * Execute a tool call and return the action to dispatch
 */
export function executeToolCall(
  toolCall: AIToolCall,
  currentResume: ResumeData
): { type: string; payload: any } | null {
  const { name, arguments: args } = toolCall;

  switch (name) {
    case 'update_skills': {
      const updates: Partial<SkillsSectionType> = {};
      if (args.technical) updates.technical = args.technical as string[];
      if (args.frameworks) updates.frameworks = args.frameworks as string[];
      if (args.tools) updates.tools = args.tools as string[];
      if (args.soft) updates.soft = args.soft as string[];
      if (args.languages) updates.languages = args.languages as string[];
      return { type: 'UPDATE_SKILLS', payload: updates };
    }

    case 'update_summary': {
      return { type: 'UPDATE_SUMMARY', payload: args.summary as string };
    }

    case 'add_experience': {
      // Let the reducer generate the ID
      const expData: Partial<ExperienceItem> = {
        company: (args.company as string) || '',
        position: (args.position as string) || '',
        location: (args.location as string) || '',
        startDate: (args.startDate as string) || '',
        endDate: (args.endDate as string) || '',
        current: (args.current as boolean) || false,
        description: (args.description as string[]) || [],
      };
      return { type: 'ADD_EXPERIENCE', payload: expData };
    }

    case 'update_experience': {
      const index = args.index as number;
      if (index < 0 || index >= currentResume.experience.length) {
        return null;
      }
      const existingExp = currentResume.experience[index];
      const updates: Partial<ExperienceItem> = {};
      if (args.company !== undefined) updates.company = args.company as string;
      if (args.position !== undefined) updates.position = args.position as string;
      if (args.location !== undefined) updates.location = args.location as string;
      if (args.description !== undefined) updates.description = args.description as string[];
      
      return { type: 'UPDATE_EXPERIENCE', payload: { id: existingExp.id, data: updates } };
    }

    case 'add_project': {
      // Let the reducer generate the ID
      const projData: Partial<ProjectItem> = {
        name: (args.name as string) || '',
        description: (args.description as string) || '',
        technologies: (args.technologies as string[]) || [],
        highlights: (args.highlights as string[]) || [],
        link: (args.link as string) || '',
      };
      return { type: 'ADD_PROJECT', payload: projData };
    }

    case 'update_project': {
      const index = args.index as number;
      if (index < 0 || index >= currentResume.projects.length) {
        return null;
      }
      const existingProj = currentResume.projects[index];
      const updates: Partial<ProjectItem> = {};
      if (args.name !== undefined) updates.name = args.name as string;
      if (args.description !== undefined) updates.description = args.description as string;
      if (args.technologies !== undefined) updates.technologies = args.technologies as string[];
      if (args.highlights !== undefined) updates.highlights = args.highlights as string[];
      
      return { type: 'UPDATE_PROJECT', payload: { id: existingProj.id, data: updates } };
    }

    case 'update_personal_info': {
      const updates: Partial<ResumeData['personalInfo']> = {};
      if (args.fullName) updates.fullName = args.fullName as string;
      if (args.email) updates.email = args.email as string;
      if (args.phone) updates.phone = args.phone as string;
      if (args.location) updates.location = args.location as string;
      if (args.linkedIn) updates.linkedIn = args.linkedIn as string;
      if (args.github) updates.github = args.github as string;
      if (args.portfolio) updates.portfolio = args.portfolio as string;
      return { type: 'UPDATE_PERSONAL_INFO', payload: updates };
    }

    default:
      console.warn(`Unknown tool: ${name}`);
      return null;
  }
}

