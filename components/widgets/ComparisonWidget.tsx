import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { RepairVsTradeData } from '../../types';
import { ArrowRightLeft } from 'lucide-react';

interface Props {
  data: RepairVsTradeData;
}

export const ComparisonWidget: React.FC<Props> = ({ data }) => {
  const chartData = [
    {
      name: 'Keep & Repair',
      cost: data.repairScenario.totalCost5Years,
      color: '#64748b' // Slate 500
    },
    {
      name: 'Trade & Buy',
      cost: data.tradeScenario.totalCost5Years,
      color: '#2563eb' // Blue 600
    }
  ];

  const difference = data.repairScenario.totalCost5Years - data.tradeScenario.totalCost5Years;
  const isTradeBetter = difference > 0;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5 w-full max-w-md my-2">
      <h3 className="text-sm font-semibold text-slate-800 mb-1 flex items-center gap-2">
        <ArrowRightLeft className="w-4 h-4 text-blue-600" />
        5-Year Total Cost of Ownership
      </h3>
      <p className="text-xs text-slate-500 mb-4">
        Comparing cost to repair vs. trading for a new vehicle.
      </p>

      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
            <XAxis type="number" hide />
            <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
            <Tooltip 
                cursor={{fill: 'transparent'}}
                formatter={(value: number) => [`$${value.toLocaleString()}`, 'Total Cost']}
            />
            <Bar dataKey="cost" radius={[0, 4, 4, 0]} barSize={32}>
                {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className={`mt-4 p-3 rounded-md text-sm flex items-start gap-2 ${isTradeBetter ? 'bg-green-50 text-green-800' : 'bg-slate-50 text-slate-700'}`}>
        <div className={`mt-1 w-2 h-2 rounded-full ${isTradeBetter ? 'bg-green-500' : 'bg-slate-400'}`}></div>
        <div>
            {isTradeBetter ? (
                <>
                    <strong>Recommendation: Consider Trading.</strong>
                    <p className="text-xs mt-1 opacity-90">
                        You could save roughly <strong>${Math.abs(difference).toLocaleString()}</strong> over 5 years by trading now, avoiding future repair costs and depreciation.
                    </p>
                </>
            ) : (
                <>
                    <strong>Recommendation: Keep & Repair.</strong>
                    <p className="text-xs mt-1 opacity-90">
                        It is currently more economical to repair your vehicle. Keeping it saves roughly <strong>${Math.abs(difference).toLocaleString()}</strong> compared to buying new.
                    </p>
                </>
            )}
        </div>
      </div>
    </div>
  );
};