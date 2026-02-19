
import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  LayoutGrid,
  Search,
  Eye,
  Bell,
  Settings,
  TrendingUp,
  BarChart3,
  Clock,
  Gavel,
  ArrowLeft,
  ExternalLink,
  Target,
  Plus,
  RefreshCw,
  LogOut,
  Phone,
  Loader2
} from 'lucide-react';
import { CATEGORIES } from './constants';
import { AuctionItem, View } from './types';
import { AuctionCard } from './components/AuctionCard';
import { PriceChart } from './components/PriceChart';
import { Countdown } from './components/Countdown';
import { AddAuctionForm } from './components/AddAuctionForm';
import { UpdatePriceForm } from './components/UpdatePriceForm';
import { useAuth } from './auth/AuthProvider';
import { PhoneLoginScreen } from './auth/PhoneLoginScreen';
import { SubscriptionGate } from './components/SubscriptionGate';
import {
  subscribeToAuctions,
  saveAuction,
  updateAuctionPrice as updateAuctionPriceInDb,
  updateAuctionField,
  deleteAuction as deleteAuctionFromDb,
  seedAuctions,
} from './storage';

const App: React.FC = () => {
  const { user, loading: authLoading, signOut } = useAuth();
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [auctions, setAuctions] = useState<AuctionItem[]>([]);
  const [auctionsLoading, setAuctionsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [updatePriceItem, setUpdatePriceItem] = useState<AuctionItem | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close user menu on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Subscribe to Firestore auctions when user is authenticated
  useEffect(() => {
    if (!user) {
      setAuctions([]);
      setAuctionsLoading(false);
      return;
    }

    setAuctionsLoading(true);

    // Seed mock data on first load
    seedAuctions(user.uid).catch(() => {});

    const unsubscribe = subscribeToAuctions(user.uid, (items) => {
      setAuctions(items);
      setAuctionsLoading(false);
    });

    return unsubscribe;
  }, [user]);

  // Show loading spinner while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <Loader2 size={32} className="text-emerald-500 animate-spin" />
      </div>
    );
  }

  // Not logged in — show phone login
  if (!user) {
    return <PhoneLoginScreen />;
  }

  // Logged in — wrap in subscription gate
  return (
    <SubscriptionGate>
      <Dashboard
        user={user}
        signOut={signOut}
        auctions={auctions}
        auctionsLoading={auctionsLoading}
        currentView={currentView}
        setCurrentView={setCurrentView}
        selectedItemId={selectedItemId}
        setSelectedItemId={setSelectedItemId}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        showAddForm={showAddForm}
        setShowAddForm={setShowAddForm}
        updatePriceItem={updatePriceItem}
        setUpdatePriceItem={setUpdatePriceItem}
        showUserMenu={showUserMenu}
        setShowUserMenu={setShowUserMenu}
        userMenuRef={userMenuRef}
      />
    </SubscriptionGate>
  );
};

interface DashboardProps {
  user: any;
  signOut: () => Promise<void>;
  auctions: AuctionItem[];
  auctionsLoading: boolean;
  currentView: View;
  setCurrentView: (v: View) => void;
  selectedItemId: string | null;
  setSelectedItemId: (id: string | null) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeCategory: string;
  setActiveCategory: (c: string) => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (v: boolean) => void;
  showAddForm: boolean;
  setShowAddForm: (v: boolean) => void;
  updatePriceItem: AuctionItem | null;
  setUpdatePriceItem: (item: AuctionItem | null) => void;
  showUserMenu: boolean;
  setShowUserMenu: (v: boolean) => void;
  userMenuRef: React.RefObject<HTMLDivElement | null>;
}

