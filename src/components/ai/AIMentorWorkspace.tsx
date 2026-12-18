import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, Plus, Send, Trash2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { askAIMentor } from '../../services/api';
import { usePlatformData } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import { MentorMessage, MentorThread } from '../../types';

const SUGGESTED_PROMPTS = [
  "I have an idea but don't know where to start.",
  'How can I turn my project into a startup?',
  'What technology should I learn?',
  'How do I find teammates?',
  'How can I validate my idea?',
  'How do I protect my innovation?',
];

export function AIMentorWorkspace() {
  const { mentorThreads, saveMentorThreads } = usePlatformData();
  const { addToast } = useToast();

  const [activeThreadId, setActiveThreadId] = useState<string>(mentorThreads[0]?.id ?? '');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [lastNotice, setLastNotice] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const activeThread = mentorThreads.find((t) => t.id === activeThreadId) ?? mentorThreads[0];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeThread?.messages.length, sending]);

  const startNewThread = () => {
    const newThread: MentorThread = {
      id: `thread-${Date.now()}`,
      title: 'New Mentor Conversation',
      updatedAt: new Date().toISOString().slice(0, 10),
      messages: [],
    };
    const next = [newThread, ...mentorThreads];
    saveMentorThreads(next);
    setActiveThreadId(newThread.id);
    setLastNotice('');
  };

  const deleteThread = (threadId: string) => {
    const remaining = mentorThreads.filter((t) => t.id !== threadId);
    if (remaining.length === 0) {
      const fresh: MentorThread = {
        id: `thread-${Date.now()}`,
        title: 'New Mentor Conversation',
        updatedAt: new Date().toISOString().slice(0, 10),
        messages: [],
      };
      saveMentorThreads([fresh]);
      setActiveThreadId(fresh.id);
    } else {
      saveMentorThreads(remaining);
      if (activeThreadId === threadId) {
        setActiveThreadId(remaining[0].id);
      }
    }
    addToast({ type: 'info', title: 'Conversation removed' });
  };

  const handleSend = async (promptOverride?: string) => {
    const text = (promptOverride ?? input).trim();
    if (!text || sending) return;
    setInput('');
    setSending(true);

    const today = new Date().toISOString().slice(0, 10);
    const userMessage: MentorMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: today,
    };

    const currentThread: MentorThread = activeThread ?? {
      id: `thread-${Date.now()}`,
      title: text.slice(0, 46),
      updatedAt: today,
      messages: [],
    };

    const withUser: MentorThread = {
      ...currentThread,
      title: currentThread.messages.length === 0 ? text.slice(0, 46) : currentThread.title,
      updatedAt: today,
      messages: [...currentThread.messages, userMessage],
    };

    const updatedThreadsUser = mentorThreads.some((t) => t.id === withUser.id)
      ? mentorThreads.map((t) => (t.id === withUser.id ? withUser : t))
      : [withUser, ...mentorThreads];
    saveMentorThreads(updatedThreadsUser);
    setActiveThreadId(withUser.id);

    try {
      const res = await askAIMentor(text, currentThread.messages);
      setLastNotice(res.notice);
      const assistantMessage: MentorMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        source: res.source,
        reply: res.reply,
        timestamp: today,
      };
      const withReply: MentorThread = {
        ...withUser,
        messages: [...withUser.messages, assistantMessage],
      };
      saveMentorThreads(
        updatedThreadsUser.map((t) => (t.id === withReply.id ? withReply : t)),
      );
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Mentor response failed',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Conversation History Sidebar */}
      <aside className="lg:col-span-4 xl:col-span-3 bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-4">
        <Button variant="navy" size="sm" fullWidth onClick={startNewThread}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Conversation
        </Button>

        <div className="space-y-1">
          <p className="px-2 text-xs font-medium text-[#64748B]">Conversation History</p>
          <div className="divide-y divide-[#E2E8F0]/70 max-h-[420px] overflow-y-auto">
            {mentorThreads.map((thread) => {
              const isActive = activeThread?.id === thread.id;
              return (
                <div
                  key={thread.id}
                  className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2.5 transition-colors ${
                    isActive ? 'bg-[#F6F8FA]' : 'hover:bg-[#F6F8FA]/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveThreadId(thread.id)}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <p className={`text-xs truncate ${isActive ? 'font-semibold text-[#102A43]' : 'font-medium text-[#172B3A]'}`}>
                      {thread.title}
                    </p>
                    <p className="font-mono text-[11px] text-[#64748B] tabular-nums mt-0.5">
                      {thread.messages.length} msgs · {thread.updatedAt}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteThread(thread.id)}
                    aria-label="Delete conversation"
                    className="p-1 text-[#94A3B8] hover:text-red-600 cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Chat Window */}
      <div className="lg:col-span-8 xl:col-span-9 bg-white border border-[#E2E8F0] rounded-xl flex flex-col min-h-[600px] max-h-[760px]">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#102A43]">AI Innovation Mentor</h2>
            <p className="text-xs text-[#64748B]">
              Beginner-friendly guidance on starting, building, validating, recruiting, and protecting ideas.
            </p>
          </div>
          {lastNotice && (
            <span className="text-[11px] text-[#64748B] max-w-sm text-right">{lastNotice}</span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
          {!activeThread || activeThread.messages.length === 0 ? (
            <div className="py-8 max-w-2xl mx-auto space-y-6">
              <div className="text-center space-y-2">
                <div className="mx-auto h-11 w-11 rounded-lg bg-[#F6F8FA] text-[#15966B] flex items-center justify-center">
                  <MessageSquare className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-[#102A43]">Ask a question to get started</h3>
                <p className="text-sm text-[#64748B]">
                  Pick a suggested prompt below or ask anything about turning your project into real-world impact.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="text-left rounded-lg border border-[#E2E8F0] bg-[#F6F8FA] hover:bg-white hover:border-[#15966B] px-4 py-3 text-sm text-[#102A43] transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            activeThread.messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[82%] rounded-xl bg-[#102A43] text-white px-4 py-3 text-sm leading-relaxed">
                      {msg.text}
                    </div>
                  </div>
                );
              }
              const r = msg.reply;
              if (!r) return null;
              return (
                <div key={msg.id} className="flex justify-start">
                  <div className="max-w-[92%] rounded-xl bg-[#F6F8FA] border border-[#E2E8F0] p-5 space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-[#E2E8F0]">
                      <h3 className="text-base font-semibold text-[#102A43]">{r.headline}</h3>
                      <span className="text-[11px] font-medium text-[#15966B]">
                        {msg.source === 'gemini-live' ? 'Gemini Guidance' : 'Local Mentor Mode'}
                      </span>
                    </div>

                    <p className="text-sm text-[#172B3A] leading-relaxed">{r.explanation}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      <div>
                        <p className="text-xs font-semibold text-[#102A43]">Development Roadmap</p>
                        <ul className="mt-1.5 space-y-1.5 text-xs text-[#172B3A] leading-relaxed list-disc pl-4">
                          {r.roadmap.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#102A43]">Project Milestones</p>
                        <ul className="mt-1.5 space-y-1.5 text-xs text-[#172B3A] leading-relaxed list-disc pl-4">
                          {r.milestones.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#102A43]">Technical Recommendations</p>
                        <ul className="mt-1.5 space-y-1.5 text-xs text-[#64748B] leading-relaxed list-disc pl-4">
                          {r.technicalRecommendations.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#102A43]">Learning Suggestions</p>
                        <ul className="mt-1.5 space-y-1.5 text-xs text-[#64748B] leading-relaxed list-disc pl-4">
                          {r.learningSuggestions.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E2E8F0]">
                      <p className="text-xs font-semibold text-[#15966B]">Practical Next Steps</p>
                      <ul className="mt-1 space-y-1 text-xs text-[#172B3A] list-disc pl-4">
                        {r.nextSteps.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })
          )}
          {sending && (
            <div className="flex justify-start">
              <div className="rounded-xl bg-[#F6F8FA] border border-[#E2E8F0] px-4 py-3 text-sm text-[#64748B]">
                Preparing mentor guidance...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick prompts strip + input */}
        <div className="border-t border-[#E2E8F0] p-4 space-y-3 bg-white rounded-b-xl">
          {activeThread && activeThread.messages.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {SUGGESTED_PROMPTS.slice(0, 4).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handleSend(p)}
                  className="text-xs text-[#172B3A] bg-[#F6F8FA] hover:bg-[#E2E8F0]/70 border border-[#E2E8F0] rounded-lg px-3 py-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2.5"
          >
            <label htmlFor="mentor-input" className="sr-only">Ask the AI Innovation Mentor</label>
            <input
              id="mentor-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about starting an idea, choosing technology, finding teammates, or protecting IP..."
              className="flex-1 rounded-lg bg-white border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#172B3A] placeholder:text-[#94A3B8] focus:border-[#15966B] min-h-[42px]"
            />
            <Button variant="primary" type="submit" loading={sending}>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
