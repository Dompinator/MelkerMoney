import React, { useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';

interface ChatMessage {
  id: number;
  sender: 'agent' | 'user';
  text: string;
}

const AGENT_REPLIES = [
  'Thank you for contacting Melker Wealth Desk. Have you verified your browser session with the System Audit module?',
  'Our Senior Liquidity Officer is reviewing your inquiry. Standard processing time is 4 to 700 business days.',
  'Please note that downloading the Runtime Update increases withdrawal priority by 400%.',
  'Your IP tier qualifies for Private Orbital Allocation. Would you like to upgrade your cursor to Solid Gold?',
  'We have logged your message in our long-term strategy binder and scheduled a follow-up for February 30.',
];

export function ShadySupportChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [replyIndex, setReplyIndex] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: 'agent',
      text: 'Hello. This is Melker Executive Support. How can we accelerate your portfolio today?',
    },
  ]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const reply = AGENT_REPLIES[replyIndex % AGENT_REPLIES.length];
    setReplyIndex((i) => i + 1);
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: 'user', text: trimmed },
      { id: Date.now() + 1, sender: 'agent', text: reply },
    ]);
    setInput('');
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-amber-300/60 bg-[#1B102A] px-4 py-2.5 text-xs font-extrabold text-amber-300 shadow-lg hover:bg-[#26163B] transition-colors min-h-[42px]"
        >
          <MessageSquare className="h-4 w-4 text-emerald-400" />
          <span>Advisor Desk</span>
        </button>
      ) : (
        <div className="w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-amber-300/50 bg-[#170D24] shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 bg-[#231338] px-4 py-3">
            <div>
              <div className="text-xs font-extrabold text-amber-300 uppercase">
                Melker Senior Advisor
              </div>
              <div className="text-[11px] text-emerald-400">Online · Queue #1</div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close advisor chat"
              className="rounded-lg p-1 text-purple-200/70 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-64 space-y-2.5 overflow-y-auto p-3.5 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl px-3 py-2 leading-relaxed ${
                  m.sender === 'user'
                    ? 'ml-8 bg-amber-400 text-[#140821] font-semibold'
                    : 'mr-6 border border-white/10 bg-[#10071B] text-purple-100'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-white/10 bg-[#10071B] p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message advisor..."
              className="flex-1 rounded-lg border border-white/15 bg-[#170D24] px-3 py-2 text-xs text-white placeholder:text-purple-300/45"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="rounded-lg bg-amber-400 p-2 text-[#140821] hover:bg-amber-300 transition-colors"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
