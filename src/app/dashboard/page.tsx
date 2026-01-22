'use client'
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { 
  LayoutDashboard, LogOut, Wallet, ArrowUpCircle, 
  ArrowDownCircle, RefreshCw, PieChart as PieIcon, List, Trash2 
} from 'lucide-react';

// Components
import CsvUploader from '@/components/CsvUploader';
import TransactionList from '@/components/TransactionList';
import SpendingChart from '@/components/SpendingChart';
import VaultChat from '@/components/VaultChat';

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [stats, setStats] = useState({ balance: 0, income: 0, expenses: 0 });
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const fetchData = async () => {
    setIsSyncing(true);
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false });

    if (!error && data) {
      setTransactions(data);
      const inc = data.filter(t => t.amount > 0).reduce((acc, t) => acc + t.amount, 0);
      const exp = data.filter(t => t.amount < 0).reduce((acc, t) => acc + t.amount, 0);
      setStats({
        income: inc,
        expenses: Math.abs(exp),
        balance: inc + exp
      });
    }
    setIsSyncing(false);
    setLoading(false);
  };

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
      } else {
        setUser(user);
        fetchData();
      }
    };
    init();

    // Real-time listener: Auto-refreshes UI when database changes
    const channel = supabase
      .channel('db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => fetchData())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [router]);

  // Clears the Database AND the local UI state simultaneously
  const handleClearVault = async () => {
    if (!confirm("Are you sure? This will permanently delete all your transaction data.")) return;
    
    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('user_id', user.id);

      if (error) throw error;
      
      // Reset local state to clear Ledger, Chart, and Stats instantly
      setTransactions([]);
      setStats({ balance: 0, income: 0, expenses: 0 });
      
    } catch (error: any) {
      console.error("Delete Failed:", error);
      alert(`Could not clear vault: ${error.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-slate-50">
      <RefreshCw className="animate-spin text-blue-600" size={32} />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans pb-20">
      {/* Navbar */}
      <nav className="border-b bg-white/70 backdrop-blur-md sticky top-0 z-30 p-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2 font-black text-blue-600 text-xl tracking-tight">
            <div className="bg-blue-600 text-white p-1.5 rounded-lg"><LayoutDashboard size={20} /></div>
            VaultAI
          </div>
          <button 
            onClick={async () => { await supabase.auth.signOut(); router.push('/login'); }}
            className="text-sm font-bold text-slate-500 hover:text-red-600 transition-colors flex items-center gap-2"
          >
            <LogOut size={18} /> Exit
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 lg:p-10 space-y-10">
        
        {/* Actions Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Financial Command</h1>
            <p className="text-slate-500 mt-1 font-medium italic truncate max-w-[300px]">Secure Vault: {user?.email}</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <button 
              onClick={handleClearVault}
              disabled={isDeleting || transactions.length === 0}
              className="flex items-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-600 px-6 py-3.5 rounded-2xl font-bold text-sm transition-all disabled:opacity-30 active:scale-95 border border-rose-100"
            >
              <Trash2 size={18} />
              {isDeleting ? "Wiping..." : "Clear Vault"}
            </button>

            <button 
              onClick={fetchData} 
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-7 py-3.5 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-blue-100 active:scale-95"
            >
              <RefreshCw size={18} className={isSyncing ? "animate-spin" : ""} /> 
              Sync Data
            </button>
          </div>
        </header>

        {/* Stats Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard title="Net Worth" value={stats.balance} icon={<Wallet />} />
          <StatCard title="Inflow" value={stats.income} icon={<ArrowUpCircle />} color="text-emerald-600" />
          <StatCard title="Outflow" value={stats.expenses} icon={<ArrowDownCircle />} color="text-rose-600" />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Analytics & Import */}
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
              <div className="flex items-center gap-2 mb-6 font-bold text-slate-800 uppercase tracking-widest text-[11px]">
                <PieIcon size={16} className="text-blue-500" /> Spending Mix
              </div>
              <div className="min-h-[380px] flex items-center justify-center">
                {transactions.length > 0 ? (
                  <SpendingChart data={transactions} />
                ) : (
                  <p className="text-slate-300 text-sm italic text-center px-10">Upload data to see breakdown</p>
                )}
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200">
              <h3 className="font-bold mb-6 text-slate-800">New Import</h3>
              <CsvUploader />
            </div>
          </div>

          {/* Right Column: Ledger Activity */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full min-h-[600px]">
              <div className="p-7 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                <h2 className="font-bold text-lg flex items-center gap-2">
                  <List size={18} className="text-blue-500" /> Ledger Activity
                </h2>
                <span className="text-[10px] font-black bg-white border border-slate-200 px-4 py-1.5 rounded-full text-slate-400 uppercase tracking-widest shadow-sm">
                  {transactions.length} Records
                </span>
              </div>
              <div className="p-4 overflow-y-auto max-h-[800px]">
                {/* Passing transactions state ensures the list resets when state is cleared */}
                <TransactionList transactions={transactions} />
              </div>
            </div>
          </div>
        </div>
      </main>

      <VaultChat />
    </div>
  );
}

function StatCard({ title, value, icon, color = "text-slate-900" }: any) {
  return (
    <div className="bg-white p-7 rounded-[2.5rem] border border-slate-200 shadow-sm flex items-center gap-6 hover:translate-y-[-2px] transition-all">
      <div className="p-4 bg-slate-50 rounded-2xl text-blue-600 shadow-inner">{icon}</div>
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-1">{title}</p>
        <p className={`text-3xl font-black tracking-tight ${color}`}>
          ${value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </p>
      </div>
    </div>
  );
}