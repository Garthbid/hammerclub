
export type PlatformSource = string;

export interface PricePoint {
  time: string;
  price: number;
}

export interface AuctionItem {
  id: string;
  title: string;
  source: PlatformSource;
  currentBid: number;
  estimate: [number, number];
  bidsCount: number;
  endTime: string; // ISO string
  category: string;
  imageUrl: string;
  url?: string; // link back to original auction listing
  priceHistory: PricePoint[];
  sparkline: number[];
  isWatchlisted: boolean;
  status: 'active' | 'ending-soon' | 'hot';
}

export type View = 'dashboard' | 'browse' | 'item-detail' | 'watchlist';
