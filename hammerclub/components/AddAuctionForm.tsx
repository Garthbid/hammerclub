import React, { useState } from 'react';
import { X } from 'lucide-react';
import { AuctionItem } from '../types';
import { CATEGORIES } from '../constants';

interface AddAuctionFormProps {
  onSubmit: (item: AuctionItem) => void;
  onClose: () => void;
}

export const AddAuctionForm: React.FC<AddAuctionFormProps> = ({ onSubmit, onClose }) => {
  const [title, setTitle] = useState('');
  const [source, setSource] = useState('');
  const [url, setUrl] = useState('');
  const [currentBid, setCurrentBid] = useState('');
  const [estimateLow, setEstimateLow] = useState('');
  const [estimateHigh, setEstimateHigh] = useState('');
  const [category, setCategory] = useState(CATEGORIES[1]); // first non-"All" category
  const [endTime, setEndTime] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [bidsCount, setBidsCount] = useState('0');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const bid = parseFloat(currentBid);
    const low = estimateLow ? parseFloat(estimateLow) : bid * 0.8;
    const high = estimateHigh ? parseFloat(estimateHigh) : bid * 1.5;

    const item: AuctionItem = {
      id: crypto.randomUUID(),
      title,
      source,
      url: url || undefined,
      currentBid: bid,
      estimate: [low, high],
      bidsCount: parseInt(bidsCount) || 0,
      endTime: new Date(endTime).toISOString(),
      category,
      imageUrl: imageUrl || `https://picsum.photos/seed/${Date.now()}/600/400`,
      priceHistory: [{ time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), price: bid }],
      sparkline: [bid],
      isWatchlisted: false,
      status: 'active',
    };

    onSubmit(item);
    onClose();
  };

  const inputClass = "w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all";
  const labelClass = "block text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-1.5";

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-800 sticky top-0 bg-zinc-900 rounded-t-2xl z-10">
          <h2 className="text-lg font-bold">Add Auction</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label className={labelClass}>Title *</label>
            <input type="text" required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Patek Philippe Nautilus 5711" className={inputClass} />
          </div>

          {/* Source + URL row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Source / Platform *</label>
              <input type="text" required value={source} onChange={e => setSource(e.target.value)} placeholder="e.g. eBay, Sotheby's" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Auction URL</label>
              <input type="url" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://..." className={inputClass} />
            </div>
          </div>

          {/* Current Bid */}
          <div>
            <label className={labelClass}>Current Bid ($) *</label>
            <input type="number" required min="0" step="0.01" value={currentBid} onChange={e => setCurrentBid(e.target.value)} placeholder="0.00" className={inputClass} />
          </div>

          {/* Estimate range */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Estimate Low ($)</label>
              <input type="number" min="0" step="0.01" value={estimateLow} onChange={e => setEstimateLow(e.target.value)} placeholder="Auto" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Estimate High ($)</label>
              <input type="number" min="0" step="0.01" value={estimateHigh} onChange={e => setEstimateHigh(e.target.value)} placeholder="Auto" className={inputClass} />
            </div>
          </div>

          {/* Category + End Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)} className={inputClass}>
                {CATEGORIES.filter(c => c !== 'All').map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>End Time *</label>
              <input type="datetime-local" required value={endTime} onChange={e => setEndTime(e.target.value)} className={inputClass} />
            </div>
          </div>

          {/* Image URL + Bid Count */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Image URL</label>
              <input type="url" value={imageUrl} onChange={e => setImageUrl(e.target.value)} placeholder="Auto-generated if blank" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Bid Count</label>
              <input type="number" min="0" value={bidsCount} onChange={e => setBidsCount(e.target.value)} placeholder="0" className={inputClass} />
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-3 rounded-xl transition-all active:scale-95 shadow-lg shadow-emerald-500/20">
              Add Auction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
