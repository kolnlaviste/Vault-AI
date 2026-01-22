'use client'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export default function SpendingChart({ data }: { data: any[] }) {
  // 1. Filter only expenses and group by category
  const chartData = data.reduce((acc: any[], curr) => {
    if (curr.amount >= 0) return acc; // Ignore income
    const cat = curr.category || 'Other';
    const existing = acc.find(item => item.name === cat);
    if (existing) {
      existing.value += Math.abs(curr.amount);
    } else {
      acc.push({ name: cat, value: Math.abs(curr.amount) });
    }
    return acc;
  }, []);

  // Professional color palette
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f43f5e'];

  return (
      <div className="h-[350px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie 
              data={chartData} 
              innerRadius={70} 
              outerRadius={90} 
              paddingAngle={5} 
              dataKey="value"
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
              itemStyle={{ fontSize: '12px', fontWeight: '600' }}
            />
            <Legend 
              verticalAlign="bottom" 
              align="center"
              iconType="circle"
              layout="horizontal"
              wrapperStyle={{ 
                paddingTop: '20px',
                fontSize: '11px',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
  );
}