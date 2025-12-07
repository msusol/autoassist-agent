import React from 'react';
import { Calendar, Clock, User } from 'lucide-react';
import { ServiceSlot } from '../../types';

interface Props {
  data: { slots: ServiceSlot[] };
  onConfirm: (slot: ServiceSlot) => void;
  disabled?: boolean;
}

export const ServiceWidget: React.FC<Props> = ({ data, onConfirm, disabled }) => {
  const [selected, setSelected] = React.useState<string | null>(null);

  const handleConfirmClick = () => {
    const slot = data.slots.find(s => s.id === selected);
    if (slot) {
      onConfirm(slot);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 w-full max-w-sm my-2">
      <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
        <Calendar className="w-4 h-4 text-blue-600" />
        Available Appointments
      </h3>
      <div className="space-y-2">
        {data.slots.map((slot) => (
          <button
            key={slot.id}
            onClick={() => setSelected(slot.id)}
            disabled={disabled}
            className={`w-full flex items-center justify-between p-3 rounded-lg border text-sm transition-all ${
              selected === slot.id
                ? 'border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-500'
                : 'border-slate-100 hover:border-slate-300 text-slate-600 bg-slate-50'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-full border border-slate-100">
                <Clock className="w-4 h-4 text-slate-500" />
              </div>
              <div className="text-left">
                <div className="font-semibold">{slot.date}</div>
                <div className="text-xs text-slate-500">{slot.time}</div>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs font-medium text-slate-500 bg-white px-2 py-1 rounded-md border border-slate-100">
              <User className="w-3 h-3" />
              {slot.advisor}
            </div>
          </button>
        ))}
      </div>
      {selected && (
        <button 
          onClick={handleConfirmClick}
          disabled={disabled}
          className={`mt-4 w-full py-2.5 rounded-lg text-sm font-semibold transition-all shadow-sm ${
            disabled 
              ? 'bg-slate-300 text-slate-500 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow'
          }`}
        >
          {disabled ? 'Confirming...' : 'Confirm Booking'}
        </button>
      )}
    </div>
  );
};