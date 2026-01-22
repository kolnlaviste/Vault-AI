'use client'
import { useState } from 'react';
import Papa from 'papaparse';
import { supabase } from '@/lib/supabase';
import { Upload, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function CsvUploader() {
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setStatus(null);

    // 1. Start parsing the file
    Papa.parse(file, {
      header: true,         // Uses the first row of your CSV as object keys
      skipEmptyLines: true,
      dynamicTyping: true,  // Automatically converts "-45.00" string to a number
      complete: async (results) => {
        try {
          // 2. Get current user ID for the user_id column
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) throw new Error("Please log in first");

          // 3. Map the CSV rows to your database columns
          const formattedData = results.data.map((row: any) => ({
            user_id: user.id,
            // We use 'row.Date || row.date' to handle different CSV naming styles
            date: row.Date || row.date || new Date().toISOString().split('T')[0],
            description: row.Description || row.description || 'No description',
            amount: parseFloat(row.Amount || row.amount || 0),
            category: row.Category || row.category || 'General'
          }));

          // 4. Batch insert all rows at once to Supabase
          const { error } = await supabase.from('transactions').insert(formattedData);

          if (error) throw error;
          setStatus({ type: 'success', msg: `Imported ${formattedData.length} transactions!` });
        } catch (err: any) {
          setStatus({ type: 'error', msg: err.message || "Failed to upload" });
        } finally {
          setIsUploading(false);
          e.target.value = ''; // Reset input
        }
      }
    });
  };

  return (
    <div className="w-full">
      <label className={`
        relative flex flex-col items-center justify-center w-full h-40 
        border-2 border-dashed rounded-2xl cursor-pointer transition-all
        ${isUploading ? 'bg-slate-50 border-blue-300' : 'hover:bg-slate-50 border-slate-300'}
      `}>
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          {isUploading ? (
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-3" />
          ) : (
            <Upload className="w-10 h-10 text-slate-400 mb-3" />
          )}
          <p className="mb-2 text-sm text-slate-700 font-semibold text-center">
            {isUploading ? "Syncing with Vault..." : "Click to upload bank CSV"}
          </p>
          <p className="text-xs text-slate-400">Date, Description, Amount</p>
        </div>
        <input type="file" className="hidden" accept=".csv" onChange={handleFileUpload} disabled={isUploading} />
      </label>

      {status && (
        <div className={`mt-4 p-4 rounded-xl flex items-center gap-3 text-sm font-medium
          ${status.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
          {status.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          {status.msg}
        </div>
      )}
    </div>
  );
}