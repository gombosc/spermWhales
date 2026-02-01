'use client';

import { useState, useCallback } from 'react';

const GITHUB_ISSUES_URL = 'https://github.com/gombosc/spermWhales/issues/new';

type FeedbackType = 'bug' | 'feature' | 'general';

interface FeedbackOption {
  type: FeedbackType;
  label: string;
  icon: string;
  description: string;
}

const feedbackOptions: FeedbackOption[] = [
  {
    type: 'bug',
    label: 'Report Bug',
    icon: '!',
    description: 'Something is broken or not working as expected',
  },
  {
    type: 'feature',
    label: 'Feature Request',
    icon: '+',
    description: 'Suggest a new feature or improvement',
  },
  {
    type: 'general',
    label: 'General Feedback',
    icon: '?',
    description: 'Share thoughts, questions, or ideas',
  },
];

export default function BetaFeedback() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<FeedbackType | null>(null);
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = useCallback(() => {
    if (!feedback.trim() || !selectedType) return;

    // Create GitHub issue URL with pre-filled content
    const title = encodeURIComponent(`[${selectedType.toUpperCase()}] Beta Feedback`);
    const body = encodeURIComponent(
      `## Feedback Type\n${selectedType}\n\n## Description\n${feedback}\n\n## Environment\n- URL: ${window.location.href}\n- User Agent: ${navigator.userAgent}\n- Viewport: ${window.innerWidth}x${window.innerHeight}\n- Version: 1.0.0-beta.1`
    );

    window.open(`${GITHUB_ISSUES_URL}?title=${title}&body=${body}`, '_blank');
    setSubmitted(true);

    // Reset after showing confirmation
    setTimeout(() => {
      setIsOpen(false);
      setSelectedType(null);
      setFeedback('');
      setSubmitted(false);
    }, 2000);
  }, [feedback, selectedType]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setSelectedType(null);
    setFeedback('');
    setSubmitted(false);
  }, []);

  return (
    <>
      {/* Floating Feedback Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 group flex items-center gap-2 bg-[#0A0F1E] border border-[#00FFFF]/30 hover:border-[#00FFFF] px-4 py-3 rounded-full shadow-lg transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,255,255,0.3)]"
        aria-label="Send feedback"
      >
        <svg
          className="w-5 h-5 text-[#00FFFF]"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
        <span className="text-[#00FFFF] text-sm font-medium hidden sm:inline">
          Feedback
        </span>
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00FFFF] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-[#00FFFF]"></span>
        </span>
      </button>

      {/* Feedback Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Modal Content */}
          <div className="relative bg-[#0A0F1E] border border-[#00FFFF]/30 rounded-lg shadow-[0_0_30px_rgba(0,255,255,0.2)] w-full max-w-md overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[#00FFFF]/20">
              <div>
                <h2 className="text-[#00FFFF] text-lg font-bold">Beta Feedback</h2>
                <p className="text-gray-400 text-xs mt-1">v1.0.0-beta.1</p>
              </div>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-[#00FFFF] transition-colors p-1"
                aria-label="Close feedback"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Body */}
            <div className="p-4">
              {submitted ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto bg-[#00FFFF]/20 rounded-full flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-[#00FFFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-[#00FFFF] font-medium">Thank you!</p>
                  <p className="text-gray-400 text-sm mt-1">Your feedback helps improve the experience.</p>
                </div>
              ) : (
                <>
                  {/* Feedback Type Selection */}
                  {!selectedType ? (
                    <div className="space-y-2">
                      <p className="text-gray-300 text-sm mb-4">What would you like to share?</p>
                      {feedbackOptions.map((option) => (
                        <button
                          key={option.type}
                          onClick={() => setSelectedType(option.type)}
                          className="w-full flex items-center gap-4 p-3 rounded-lg border border-[#00FFFF]/20 hover:border-[#00FFFF]/50 hover:bg-[#00FFFF]/5 transition-all text-left group"
                        >
                          <div className="w-10 h-10 rounded-full bg-[#00FFFF]/10 flex items-center justify-center text-[#00FFFF] font-bold group-hover:bg-[#00FFFF]/20 transition-colors">
                            {option.icon}
                          </div>
                          <div>
                            <p className="text-gray-100 font-medium">{option.label}</p>
                            <p className="text-gray-500 text-xs">{option.description}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Back button */}
                      <button
                        onClick={() => setSelectedType(null)}
                        className="flex items-center gap-2 text-gray-400 hover:text-[#00FFFF] text-sm transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back
                      </button>

                      {/* Feedback Input */}
                      <div>
                        <label className="block text-gray-300 text-sm mb-2">
                          {feedbackOptions.find((o) => o.type === selectedType)?.label}
                        </label>
                        <textarea
                          value={feedback}
                          onChange={(e) => setFeedback(e.target.value)}
                          placeholder="Describe your feedback..."
                          className="w-full h-32 bg-black/30 border border-[#00FFFF]/20 rounded-lg p-3 text-gray-100 placeholder-gray-500 focus:border-[#00FFFF] focus:outline-none resize-none"
                          autoFocus
                        />
                        <p className="text-gray-500 text-xs mt-2">
                          This will open a GitHub issue with your feedback.
                        </p>
                      </div>

                      {/* Submit Button */}
                      <button
                        onClick={handleSubmit}
                        disabled={!feedback.trim()}
                        className="w-full py-3 bg-[#00FFFF]/20 hover:bg-[#00FFFF]/30 border border-[#00FFFF] text-[#00FFFF] rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Submit Feedback
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
