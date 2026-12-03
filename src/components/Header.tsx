import React, { useState } from 'react';
import { 
  Sun, 
  Moon, 
  ShoppingCart, 
  AlertTriangle,
  Store,
  Database,
  RefreshCw,
  CheckCircle2,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { ActiveTab, AuthUser, StoreSettings } from '../types';
import { DbStatusResponse } from '../services/api';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  lowStockCount: number;
  onOpenSqlModal?: () => void;
  dbStatus?: DbStatusResponse | null;
  onRefreshData?: () => Promise<boolean> | boolean | void;
  storeSettings?: StoreSettings | null;
  currentUser?: AuthUser | null;
  onLogout?: () => void;
  isMobileSidebarOpen?: boolean;
  onToggleMobileSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  isDarkMode,
  setIsDarkMode,
  lowStockCount,
  onOpenSqlModal,
  dbStatus,
  onRefreshData,
  storeSettings,
  currentUser,
  onLogout,
  isMobileSidebarOpen = false,
  onToggleMobileSidebar,
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshSuccess, setRefreshSuccess] = useState(false);

  const roleLabelMap: Record<string, string> = {
    owner: 'Owner',
    admin: 'Admin',
    kasir: 'Kasir',
    gudang: 'Gudang',
  };

  const handleRefresh = async () => {
    if (!onRefreshData || isRefreshing) return;
    setIsRefreshing(true);
    try {
      const ok = await onRefreshData();
      if (ok !== false) {
        setRefreshSuccess(true);
        setTimeout(() => setRefreshSuccess(false), 2500);
      } else {
        setRefreshSuccess(false);
      }
    } catch (e) {
      console.error('Refresh error:', e);
      setRefreshSuccess(false);
    } finally {
      setIsRefreshing(false);
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard & Ringkasan Toko';
      case 'master-barang': return 'Katalog Master Barang & HPP';
      case 'pembelian': return 'Order Pembelian Supplier (Kulakan)';
      case 'penjualan': return 'Kasir POS & Riwayat Nota Material';
      case 'stok-barang': return 'Kontrol Stok & Kartu Mutasi';
      case 'laporan': return 'Laporan Keuangan Laba Rugi';
      case 'pengaturan': return 'Pengaturan Toko & Referensi MySQL';
      default: return 'Sistem Toko';
    }
  };

  const isConnected = Boolean(dbStatus?.connected);
  const storeName = storeSettings?.storeName || (isConnected ? 'Sistem Toko' : 'Tidak Ada Sambungan Internet');
  const storeAddress = storeSettings?.address || '';
  const storePhone = storeSettings?.phone || '';
  const storeTooltip = [storeName, storeAddress, storePhone ? `WA: ${storePhone}` : ''].filter(Boolean).join(' • ');

  return (
    <header className="sticky top-0 z-30 h-16 bg-slate-200/95 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-300 dark:border-slate-800 px-4 md:px-6 flex items-center justify-between gap-4 transition-colors shrink-0">
      
      {/* Zone 1: Mobile Menu Trigger + Wordmark & Store Name */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        {onToggleMobileSidebar && (
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            aria-label={isMobileSidebarOpen ? 'Tutup menu' : 'Buka menu navigasi'}
            aria-expanded={isMobileSidebarOpen}
            className="md:hidden p-2 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0 cursor-pointer"
          >
            {isMobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        )}
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 text-white flex items-center justify-center font-bold shadow-md shadow-amber-500/20 shrink-0">
          <Store className="w-5 h-5" />
        </div>
        <div 
          className="flex flex-col cursor-default min-w-0"
          title={storeTooltip}
        >
          <a href="#" className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tracking-tight truncate uppercase">
            {storeName}
          </a>
          <div className="flex items-center gap-2 -mt-0.5 min-w-0">
            <span className="text-[11px] sm:text-xs text-amber-800 dark:text-amber-300 font-mono font-bold truncate">
              {getTabTitle()}
            </span>
            {(storeAddress || storePhone) && (
              <span className="hidden xl:inline-block text-[11px] text-slate-700 dark:text-slate-200 font-semibold truncate max-w-sm">
                {[storeAddress, storePhone ? `WA: ${storePhone}` : ''].filter(Boolean).map(s => `• ${s}`).join(' ')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Zone 2: Navigation Status & Quick Actions */}
      <div className="hidden lg:flex items-center gap-3 text-xs font-medium">

        {isConnected && lowStockCount > 0 && (
          <button 
            onClick={() => setActiveTab('stok-barang')}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300/60 dark:border-amber-800/60 transition-all hover:bg-amber-100"
          >
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 animate-bounce" />
            <span className="font-bold">{lowStockCount} stok menipis</span>
          </button>
        )}

        {onOpenSqlModal && (
          <button
            onClick={onOpenSqlModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 transition-all font-mono font-semibold"
          >
            <Database className="w-4 h-4 text-amber-600" />
            <span>Script SQL</span>
          </button>
        )}
      </div>

      {/* Zone 3: Single Primary Action & Controls */}
      <div className="flex items-center gap-2 shrink-0">
        <PWAInstallButton variant="header" />
        {onRefreshData && (
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            title="Segarkan data dari database MySQL VPS (103.56.205.53)"
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all shadow-xs active:scale-95 disabled:opacity-60"
          >
            {refreshSuccess ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span className="hidden sm:inline text-emerald-600 dark:text-emerald-400">Tersinkron!</span>
              </>
            ) : (
              <>
                <RefreshCw className={`w-3.5 h-3.5 text-slate-500 dark:text-slate-400 ${isRefreshing ? 'animate-spin text-blue-500' : ''}`} />
                <span className="hidden sm:inline">{isRefreshing ? 'Menyinkron...' : 'Segarkan Data'}</span>
              </>
            )}
          </button>
        )}

        <button
          onClick={() => setActiveTab('penjualan')}
          className="flex items-center gap-2 px-4 py-2 text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-md shadow-blue-600/30 transition-all whitespace-nowrap active:scale-98 border border-blue-400/40"
        >
          <ShoppingCart className="w-4 h-4" />
          <span className="hidden sm:inline">Kasir POS</span>
        </button>

        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          title="Ganti Tema (Terang/Gelap)"
          className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
        >
          {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>

        {currentUser && (
          <div className="flex items-center gap-2.5 pl-2 ml-1 border-l border-slate-300 dark:border-slate-700">
            <div className="hidden md:flex flex-col items-end leading-tight max-w-[140px]">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate max-w-full">
                {currentUser.fullName}
              </span>
              <span className="text-[11px] text-slate-600 dark:text-slate-400 truncate max-w-full">
                {roleLabelMap[currentUser.role] || currentUser.role} · @{currentUser.username}
              </span>
            </div>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                title="Keluar dari akun"
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-white dark:bg-slate-800 text-rose-700 dark:text-rose-300 border border-slate-300 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
