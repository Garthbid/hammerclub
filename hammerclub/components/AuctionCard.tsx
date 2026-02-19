
import React from 'react';
import { AuctionItem } from '../types';
import { Countdown } from './Countdown';
import { Sparkline } from './Sparkline';
import { TrendingUp, Clock, Eye, Gavel } from 'lucide-react';

interface AuctionCardProps {
  item: AuctionItem;
  onClick: (id: string) => void;
  onWatchlistToggle: (id: string) => void;
}

export const AuctionCard: React.FC<AuctionCardProps> = ({ item, onClick, onWatchlistToggle }) => {
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  return (
    <div 
      className="group relative bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-600 transition-all duration-300 cursor-pointer"
      onClick={() => onClick(item.id)}
    >
      {/* Platform Badge */}
      <div className="absolute top-3 left-3 z-10">
        <span className="px-2 py-1 rounded bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-bold tracking-widest uppercase text-white">
          {item.source}
        </span>
      </div>

      {/* Image Container */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img 
          src={item.imageUrl} 
          alt={item.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
        
        {/* Watchlist Trigger */}
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onWatchlistToggle(item.id);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full border backdrop-blur-md transition-colors ${
            item.isWatchlisted 
              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-500' 
              : 'bg-black/40 border-white/10 text-white/60 hover:text-white hover:border-white/30'
          }`}
        >
          <Eye size={16} fill={item.isWatchlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-white line-clamp-1 group-hover:text-emerald-400 transition-colors">
            {item.title}
          </h3>
          <p className="text-[11px] text-zinc-500 mt-0.5">{item.category}</p>
        </div>

        <div className="flex items-end justify-between">
          <div className="space-y-1">
            <div className="text-[10px] text-zinc-500 flex items-center gap-1 uppercase tracking-wider font-bold">
              <Gavel size={12} /> Current Bid
            </div>
            <div className="text-xl font-bold text-white mono leading-none">
              {formatCurrency(item.currentBid)}
            </div>
          </div>
          <div className="text-right">
            <Sparkline data={item.sparkline} color={item.status === 'hot' ? '#10b981' : '#71717a'} />
          </div>
        </div>

        <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-1.5 text-zinc-400">
            <Clock size={14} />
            <Countdown endTime={item.endTime} />
          </div>
          <div className="text-zinc-500">
            {item.bidsCount} Bids
          </div>
        </div>
      </div>
    </div>
  );
};
