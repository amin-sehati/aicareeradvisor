'use client';

import { useState } from 'react';
import { ResumeAnalysis } from './components/ResumeAnalysis';

export default function Chat() {
  const [input, setInput] = useState('');
  const [resumeContent, setResumeContent] = useState<string | null>(null);
  const [resumeFileName, setResumeFileName] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'resume' | 'chat'>('resume');

  // Manual message management instead of useChat
  const [messages, setMessages] = useState<Array<{
    id: string;
    role: 'user' | 'assistant';
    parts: Array<{ type: string; text: string }>;
  }>>([]);
  
  // Track loading state manually
  const [isLoading, setIsLoading] = useState(false);

  // Function to remove resume and reset chat
  const removeResume = () => {
    if (window.confirm('Are you sure you want to remove the current resume? This will also clear the chat history.')) {
      setResumeContent(null);
      setResumeFileName('');
      setMessages([]);
      setInput('');
    }
  };

  // Function to extract text from PDF using server-side API
  const extractResumeText = async (file: File): Promise<string> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/extract-pdf', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `Server error: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Check if this is a placeholder response
      if (data.isPlaceholder) {
        return `${data.text}\n\n[Note: This is a template structure. The AI will work with you to fill in the actual details from your resume during our conversation.]`;
      }
      
      const rawText = data.text || 'No text content found in PDF';
      
      // Format the resume using AI
      try {
        const formatResponse = await fetch('/api/format-resume', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ resumeText: rawText }),
        });
        
        if (formatResponse.ok) {
          const formatData = await formatResponse.json();
          return formatData.formattedText || rawText;
        } else {
          console.warn('Resume formatting failed, using original text');
          return rawText;
        }
      } catch (formatError) {
        console.warn('Resume formatting error:', formatError);
        return rawText;
      }
      
    } catch (error) {
      console.error('Error extracting PDF text:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      return `Error: Could not extract text from PDF. ${errorMessage}`;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Resume Analysis AI</h1>
              </div>
            </div>
            
            {resumeFileName && (
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="truncate max-w-xs">{resumeFileName}</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Navigation Tabs */}
        <div className="border-t border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex space-x-8" aria-label="Tabs">
              <button
                onClick={() => setActiveTab('resume')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'resume'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>Resume Content</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('chat')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'chat'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <span>AI Assistant</span>
                  {messages.length > 0 && (
                    <span className="bg-blue-100 text-blue-600 text-xs px-2 py-0.5 rounded-full">
                      {messages.length}
                    </span>
                  )}
                </div>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-[calc(100vh-12rem)]">
          
          {/* Resume Content Tab */}
          {activeTab === 'resume' && (
            <div className="h-full flex flex-col">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Resume Content</h2>
                    <p className="text-sm text-gray-600 mt-1">Upload and view your resume</p>
                  </div>
                  {resumeContent && (
                    <button
                      onClick={() => setActiveTab('chat')}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors text-sm"
                    >
                      <span>Ask Questions</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6">
                {!resumeContent ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center max-w-sm">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Your Resume</h3>
                      <p className="text-gray-600 text-sm mb-6">Upload a PDF resume to get started with AI-powered analysis</p>
                      
                      <label className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                        isLoading 
                          ? 'bg-gray-400 cursor-not-allowed' 
                          : 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
                      } text-white`}>
                        {isLoading ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                          </svg>
                        )}
                        {isLoading ? 'Processing...' : 'Choose PDF File'}
                        <input
                          type="file"
                          accept="application/pdf"
                          className="hidden"
                          disabled={isLoading}
                          onChange={async (event) => {
                            if (event.target.files && event.target.files[0]) {
                              setIsLoading(true);
                              try {
                                const file = event.target.files[0];
                                setResumeFileName(file.name);
                                const text = await extractResumeText(file);
                                setResumeContent(text);
                              } catch (error) {
                                console.error('Error processing PDF:', error);
                                setResumeContent('Error processing PDF. Please try again with a different file.');
                              } finally {
                                setIsLoading(false);
                              }
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <ResumeAnalysis content={resumeContent} onRemove={removeResume} />
                )}
              </div>
            </div>
          )}

          {/* AI Assistant Tab */}
          {activeTab === 'chat' && (
            <div className="h-full flex flex-col">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">AI Assistant</h2>
                    <p className="text-sm text-gray-600 mt-1">Ask questions about your resume</p>
                  </div>
                  {!resumeContent && (
                    <button
                      onClick={() => setActiveTab('resume')}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors text-sm"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      <span>Upload Resume</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-4 max-w-4xl mx-auto">
                  {messages.length === 0 && !resumeContent && (
                    <div className="text-center py-12">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No Resume Uploaded</h3>
                      <p className="text-gray-600 text-sm mb-4">Upload a resume first to start asking questions</p>
                      <button
                        onClick={() => setActiveTab('resume')}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors text-sm"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <span>Upload Resume</span>
                      </button>
                    </div>
                  )}

                  {messages.length === 0 && resumeContent && (
                    <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                      <div className="flex items-center gap-3 mb-3">
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-lg font-semibold text-blue-900">Ready to Chat!</span>
                      </div>
                      <p className="text-blue-800 mb-4">
                        Your resume has been analyzed. Ask me anything about it - I can help with skills analysis, career advice, improvements, or job tailoring.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setInput("What are the key skills in my resume?")}
                          className="text-sm bg-blue-100 text-blue-800 px-3 py-2 rounded-lg hover:bg-blue-200 transition-colors"
                        >
                          Key Skills
                        </button>
                        <button
                          onClick={() => setInput("Summarize my work experience")}
                          className="text-sm bg-blue-100 text-blue-800 px-3 py-2 rounded-lg hover:bg-blue-200 transition-colors"
                        >
                          Experience
                        </button>
                        <button
                          onClick={() => setInput("How can I improve my resume?")}
                          className="text-sm bg-blue-100 text-blue-800 px-3 py-2 rounded-lg hover:bg-blue-200 transition-colors"
                        >
                          Improvements
                        </button>
                        <button
                          onClick={() => setInput("Help me tailor my resume for a job")}
                          className="text-sm bg-blue-100 text-blue-800 px-3 py-2 rounded-lg hover:bg-blue-200 transition-colors"
                        >
                          Job Tailoring
                        </button>
                      </div>
                    </div>
                  )}

                  {messages.map(m => (
                    <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-2xl rounded-lg p-4 ${
                        m.role === 'user'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}>
                        <div className="flex items-center gap-2 mb-2">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                            m.role === 'user' ? 'bg-blue-500' : 'bg-gray-600 text-white'
                          }`}>
                            {m.role === 'user' ? 'U' : 'AI'}
                          </div>
                          <span className="text-sm opacity-75">
                            {m.role === 'user' ? 'You' : 'Assistant'}
                          </span>
                        </div>
                        <div className="text-sm leading-relaxed">
                          {m.parts.map((part, index) => (
                            part.type === 'text' && (
                              <div key={index} className="whitespace-pre-wrap">
                                {part.text}
                              </div>
                            )
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}

                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-6 h-6 rounded-full bg-gray-600 flex items-center justify-center text-xs font-medium text-white">
                            AI
                          </div>
                          <span className="text-sm opacity-75">Assistant</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Chat Input */}
              <div className="border-t border-gray-200 p-6">
                <div className="max-w-4xl mx-auto">
                  <form
                    onSubmit={async event => {
                      event.preventDefault();
                      if (!input.trim()) return;

                      setIsLoading(true);

                      try {
                        const response = await fetch('/api/chat', {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                          },
                          body: JSON.stringify({
                            messages: [
                              ...messages,
                              {
                                role: 'user',
                                parts: [{ type: 'text', text: input }],
                              }
                            ],
                            resumeContext: resumeContent,
                          }),
                        });

                        if (response.ok) {
                          const userMessage = {
                            id: Date.now().toString(),
                            role: 'user' as const,
                            parts: [{ type: 'text', text: input }],
                          };

                          const reader = response.body?.getReader();
                          if (reader) {
                            let aiResponse = '';
                            const decoder = new TextDecoder();

                            setMessages(prev => [...prev, userMessage]);

                            const aiMessageId = (Date.now() + 1).toString();
                            setMessages(prev => [...prev, {
                              id: aiMessageId,
                              role: 'assistant' as const,
                              parts: [{ type: 'text', text: '' }],
                            }]);

                            while (true) {
                              const { done, value } = await reader.read();
                              if (done) break;

                              const chunk = decoder.decode(value);
                              aiResponse += chunk;

                              setMessages(prev => prev.map(msg => 
                                msg.id === aiMessageId 
                                  ? { ...msg, parts: [{ type: 'text', text: aiResponse }] }
                                  : msg
                              ));
                            }
                          }
                        }

                        setInput('');
                      } finally {
                        setIsLoading(false);
                      }
                    }}
                    className="flex gap-3"
                  >
                    <input
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={input}
                      placeholder={resumeContent ? "Ask questions about your resume..." : "Upload a resume first to start chatting..."}
                      onChange={e => setInput(e.target.value)}
                      disabled={isLoading || !resumeContent}
                    />

                    <button
                      type="submit"
                      disabled={isLoading || !input.trim() || !resumeContent}
                      className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                    >
                      {isLoading ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                      )}
                      Send
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}