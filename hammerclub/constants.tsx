
import { AuctionItem } from './types';

export const CATEGORIES = [
  'All', 'Watches', 'Automobiles', 'Fine Art', 'Sneakers', 'Trading Cards', 'Wine & Spirits'
];

export const PLATFORMS = [
  'eBay', 'Christie\'s', 'Sotheby\'s', 'Heritage', 'Bring A Trailer', 'Phillips'
];

const generateSparkline = (points: number) => Array.from({ length: points }, () => Math.floor(Math.random() * 50) + 50);

export const MOCK_AUCTIONS: AuctionItem[] = [
  {
    id: '1',
    title: 'Patek Philippe Nautilus Ref. 5711/1A-010',
    source: 'Sotheby\'s',
    currentBid: 142000,
    estimate: [150000, 180000],
    bidsCount: 24,
    endTime: new Date(Date.now() + 1000 * 60 * 60 * 2).toISOString(),
    category: 'Watches',
    imageUrl: 'https://picsum.photos/seed/patek/600/400',
    priceHistory: [
      { time: '10:00', price: 120000 },
      { time: '11:00', price: 125000 },
      { time: '12:00', price: 135000 },
      { time: '13:00', price: 142000 },
    ],
    sparkline: generateSparkline(10),
    isWatchlisted: false,
    status: 'hot'
  },
  {
    id: '2',
    title: '1967 Porsche 911S Coupe',
    source: 'Bring A Trailer',
    currentBid: 215000,
    estimate: [200000, 250000],
    bidsCount: 42,
    endTime: new Date(Date.now() + 1000 * 60 * 15).toISOString(),
    category: 'Automobiles',
    imageUrl: 'https://picsum.photos/seed/porsche/600/400',
    priceHistory: [
      { time: '09:00', price: 180000 },
      { time: '12:00', price: 200000 },
      { time: '14:00', price: 215000 },
    ],
    sparkline: generateSparkline(10),
    isWatchlisted: true,
    status: 'ending-soon'
  },
  {
    id: '3',
    title: '1999 Pokémon Base Set Shadowless Charizard Holo PSA 10',
    source: 'eBay',
    currentBid: 32500,
    estimate: [30000, 40000],
    bidsCount: 56,
    endTime: new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString(),
    category: 'Trading Cards',
    imageUrl: 'https://picsum.photos/seed/charizard/600/400',
    priceHistory: [
      { time: 'Mon', price: 25000 },
      { time: 'Tue', price: 28000 },
      { time: 'Wed', price: 32500 },
    ],
    sparkline: generateSparkline(10),
    isWatchlisted: false,
    status: 'active'
  },
  {
    id: '4',
    title: 'Banksy - Girl with Balloon (Pest Control Certified)',
    source: 'Christie\'s',
    currentBid: 850000,
    estimate: [800000, 1200000],
    bidsCount: 12,
    endTime: new Date(Date.now() + 1000 * 60 * 60 * 5).toISOString(),
    category: 'Fine Art',
    imageUrl: 'https://picsum.photos/seed/banksy/600/400',
    priceHistory: [
      { time: 'Oct 1', price: 700000 },
      { time: 'Oct 2', price: 850000 },
    ],
    sparkline: generateSparkline(10),
    isWatchlisted: false,
    status: 'active'
  },
  {
    id: '5',
    title: 'Macallan 1926 Fine and Rare 60 Year Old',
    source: 'Phillips',
    currentBid: 1500000,
    estimate: [1500000, 2000000],
    bidsCount: 5,
    endTime: new Date(Date.now() + 1000 * 60 * 60 * 12).toISOString(),
    category: 'Wine & Spirits',
    imageUrl: 'https://picsum.photos/seed/macallan/600/400',
    priceHistory: [
      { time: 'Day 1', price: 1200000 },
      { time: 'Day 3', price: 1500000 },
    ],
    sparkline: generateSparkline(10),
    isWatchlisted: true,
    status: 'hot'
  }
];
