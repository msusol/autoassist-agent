import React from 'react';
import { Calculator, Percent } from 'lucide-react';
import { FinanceScenario } from '../../types';

interface Props {
  data: FinanceScenario;
}

export const FinanceWidget: React.FC<Props> = ({ data }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5 w-full max-w-sm my-2">
      <h3 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Calculator className="w-4 h-4 text-blue-600" />
        Payment Estimator
      </h3>

      <div className="flex flex-col items-center justify-center py-4 bg-blue-50 rounded-lg border border-blue-100 mb-4">
        <span className="text-3xl font-bold text-blue-700">${data.monthlyPayment}</span>
        <span className="text-xs text-blue-500 font-medium">/ month</span>
      </div>

      <div className="space-y-3 text-sm">
        <div className="flex justify-between items-center border-b border-slate-100 pb-2">
          <span className="text-slate-500">Term Length</span>
          <span className="font-medium text-slate-800">{data.termMonths} Months</span>
        </div>
        <div className="flex justify-between items-center border-b border-slate-100 pb-2">
          <span className="text-slate-500">Amount Financed</span>
          <span className="font-medium text-slate-800">${data.totalfinanced.toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-500 flex items-center gap-1">
            <Percent className="w-3 h-3" />
            APR (Est.)
          </span>
          <span className="font-medium text-slate-800">{data.apr.toFixed(2)}%</span>
        </div>
      </div>
      
      <div className="mt-4 flex gap-2">
         <button className="flex-1 bg-white border border-slate-300 text-slate-700 py-2 rounded hover:bg-slate-50 text-xs font-medium">
            Customize
         </button>
         <button className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 text-xs font-medium">
            Apply Now
         </button>
      </div>
    </div>
  );
};