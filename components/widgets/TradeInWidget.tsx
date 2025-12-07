import React from 'react';
import { TrendingUp, DollarSign, CarFront } from 'lucide-react';
import { TradeValuation } from '../../types';

interface Props {
  data: TradeValuation;
}

export const TradeInWidget: React.FC<Props> = ({ data }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 w-full max-w-sm my-2 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-green-400"></div>
      
      <h3 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <CarFront className="w-4 h-4 text-blue-600" />
        Vehicle Valuation Estimate
      </h3>

      <div className="bg-slate-50 rounded-lg p-4 mb-3 text-center">
        <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Estimated Trade-In Range</p>
        <div className="text-2xl font-bold text-slate-900">
          ${data.min.toLocaleString()} - ${data.max.toLocaleString()}
        </div>
      </div>

      {data.instantOffer && (
        <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-100 rounded-md">
          <div className="bg-green-100 p-2 rounded-full text-green-700">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-green-700 font-semibold">Instant Cash Offer</div>
            <div className="text-lg font-bold text-green-800">${data.instantOffer.toLocaleString()}</div>
          </div>
        </div>
      )}
      
      <div className="mt-3 text-[10px] text-slate-400 text-center">
        * Estimates based on market data. Final value requires physical inspection.
      </div>
    </div>
  );
};