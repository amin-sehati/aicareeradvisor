'use client';

interface ResumeSection {
  title: string;
  content: string[];
}

interface ResumeAnalysisProps {
  content: string;
  onRemove?: () => void;
}

export function ResumeAnalysis({ content, onRemove }: ResumeAnalysisProps) {
  // Parse the AI-formatted resume content to extract structured information
  const parseResumeContent = (text: string): ResumeSection[] => {
    const sections: ResumeSection[] = [];
    const lines = text.split('\n').filter(line => line.trim());
    
    let currentSection: ResumeSection | null = null;
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // Remove markdown formatting and check for section headers
      const cleanLine = trimmedLine.replace(/^\*+|\*+$/g, '').replace(/^#+\s*/, '').trim();
      
      // Enhanced pattern matching for AI-formatted content with various formatting
      const isSectionHeader = 
        // Match patterns like **EDUCATION**, *SUMMARY OF QUALIFICATIONS*, etc.
        trimmedLine.match(/^\*+[A-Z][A-Z\s]+\*+$/) ||
        // Match patterns like CONTACT INFORMATION, EDUCATION, etc.
        cleanLine.match(/^(CONTACT INFORMATION|PERSONAL INFORMATION|PROFESSIONAL SUMMARY|CAREER OBJECTIVE|OBJECTIVE|SUMMARY OF QUALIFICATIONS|SUMMARY|PROFILE|WORK EXPERIENCE|PROFESSIONAL EXPERIENCE|EXPERIENCE|EMPLOYMENT HISTORY|EDUCATION|EDUCATIONAL BACKGROUND|ACADEMIC BACKGROUND|SKILLS|TECHNICAL SKILLS|CORE COMPETENCIES|CERTIFICATIONS|CERTIFICATES|PROJECTS|ACHIEVEMENTS|ACCOMPLISHMENTS|PROFESSIONAL ACCOMPLISHMENTS|AWARDS|LANGUAGES|INTERESTS|HOBBIES|REFERENCES|VOLUNTEER EXPERIENCE|PUBLICATIONS|PATENTS)$/i) ||
        // Match any line that's all caps with 4+ characters
        cleanLine.match(/^[A-Z][A-Z\s]{3,}:?$/) ||
        // Match markdown headers
        trimmedLine.match(/^#+\s+[A-Z]/);
      
      if (isSectionHeader) {
        if (currentSection) {
          sections.push(currentSection);
        }
        currentSection = {
          title: cleanLine.replace(/[:\-]+$/, '').trim(),
          content: []
        };
      } else if (currentSection && trimmedLine) {
        // Skip empty lines, section dividers, and lines that are just formatting
        if (trimmedLine !== '---' && trimmedLine !== '===' && trimmedLine !== '--' && !trimmedLine.match(/^\*+$/)) {
          currentSection.content.push(trimmedLine);
        }
      } else if (!currentSection && trimmedLine && !trimmedLine.match(/^\*+$/)) {
        // If we haven't found a section yet, create a general info section
        if (!sections.find(s => s.title === 'General Information')) {
          sections.push({
            title: 'General Information',
            content: [trimmedLine]
          });
        } else {
          sections.find(s => s.title === 'General Information')?.content.push(trimmedLine);
        }
      }
    }
    
    if (currentSection) {
      sections.push(currentSection);
    }
    
    return sections;
  };

  const sections = parseResumeContent(content);

  if (sections.length === 0) {
    return (
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Resume Content</h3>
        <pre className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300">{content}</pre>
      </div>
    );
  }

  // Helper function to render section icon with black color
  const getSectionIcon = (title: string) => {
    const lowerTitle = title.toLowerCase();
    const iconClass = "w-5 h-5 text-gray-700";
    
    if (lowerTitle.includes('contact') || lowerTitle.includes('personal') || lowerTitle.includes('general')) {
      return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      );
    }
    if (lowerTitle.includes('education')) {
      return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        </svg>
      );
    }
    if (lowerTitle.includes('experience') || lowerTitle.includes('work') || lowerTitle.includes('accomplishment')) {
      return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m8 0H8m8 0v2a2 2 0 01-2 2H10a2 2 0 01-2-2V8m8 0V6a2 2 0 00-2-2H10a2 2 0 00-2 2v2" />
        </svg>
      );
    }
    if (lowerTitle.includes('skill')) {
      return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      );
    }
    if (lowerTitle.includes('summary') || lowerTitle.includes('objective') || lowerTitle.includes('qualification')) {
      return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      );
    }
    // Default icon
    return (
      <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Resume Analysis</h3>
        {onRemove && (
          <button
            onClick={onRemove}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"
            title="Remove resume and clear chat"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Remove
          </button>
        )}
      </div>
      
      {/* Clean Resume Layout */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        {sections.map((section, index) => {
          // Get section-specific colors
          const getSectionColor = (title: string) => {
            const lowerTitle = title.toLowerCase();
            if (lowerTitle.includes('contact') || lowerTitle.includes('personal') || lowerTitle.includes('general')) {
              return 'bg-blue-50 border-blue-200';
            }
            if (lowerTitle.includes('education')) {
              return 'bg-green-50 border-green-200';
            }
            if (lowerTitle.includes('experience') || lowerTitle.includes('work') || lowerTitle.includes('accomplishment')) {
              return 'bg-purple-50 border-purple-200';
            }
            if (lowerTitle.includes('skill')) {
              return 'bg-orange-50 border-orange-200';
            }
            if (lowerTitle.includes('summary') || lowerTitle.includes('objective') || lowerTitle.includes('qualification')) {
              return 'bg-indigo-50 border-indigo-200';
            }
            return 'bg-gray-50 border-gray-200';
          };

          const sectionColor = getSectionColor(section.title);

          return (
            <div key={index} className={`${index !== 0 ? 'border-t border-gray-200' : ''}`}>
              {/* Section Header */}
              <div className={`px-4 py-3 ${sectionColor} border-b border-gray-200`}>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 text-gray-600">
                    {getSectionIcon(section.title)}
                  </div>
                  <h4 className="font-semibold text-gray-900 text-sm uppercase tracking-wide">
                    {section.title}
                  </h4>
                </div>
              </div>
            
              {/* Section Content */}
              <div className="px-4 py-3">
                <div className="space-y-2">
                  {section.content.map((item, itemIndex) => {
                    const trimmedItem = item.trim();
                    
                    // Skip empty items and formatting-only items
                    if (!trimmedItem || 
                        trimmedItem.match(/^\*+$/) || 
                        trimmedItem === '--' || 
                        trimmedItem === '---' || 
                        trimmedItem === '```' ||
                        trimmedItem.match(/^[•\-\*,\.]+$/) ||
                        trimmedItem.match(/^[•\-\*,\.\s]+$/) ||
                        trimmedItem.length === 0) {
                      return null;
                    }
                    
                    // Clean up markdown formatting
                    const cleanItem = trimmedItem.replace(/^\*+|\*+$/g, '').replace(/^[,\.]\s*/, '').trim();
                    
                    // Skip if cleaning resulted in empty content
                    if (!cleanItem || cleanItem.length === 0) {
                      return null;
                    }
                    
                    // Check if it's a subsection header
                    if (trimmedItem.match(/^\*+[A-Za-z].*\*+$/) || cleanItem.match(/^[A-Z][a-z].*:$/)) {
                      return (
                        <div key={itemIndex} className="bg-gray-50 rounded px-3 py-2 border border-gray-200">
                          <h5 className="font-medium text-gray-900 text-sm">
                            {cleanItem.replace(/:$/, '')}
                          </h5>
                        </div>
                      );
                    }
                    
                    // Check if it looks like a job title, degree, or company
                    if (trimmedItem.match(/\d{4}/) || trimmedItem.match(/Bachelor|Master|PhD|University|College/i) || 
                        trimmedItem.match(/^[A-Z][^.]*[A-Z]/) || trimmedItem.includes(' - ') ||
                        trimmedItem.match(/Major:|Minor:|GPA:/)) {
                      return (
                        <div key={itemIndex} className="bg-gray-50 rounded px-3 py-2">
                          <div className="font-medium text-gray-900 text-sm">
                            {cleanItem}
                          </div>
                        </div>
                      );
                    }
                    
                    // Check if it's a bullet point or achievement
                    if (trimmedItem.startsWith('•') || trimmedItem.startsWith('-') || trimmedItem.startsWith('*') || 
                        trimmedItem.startsWith(',') || trimmedItem.startsWith('.')) {
                      return (
                        <div key={itemIndex} className="ml-4">
                          <p className="text-sm text-gray-700">
                            • {cleanItem}
                          </p>
                        </div>
                      );
                    }
                    
                    // Regular paragraph
                    return (
                      <div key={itemIndex}>
                        <p className="text-sm text-gray-700">
                          {cleanItem}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}