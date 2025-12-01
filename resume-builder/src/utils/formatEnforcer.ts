/**
 * Format Enforcer Utility
 * Ensures consistent formatting across resume sections based on rules
 */

import { SectionConfig, ListFormat } from '@/types';

/**
 * Applies list format (bullet, numbered, or none) to content lines
 */
export function applyListFormat(lines: string[], format: ListFormat): string[] {
  if (format === 'none') {
    return lines.map((line) => line.replace(/^[\u2022\u2023\u25E6\u2043\-\*\d+\.]\s*/, '').trim());
  }

  return lines.map((line, index) => {
    // Remove existing formatting
    const cleanLine = line.replace(/^[\u2022\u2023\u25E6\u2043\-\*\d+\.]\s*/, '').trim();
    
    if (!cleanLine) return '';
    
    if (format === 'bullet') {
      return `• ${cleanLine}`;
    } else if (format === 'numbered') {
      return `${index + 1}. ${cleanLine}`;
    }
    
    return cleanLine;
  });
}

/**
 * Enforces maximum lines limit
 */
export function enforceLineLimit(lines: string[], maxLines: number): string[] {
  if (lines.length <= maxLines) return lines;
  return lines.slice(0, maxLines);
}

/**
 * Enforces maximum items limit (for arrays of objects)
 */
export function enforceItemLimit<T>(items: T[], maxItems: number): T[] {
  if (items.length <= maxItems) return items;
  return items.slice(0, maxItems);
}

/**
 * Combines all formatting rules for a text section
 */
export function enforceTextRules(
  content: string,
  config: SectionConfig
): string {
  let lines = content.split('\n').filter((line) => line.trim());
  
  // Apply line limit
  lines = enforceLineLimit(lines, config.maxLines);
  
  // Apply list format
  lines = applyListFormat(lines, config.format);
  
  return lines.join('\n');
}

/**
 * Validates content against rules and returns warnings
 */
export interface ValidationWarning {
  type: 'line_limit' | 'item_limit' | 'empty' | 'format';
  message: string;
  severity: 'info' | 'warning' | 'error';
}

export function validateSection(
  content: string | string[],
  config: SectionConfig,
  sectionName: string
): ValidationWarning[] {
  const warnings: ValidationWarning[] = [];
  
  if (Array.isArray(content)) {
    // For array content (like experience descriptions)
    if (config.maxItems && content.length > config.maxItems) {
      warnings.push({
        type: 'item_limit',
        message: `${sectionName} has ${content.length} items, max is ${config.maxItems}`,
        severity: 'warning',
      });
    }
    
    content.forEach((item, index) => {
      const lines = item.split('\n');
      if (lines.length > config.maxLines) {
        warnings.push({
          type: 'line_limit',
          message: `Item ${index + 1} in ${sectionName} exceeds ${config.maxLines} lines`,
          severity: 'warning',
        });
      }
    });
  } else {
    // For string content
    const lines = content.split('\n').filter((l) => l.trim());
    
    if (lines.length === 0) {
      warnings.push({
        type: 'empty',
        message: `${sectionName} is empty`,
        severity: 'info',
      });
    }
    
    if (lines.length > config.maxLines) {
      warnings.push({
        type: 'line_limit',
        message: `${sectionName} has ${lines.length} lines, max is ${config.maxLines}`,
        severity: 'warning',
      });
    }
  }
  
  return warnings;
}

/**
 * Formats a date string for display
 */
export function formatDate(dateString: string, showPresent = false): string {
  if (!dateString) {
    return showPresent ? 'Present' : '';
  }
  
  const [year, month] = dateString.split('-');
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  
  const monthIndex = parseInt(month, 10) - 1;
  if (monthIndex >= 0 && monthIndex < 12) {
    return `${months[monthIndex]} ${year}`;
  }
  
  return year;
}

/**
 * Formats date range for display
 */
export function formatDateRange(startDate: string, endDate: string, current: boolean): string {
  const start = formatDate(startDate);
  const end = current ? 'Present' : formatDate(endDate);
  
  if (start && end) {
    return `${start} - ${end}`;
  }
  
  return start || end || '';
}

/**
 * Calculates approximate character count for a section
 * Useful for ensuring content fits within page limits
 */
export function estimateCharacterCount(content: string | string[]): number {
  if (Array.isArray(content)) {
    return content.reduce((sum, item) => sum + item.length, 0);
  }
  return content.length;
}

/**
 * Truncates text to fit within character limit while preserving words
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  
  const truncated = text.slice(0, maxLength);
  const lastSpace = truncated.lastIndexOf(' ');
  
  if (lastSpace > maxLength * 0.8) {
    return truncated.slice(0, lastSpace) + '...';
  }
  
  return truncated + '...';
}

/**
 * Converts skills array to formatted string
 */
export function formatSkillsList(skills: string[]): string {
  return skills.join(' • ');
}

