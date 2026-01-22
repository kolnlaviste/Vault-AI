'use client'
import { useState } from 'react';
import { chatWithVault } from '@/app/actions/analyze';
import { supabase } from '@/lib/supabase';
import { MessageSquare, Send, User, Bot, X } from 'lucide-react';

export default function VaultChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{role: string, content: string}[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const { data: txs } = await supabase.from('transactions').select('*');
    const aiResponse = await chatWithVault([...messages, userMsg], txs || []);
    
    setMessages(prev => [...prev, { role: 'assistant', content: aiResponse || '' }]);
    setLoading(false);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-all z-50"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-[500px] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden z-50 animate-in slide-in-from-bottom-5">
          <div className="p-4 bg-blue-600 text-white font-bold flex items-center gap-2">
            <Bot size={20} /> VaultAI Assistant
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.length === 0 && (
              <p className="text-center text-slate-400 text-sm mt-10 italic">Ask me anything about your spending!</p>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                  m.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-slate-800 shadow-sm border border-slate-100 rounded-tl-none'
                }`}>
                  {m.content}
                </div>
              </div>
            ))}
            {loading && <div className="text-xs text-slate-400 animate-pulse">VaultAI is thinking...</div>}
          </div>

          <div className="p-4 border-t bg-white flex gap-2">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="How much did I spend on food?"
              className="flex-1 text-sm outline-none p-2 bg-slate-100 rounded-lg"
            />
            <button onClick={handleSend} className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700">
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}