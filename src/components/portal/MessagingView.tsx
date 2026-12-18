import React, { useMemo, useState } from 'react';
import { MessageSquare, Paperclip, Send } from 'lucide-react';
import { Button } from '../ui/Button';
import { SearchBar } from '../ui/SearchBar';
import { usePortal } from '../../context/PortalContext';
import { useToast } from '../../context/ToastContext';
import { SafeFileMeta } from '../../types/portal';

export function MessagingView() {
  const { state, currentAccount, sendMessage, markConversationRead } = usePortal();
  const { addToast } = useToast();

  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string>('');
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState<SafeFileMeta | undefined>();

  const myConvs = useMemo(() => {
    if (!currentAccount) return [];
    const q = query.trim().toLowerCase();
    return state.conversations
      .filter((c) => c.participantIds.includes(currentAccount.id))
      .filter((c) => !q || c.title.toLowerCase().includes(q) || c.participantNames.some((n) => n.toLowerCase().includes(q)))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [currentAccount, query, state.conversations]);

  const activeConv = myConvs.find((c) => c.id === activeId) ?? myConvs[0] ?? null;

  const convMessages = useMemo(
    () => (activeConv ? state.messages.filter((m) => m.conversationId === activeConv.id) : []),
    [activeConv, state.messages],
  );

  if (!currentAccount) return null;

  const handleSelect = (id: string) => {
    setActiveId(id);
    markConversationRead(id);
  };

  const handleAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAttachment({
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      uploadedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || (!draft.trim() && !attachment)) return;
    const ok = sendMessage(activeConv.id, draft, attachment);
    if (ok) {
      setDraft('');
      setAttachment(undefined);
      addToast({ type: 'success', title: 'Message saved', description: 'Stored in persistent demo thread.' });
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-[#64748B]">
        Local demo messaging (persistent across refreshes; not real-time sockets). Supports Student ↔ Student, Student ↔ Partner, and Project Group conversations.
      </p>
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[480px]">
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E2E8F0] flex flex-col">
          <div className="p-3 border-b border-[#E2E8F0]">
            <SearchBar value={query} onChange={setQuery} placeholder="Search conversations..." />
          </div>
          <div className="divide-y divide-[#E2E8F0] overflow-y-auto flex-1">
            {myConvs.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#64748B]">
                No conversations yet. Start a direct chat from Discover Students, Team Projects, or Applications.
              </div>
            ) : (
              myConvs.map((c) => {
                const unread = c.unreadBy.includes(currentAccount.id);
                const selected = c.id === activeConv?.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelect(c.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${selected ? 'bg-[#F6F8FA]' : 'hover:bg-[#F6F8FA]/60'}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm truncate ${unread || selected ? 'font-semibold text-[#102A43]' : 'font-medium text-[#172B3A]'}`}>
                        {c.title}
                      </p>
                      {unread && <span className="h-2 w-2 rounded-full bg-[#15966B] shrink-0 mt-1.5" />}
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-1">
                      {c.type === 'group' ? 'Group workspace' : 'Direct message'} · {c.updatedAt}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <div className="lg:col-span-8 flex flex-col">
          {!activeConv ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-[#64748B]">
              <MessageSquare className="h-8 w-8 text-[#CBD5E1] mb-2" />
              <p className="text-sm font-medium text-[#102A43]">Select a conversation</p>
            </div>
          ) : (
            <>
              <div className="px-5 py-3.5 border-b border-[#E2E8F0]">
                <h2 className="text-sm font-semibold text-[#102A43]">{activeConv.title}</h2>
                <p className="text-xs text-[#64748B] truncate">
                  Members: {activeConv.participantNames.join(', ')}
                </p>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F6F8FA]/50 max-h-[360px]">
                {convMessages.map((m) => {
                  const mine = m.senderId === currentAccount.id;
                  return (
                    <div key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                      <div className={`max-w-[82%] rounded-xl px-4 py-2.5 text-sm ${mine ? 'bg-[#102A43] text-white' : 'bg-white border border-[#E2E8F0] text-[#172B3A]'}`}>
                        <p className={`text-[11px] font-medium mb-0.5 ${mine ? 'text-[#20B486]' : 'text-[#15966B]'}`}>
                          {m.senderName}
                        </p>
                        {m.text && <p className="leading-relaxed">{m.text}</p>}
                        {m.attachmentMeta && (
                          <p className={`mt-1.5 inline-flex items-center gap-1 text-xs ${mine ? 'text-white/80' : 'text-[#64748B]'}`}>
                            <Paperclip className="h-3 w-3" />
                            {m.attachmentMeta.fileName} ({m.attachmentMeta.sizeLabel})
                          </p>
                        )}
                      </div>
                      <span className="font-mono text-[10px] text-[#94A3B8] mt-1 tabular-nums">{m.timestamp}</span>
                    </div>
                  );
                })}
              </div>
              <form onSubmit={handleSend} className="p-3.5 border-t border-[#E2E8F0] flex flex-col gap-2 bg-white">
                {attachment && (
                  <div className="flex items-center justify-between text-xs bg-[#F6F8FA] rounded px-2.5 py-1.5">
                    <span className="inline-flex items-center gap-1 text-[#102A43]">
                      <Paperclip className="h-3 w-3 text-[#15966B]" />
                      {attachment.fileName} ({attachment.sizeLabel})
                    </span>
                    <button type="button" onClick={() => setAttachment(undefined)} className="text-[#64748B] hover:text-red-600 cursor-pointer">Remove</button>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <label className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] hover:text-[#102A43] cursor-pointer shrink-0" title="Attach file metadata (demo)">
                    <Paperclip className="h-4 w-4" />
                    <input type="file" onChange={handleAttach} className="sr-only" />
                  </label>
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Write a message..."
                    className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#172B3A] min-h-[40px]"
                  />
                  <Button variant="primary" size="sm" type="submit">
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