const Dashboard: React.FC<DashboardProps> = ({
  user,
  signOut,
  auctions,
  auctionsLoading,
  currentView,
  setCurrentView,
  selectedItemId,
  setSelectedItemId,
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
  isSidebarOpen,
  setIsSidebarOpen,
  showAddForm,
  setShowAddForm,
  updatePriceItem,
  setUpdatePriceItem,
  showUserMenu,
  setShowUserMenu,
  userMenuRef,
}) => {
  // Derived Data — sorted by endTime ascending (closing soonest first)
  const filteredAuctions = useMemo(() => {
    return auctions
      .filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
        const isWatchlist = currentView === 'watchlist' ? item.isWatchlisted : true;
        return matchesSearch && matchesCategory && isWatchlist;
      })
      .sort((a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime());
  }, [auctions, searchQuery, activeCategory, currentView]);

  // Dynamic platforms derived from actual auction data
  const activePlatforms = useMemo(() => {
    return [...new Set(auctions.map(a => a.source))];
  }, [auctions]);

  const selectedItem = useMemo(() =>
    auctions.find(a => a.id === selectedItemId),
    [auctions, selectedItemId]
  );

  // Handlers
  const handleItemClick = (id: string) => {
    setSelectedItemId(id);
    setCurrentView('item-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleWatchlist = (id: string) => {
    const item = auctions.find(a => a.id === id);
    if (item) {
      updateAuctionField(user.uid, id, { isWatchlisted: !item.isWatchlisted });
    }
  };

  const addAuction = (item: AuctionItem) => {
    saveAuction(user.uid, item);
  };

  const updatePrice = (id: string, newBid: number, newBidsCount?: number) => {
    const item = auctions.find(a => a.id === id);
    if (!item) return;
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newHistory = [...item.priceHistory, { time: timeLabel, price: newBid }];
    const newSparkline = [...item.sparkline, newBid];
    updateAuctionPriceInDb(
      user.uid,
      id,
      newBid,
      newBidsCount ?? item.bidsCount,
      newHistory,
      newSparkline,
    );
  };

  const deleteAuction = (id: string) => {
    deleteAuctionFromDb(user.uid, id);
    if (selectedItemId === id) {
      setSelectedItemId(null);
      setCurrentView('dashboard');
    }
  };

  const navigateTo = (view: View) => {
    setCurrentView(view);
    setSelectedItemId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Sidebar link component for desktop
  const SidebarLink = ({ icon: Icon, label, view }: { icon: any, label: string, view: View }) => (
    <button
      onClick={() => navigateTo(view)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
        currentView === view && !selectedItemId
          ? 'bg-emerald-500/10 text-emerald-500 font-medium border-l-2 border-emerald-500'
          : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
      }`}
    >
      <Icon size={20} />
      <span className={!isSidebarOpen ? 'hidden' : 'block'}>{label}</span>
    </button>
  );

  // Nav item for mobile bottom bar
  const MobileNavItem = ({ icon: Icon, label, view }: { icon: any, label: string, view: View }) => {
    const isActive = currentView === view && !selectedItemId;
    return (
      <button
        onClick={() => navigateTo(view)}
        className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 transition-colors ${
          isActive ? 'text-emerald-500' : 'text-zinc-500'
        }`}
      >
        <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
        <span className="text-[10px] font-medium">{label}</span>
      </button>
    );
  };

  if (auctionsLoading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <Loader2 size={32} className="text-emerald-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#09090b] text-zinc-100 overflow-hidden relative">
      {/* Sidebar - Desktop Only */}
      <aside className={`hidden md:flex flex-col border-r border-zinc-800 transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="p-6 flex items-center gap-3">
          <div className="bg-emerald-500 p-1.5 rounded-lg flex-shrink-0">
            <Target size={24} className="text-black" />
          </div>
          {isSidebarOpen && <span className="text-xl font-bold tracking-tight">HammerClub</span>}
        </div>

        <nav className="flex-1 px-3 space-y-1">
          <SidebarLink icon={LayoutGrid} label="Dashboard" view="dashboard" />
          <SidebarLink icon={Search} label="Browse" view="browse" />
          <SidebarLink icon={Eye} label="Watchlist" view="watchlist" />
          <SidebarLink icon={TrendingUp} label="Analytics" view="dashboard" />
        </nav>

        <div className="p-4 border-t border-zinc-800 space-y-1">
          <button className="w-full flex items-center gap-3 px-4 py-3 text-zinc-400 hover:text-white transition-all">
            <Bell size={20} />
            {isSidebarOpen && <span>Notifications</span>}
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-zinc-400 hover:text-white transition-all">
            <Settings size={20} />
            {isSidebarOpen && <span>Settings</span>}
          </button>
          {/* User info */}
          {isSidebarOpen && user.phoneNumber && (
            <div className="flex items-center gap-2 px-4 py-2 text-zinc-500 text-xs">
              <Phone size={12} />
              <span>{user.phoneNumber}</span>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-zinc-800 bg-zinc-950/50 backdrop-blur-xl flex items-center justify-between px-4 md:px-8 sticky top-0 z-50">
          <div className="flex items-center gap-3 md:hidden">
            <Target size={24} className="text-emerald-500" />
            <span className="text-lg font-bold tracking-tight">HammerClub</span>
          </div>

          <div className="flex items-center gap-4 flex-1 max-w-2xl md:mx-0 mx-2">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
              <input
                type="text"
                placeholder="Search hammerclub.com..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-full py-2 pl-9 pr-4 text-xs md:text-sm focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all placeholder:text-zinc-600"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-6 ml-2 md:ml-0">
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs rounded-lg transition-all active:scale-95"
            >
              <Plus size={16} /> <span className="hidden sm:inline">Add Auction</span>
            </button>
            <div className="hidden lg:flex flex-col items-end">
              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Live Auctions</span>
              <span className="text-sm font-semibold mono">{auctions.length}</span>
            </div>
            {/* User Avatar / Menu */}
            <div className="relative" ref={userMenuRef}>
              <div
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-cyan-400 border border-white/20 cursor-pointer flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-black"
              >
                {user.phoneNumber ? user.phoneNumber.slice(-2) : '?'}
              </div>
              {showUserMenu && (
                <div className="absolute right-0 top-10 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl py-2 w-48 z-[200]">
                  {user.phoneNumber && (
                    <div className="px-4 py-2 text-xs text-zinc-500 border-b border-zinc-800">
                      {user.phoneNumber}
                    </div>
                  )}
                  <button
                    onClick={() => { setShowUserMenu(false); signOut(); }}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar pb-24 md:pb-8">

          {selectedItemId && currentView === 'item-detail' && selectedItem ? (
            <div className="max-w-6xl mx-auto space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Back Button */}
              <button
                onClick={() => setCurrentView('dashboard')}
                className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors text-sm"
              >
                <ArrowLeft size={16} /> Back
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-10">
                {/* Left Column: Visuals */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="aspect-[16/10] bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl">
                    <img
                      src={selectedItem.imageUrl}
                      alt={selectedItem.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="bg-zinc-900/50 p-4 md:p-6 rounded-2xl border border-zinc-800">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-sm md:text-lg font-semibold flex items-center gap-2">
                        <BarChart3 size={20} className="text-emerald-500" /> Price Performance
                      </h3>
                      <div className="flex gap-1 md:gap-2">
                        {['1D', '1W', '1M', '1Y'].map(t => (
                          <button key={t} className={`px-2 md:px-3 py-1 text-[9px] md:text-[10px] rounded-md font-bold ${t === '1W' ? 'bg-emerald-500 text-black' : 'bg-zinc-800 text-zinc-400'}`}>
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="h-48 md:h-64">
                      <PriceChart data={selectedItem.priceHistory} />
                    </div>
                  </div>
                </div>

                {/* Right Column: Bidding Details */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-zinc-900 p-6 md:p-8 rounded-2xl border border-zinc-800 space-y-6">
                    <div>
                      <span className="px-2 py-1 rounded bg-zinc-800 text-[9px] md:text-[10px] font-bold tracking-widest uppercase text-emerald-500 border border-emerald-500/20">
                        {selectedItem.source}
                      </span>
                      <h1 className="text-xl md:text-2xl font-bold mt-4 leading-tight">{selectedItem.title}</h1>
                      <p className="text-zinc-500 mt-2 text-xs md:text-sm">Category: {selectedItem.category}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 md:gap-4">
                      <div className="bg-zinc-950 p-3 md:p-4 rounded-xl border border-zinc-800">
                        <div className="text-[9px] md:text-[10px] text-zinc-500 uppercase font-bold tracking-wider mb-1">Current Bid</div>
                        <div className="text-lg md:text-2xl font-bold mono text-emerald-400">${selectedItem.currentBid.toLocaleString()}</div>
                      </div>
                      <div className="bg-zinc-950 p-3 md:p-4 rounded-xl border border-zinc-800">
                        <div className="text-[9px] md:text-[10px] text-zinc-500 uppercase font-bold tracking-wider mb-1">Remaining</div>
                        <div className="text-base md:text-xl font-bold"><Countdown endTime={selectedItem.endTime} /></div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between text-xs md:text-sm">
                        <span className="text-zinc-500">Estimate</span>
                        <span className="text-zinc-300 mono">${selectedItem.estimate[0].toLocaleString()} - ${selectedItem.estimate[1].toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-xs md:text-sm">
                        <span className="text-zinc-500">Total Bidders</span>
                        <span className="text-zinc-300 mono">{selectedItem.bidsCount} Verified</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 pt-2">
                      {selectedItem.url ? (
                        <a
                          href={selectedItem.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-3 md:py-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-emerald-500/20 text-sm md:text-base"
                        >
                          Bid on {selectedItem.source} <ExternalLink size={16} />
                        </a>
                      ) : (
                        <div className="w-full bg-zinc-800 text-zinc-500 font-bold py-3 md:py-4 rounded-xl flex items-center justify-center gap-2 text-sm md:text-base cursor-default">
                          {selectedItem.source} — No link provided
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={() => setUpdatePriceItem(selectedItem)}
                          className="py-3 md:py-4 rounded-xl font-bold border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 flex items-center justify-center gap-2 transition-all text-sm md:text-base"
                        >
                          <RefreshCw size={16} /> Update Price
                        </button>
                        <button
                          onClick={() => toggleWatchlist(selectedItem.id)}
                          className={`py-3 md:py-4 rounded-xl font-bold border flex items-center justify-center gap-2 transition-all text-sm md:text-base ${
                            selectedItem.isWatchlisted
                              ? 'bg-zinc-800 border-zinc-700 text-emerald-500'
                              : 'bg-transparent border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500'
                          }`}
                        >
                          <Eye size={18} fill={selectedItem.isWatchlisted ? 'currentColor' : 'none'} />
                          {selectedItem.isWatchlisted ? 'Watching' : 'Watchlist'}
                        </button>
                      </div>
                      <button
                        onClick={() => { if (confirm('Delete this auction?')) deleteAuction(selectedItem.id); }}
                        className="w-full py-2 rounded-xl text-xs font-medium text-zinc-600 hover:text-red-400 transition-colors"
                      >
                        Remove Auction
                      </button>
                    </div>
                  </div>

                  {/* Comparable Listings Card */}
                  <div className="bg-zinc-900/50 p-5 md:p-6 rounded-2xl border border-zinc-800">
                    <h3 className="text-[11px] md:text-sm font-semibold mb-4 flex items-center gap-2 uppercase tracking-widest text-zinc-500">
                      <TrendingUp size={16} /> Market Comparables
                    </h3>
                    <div className="space-y-4">
                      {[1, 2].map((i) => (
                        <div key={i} className="flex gap-4 group cursor-pointer">
                          <div className="w-14 h-14 md:w-16 md:h-16 rounded-lg bg-zinc-800 overflow-hidden flex-shrink-0">
                            <img src={`https://picsum.photos/seed/comp${i}/200`} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[11px] md:text-xs font-semibold text-zinc-300 truncate">Similar Patek Nautilus 5711</div>
                            <div className="text-[9px] md:text-[10px] text-zinc-500">Sold Oct 12 • Sotheby's</div>
                            <div className="text-xs md:text-sm font-bold mono text-zinc-400">$138,500</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6 md:space-y-8 max-w-7xl mx-auto animate-in fade-in duration-700">
              {/* Dashboard Hero / Title */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6">
                <div>
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                    {currentView === 'dashboard' ? 'Market Overview' :
                     currentView === 'watchlist' ? 'Your Watchlist' : 'Browse Auctions'}
                  </h1>
                  <p className="text-zinc-500 mt-1 text-xs md:text-sm">
                    {currentView === 'dashboard' ? `Aggregating ${auctions.length} live auctions across ${activePlatforms.length} platforms.` :
                     currentView === 'watchlist' ? `Tracking ${filteredAuctions.length} high-priority items.` :
                     `Found ${filteredAuctions.length} auctions matching your criteria.`}
                  </p>
                </div>

                {/* Category Pills */}
                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3 md:px-4 py-1.5 rounded-full text-[10px] md:text-xs font-semibold whitespace-nowrap transition-all border ${
                        activeCategory === cat
                          ? 'bg-white text-black border-white'
                          : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Filters Bar (Only on Browse) */}
              {currentView === 'browse' && (
                <div className="flex flex-wrap gap-3 md:gap-4 items-center bg-zinc-900/30 p-3 md:p-4 rounded-xl border border-zinc-800">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] md:text-[10px] font-bold uppercase text-zinc-500 tracking-widest">Source:</span>
                    <select className="bg-zinc-800 border-zinc-700 text-[10px] md:text-xs rounded-md px-2 py-1 outline-none text-zinc-300">
                      <option>All Platforms</option>
                      {activePlatforms.map(p => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] md:text-[10px] font-bold uppercase text-zinc-500 tracking-widest">Sort:</span>
                    <select className="bg-zinc-800 border-zinc-700 text-[10px] md:text-xs rounded-md px-2 py-1 outline-none text-zinc-300">
                      <option>Ending Soon</option>
                      <option>Price: High to Low</option>
                      <option>Price: Low to High</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Stats Bar (Dashboard Only) */}
              {currentView === 'dashboard' && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
                  {[
                    { label: 'Live', value: auctions.length.toLocaleString(), delta: `${activePlatforms.length} platforms`, icon: Gavel },
                    { label: 'Ending <1h', value: auctions.filter(a => new Date(a.endTime).getTime() - Date.now() < 3600000 && new Date(a.endTime).getTime() > Date.now()).length.toString(), delta: 'Urgent', icon: Clock },
                    { label: 'Categories', value: [...new Set(auctions.map(a => a.category))].length.toString(), delta: 'Active', icon: TrendingUp },
                    { label: 'Volume', value: `$${(auctions.reduce((sum, a) => sum + a.currentBid, 0) / 1e6).toFixed(1)}M`, delta: 'Total bids', icon: BarChart3 },
                  ].map((stat, idx) => (
                    <div key={idx} className="bg-zinc-900/50 border border-zinc-800 p-4 md:p-6 rounded-2xl relative overflow-hidden group hover:border-zinc-700 transition-all">
                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[9px] font-bold uppercase text-zinc-500 tracking-widest">{stat.label}</span>
                          <stat.icon size={14} className="text-zinc-600 group-hover:text-emerald-500 transition-colors" />
                        </div>
                        <div className="text-lg md:text-2xl font-bold mono">{stat.value}</div>
                        <div className="text-[8px] md:text-[10px] font-bold text-emerald-500 mt-0.5 md:mt-1">{stat.delta}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Auction Grid */}
              {filteredAuctions.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                  {filteredAuctions.map((item) => (
                    <AuctionCard
                      key={item.id}
                      item={item}
                      onClick={handleItemClick}
                      onWatchlistToggle={toggleWatchlist}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-600">
                    <Search size={28} />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold">No auctions found</h3>
                    <p className="text-zinc-500 text-sm">Adjust your filters or try a new search.</p>
                  </div>
                  <button
                    onClick={() => { setSearchQuery(''); setActiveCategory('All'); }}
                    className="text-emerald-500 hover:text-emerald-400 text-sm font-medium"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Global Ticker - Desktop Only */}
        <footer className="hidden md:flex h-8 border-t border-zinc-800 bg-black items-center overflow-hidden whitespace-nowrap">
          <div className="flex items-center gap-4 animate-marquee">
            {[...Array(5)].map((_, i) => (
              <React.Fragment key={i}>
                <span className="text-[10px] font-bold text-zinc-500 uppercase flex items-center gap-1">
                  <Target size={10} className="text-emerald-500" /> Sotheby's Bid: Rolex Submariner <span className="text-white mono">$18,250</span>
                </span>
                <span className="text-[10px] font-bold text-zinc-500 uppercase flex items-center gap-1">
                  <Target size={10} className="text-red-500" /> eBay Alert: Charizard PSA 10 Ending 2m
                </span>
                <span className="text-[10px] font-bold text-zinc-500 uppercase flex items-center gap-1">
                  <Target size={10} className="text-emerald-500" /> BaT Bid: 1972 BMW 2002 <span className="text-white mono">$42,000</span>
                </span>
              </React.Fragment>
            ))}
          </div>
        </footer>

        {/* Bottom Navigation - Mobile Only */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-zinc-950/80 backdrop-blur-xl border-t border-zinc-800 flex items-center justify-around px-2 z-[100] pb-safe">
          <MobileNavItem icon={LayoutGrid} label="Dashboard" view="dashboard" />
          <MobileNavItem icon={Search} label="Browse" view="browse" />
          <MobileNavItem icon={Eye} label="Watchlist" view="watchlist" />
          <MobileNavItem icon={BarChart3} label="Analytics" view="dashboard" />
          <MobileNavItem icon={Settings} label="Settings" view="dashboard" />
        </nav>
      </main>

      {/* Modals */}
      {showAddForm && (
        <AddAuctionForm onSubmit={addAuction} onClose={() => setShowAddForm(false)} />
      )}
      {updatePriceItem && (
        <UpdatePriceForm item={updatePriceItem} onSubmit={updatePrice} onClose={() => setUpdatePriceItem(null)} />
      )}

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
          display: flex;
          width: fit-content;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .pb-safe {
          padding-bottom: env(safe-area-inset-bottom);
        }
      `}</style>
    </div>
  );
};

export default App;
