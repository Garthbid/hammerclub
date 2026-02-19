import React, { useState } from 'react';
import { X } from 'lucide-react';
import { AuctionItem } from '../types';

interface UpdatePriceFormProps {
  item: AuctionItem;
  onSubmit: (id: string, newBid: number, newBidsCount?: number) => void;
  onClose: () => void;
}

export const UpdatePriceForm: React.FC<UpdatePriceFormProps> = ({ item, onSubmit, onClose }) => {
  const [newBid, setNewBid] = useState(item.currentBid.toString());
  const [newBidsCount, setNewBidsCount] = useState(item.bidsCount.toString());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bid = parseFloat(newBid);
    if (isNaN(bid) || bid < 0) return;
    onSubmit(item.id, bid, newBidsCount ? parseInt(newBidsCount) : undefined);
    onClose();
  };

  const inputClass = "w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all";
  const labelClass = "block text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-1.5";

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-zinc-800">
          <div>
            <h2 className="text-lg font-bold">Update Price</h2>
            <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">{item.title}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className={labelClass}>Current: ${item.currentBid.toLocaleString()}</label>
            <label className={labelClass}>New Bid Price ($) *</label>
            <input type="number" required min="0" step="0.01" value={newBid} onChange={e => setNewBid(e.target.value)} className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Bid Count</label>
            <input type="number" min="0" value={newBidsCount} onChange={e => setNewBidsCount(e.target.value)} className={inputClass} />
          </div>

          <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-3 rounded-xl transition-all active:scale-95 shadow-lg shadow-emerald-500/20">
            Update Price
          </button>
        </form>
      </div>
    </div>
  );
};
