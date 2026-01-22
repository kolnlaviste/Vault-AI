'use client'
import { Calendar, Tag, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

// Notice we are accepting 'transactions' as a prop here
export default function TransactionList({ transactions }: { transactions: any[] }) {
  
  // If the array is empty (like after a sync or clear), show this
  if (!transactions || transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <p className="italic font-medium">No ledger activity found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {transactions.map((t) => (
        <div key={t.id} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-all border border-transparent hover:border-slate-100 group">
          <div className="flex items-center gap-4">
            <div className={`p-2.5 rounded-xl ${t.amount > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
              {t.amount > 0 ? <ArrowUpCircle size={20} /> : <ArrowDownCircle size={20} />}
            </div>
            <div>
              <p className="font-bold text-slate-800 leading-tight">{t.description}</p>
              <div className="flex items-center gap-3 text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                <span className="flex items-center gap-1"><Calendar size={12}/> {t.date}</span>
                <span className="flex items-center gap-1"><Tag size={12}/> {t.category || 'General'}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className={`font-black text-lg tracking-tight ${t.amount > 0 ? 'text-emerald-600' : 'text-slate-900'}`}>
              {t.amount > 0 ? '+' : ''}{t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}