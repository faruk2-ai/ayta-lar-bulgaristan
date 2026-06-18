/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Dashboard from './components/Dashboard';
import Products from './components/Products';
import Machines from './components/Machines';
import StockInOut from './components/StockInOut';
import Suppliers from './components/Suppliers';
import Maintenance from './components/Maintenance';
import Reports from './components/Reports';
import AuditLogs from './components/AuditLogs';
import RecycleBin from './components/RecycleBin';
import MobileEmulator from './components/MobileEmulator';
import GoogleDriveBackupModal from './components/GoogleDriveBackupModal';
import { 
  LayoutDashboard, 
  Package, 
  ArrowLeftRight, 
  Wrench, 
  Building, 
  CalendarClock, 
  BarChart, 
  ShieldCheck, 
  Trash2, 
  Smartphone, 
  Globe, 
  Moon, 
  Sun, 
  UserSquare2, 
  CloudLightning, 
  Cloud,
  DatabaseBackup, 
  RefreshCcw,
  Warehouse as WhIcon,
  ChevronDown,
  Menu,
  X,
  FileCheck2,
  Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type ActiveTab = 
  | 'DASHBOARD' 
  | 'PRODUCTS' 
  | 'STOCK_IN_OUT' 
  | 'MACHINES' 
  | 'SUPPLIERS' 
  | 'MAINTENANCE' 
  | 'REPORTS' 
  | 'AUDIT_LOGS' 
  | 'RECYCLE_BIN' 
  | 'MOBILE';

function SystemMainContent() {
  const { 
    currentTheme, 
    setTheme, 
    currentLanguage, 
    setLanguage, 
    currentRole, 
    setRole, 
    warehouses, 
    selectedWarehouseId, 
    setSelectedWarehouseId,
    triggerSystemBackup,
    triggerCloudSync,
    resetToFactoryDefaults,
    clearAllData,
    currentUser,
    products,
    maintenanceLogs,
    t
  } = useApp();

  const [activeTab, setActiveTab] = useState<ActiveTab>('DASHBOARD');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);
  
  // Action status loading spinners
  const [isSyncing, setIsSyncing] = useState(false);
  const [isBackupDone, setIsBackupDone] = useState(false);
  const [isResetted, setIsResetted] = useState(false);

  // Sync theme
  useEffect(() => {
    if (currentTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [currentTheme]);

  // Cloud Actions
  const handleCloudSync = async () => {
    setIsSyncing(true);
    await triggerCloudSync();
    setIsSyncing(false);
  };

  const handleBackup = () => {
    const data = triggerSystemBackup();
    // Download backup file
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(data);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `depo_stok_yedekleme_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setIsBackupDone(true);
    setTimeout(() => setIsBackupDone(false), 2500);
  };

  const handleReset = () => {
    if (confirm("DİKKAT: Mevcut tüm depo envanter hareketlerini ve son girilen ürünleri sıfırlayarak fabrika ayarlarına geri dönmek istiyor musunuz? Yerel verileriniz temizlenecektir.")) {
      resetToFactoryDefaults();
      setIsResetted(true);
      setTimeout(() => setIsResetted(false), 2000);
    }
  };

  const handleClear = () => {
    if (confirm("DİKKAT: Sistemdeki TÜM malzeme kartları, ürünler, tedarikçiler, bakım planları ve envanter hareketleri kalıcı olarak silinecek ve veritabanı tamamen sıfırlanıp BOŞALTILACAKTIR. Bu işlemi onaylıyor musunuz?")) {
      clearAllData();
      setIsResetted(true);
      setTimeout(() => setIsResetted(false), 2000);
    }
  };

  // Critical indicators
  const activeProducts = products.filter(p => !p.isDeleted);
  const criticalCount = activeProducts.filter(p => p.currentQuantity <= p.criticalStock).length;
  const overdueMaintCount = maintenanceLogs.filter(l => l.status === 'Gecikti').length;

  const rolesList = ['Yönetici', 'Muhasebe', 'Satın Alma', 'Depo Sorumlusu', 'Şantiye Şefi', 'Operatör'] as const;

  const navItems = [
    { id: 'DASHBOARD' as ActiveTab, label: 'Anasayfa Paneli', icon: LayoutDashboard },
    { id: 'PRODUCTS' as ActiveTab, label: 'Malzeme Kartları', icon: Package, badge: criticalCount > 0 ? criticalCount : undefined },
    { id: 'STOCK_IN_OUT' as ActiveTab, label: 'Stok Giriş / Çıkış', icon: ArrowLeftRight },
    { id: 'MACHINES' as ActiveTab, label: 'İş Makinaları & Envanter', icon: Wrench },
    { id: 'SUPPLIERS' as ActiveTab, label: 'Tedarikçi Firmalar', icon: Building },
    { id: 'MAINTENANCE' as ActiveTab, label: 'Bakım Takibi', icon: CalendarClock, badge: overdueMaintCount > 0 ? overdueMaintCount : undefined },
    { id: 'REPORTS' as ActiveTab, label: 'Raporlama & Excel', icon: BarChart },
    { id: 'AUDIT_LOGS' as ActiveTab, label: 'İşlem Günlükleri', icon: ShieldCheck },
    { id: 'RECYCLE_BIN' as ActiveTab, label: 'Çöp Kutusu / Çemberi', icon: Trash2 },
    { id: 'MOBILE' as ActiveTab, label: 'Mobil Saha Testi', icon: Smartphone },
  ];

  const renderActiveContent = () => {
    switch (activeTab) {
      case 'DASHBOARD':
        return <Dashboard setActiveTab={(tab: string) => setActiveTab(tab as any)} />;
      case 'PRODUCTS':
        return <Products />;
      case 'STOCK_IN_OUT':
        return <StockInOut />;
      case 'MACHINES':
        return <Machines />;
      case 'SUPPLIERS':
        return <Suppliers />;
      case 'MAINTENANCE':
        return <Maintenance />;
      case 'REPORTS':
        return <Reports />;
      case 'AUDIT_LOGS':
        return <AuditLogs />;
      case 'RECYCLE_BIN':
        return <RecycleBin />;
      case 'MOBILE':
        return <MobileEmulator />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-55 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 flex flex-col md:flex-row transition-all duration-300">
      
      {/* SIDEBAR NAVIGATION - DESKTOP RAIL */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 bg-slate-900 border-r border-slate-800 transition-colors p-4 justify-between h-screen sticky top-0 z-20">
        <div className="space-y-6">
          {/* Main Logo & title */}
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="p-2 bg-blue-600 text-white rounded flex items-center justify-center">
              <WhIcon size={18} />
            </div>
            <div>
              <h1 className="font-extrabold text-white text-md tracking-tight leading-none uppercase">DEPO PRO</h1>
              <span className="text-[10px] text-slate-400 font-bold block mt-1 whitespace-nowrap">BULUT ENVANTER HUB</span>
            </div>
          </div>

          {/* Nav list */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between p-2.5 px-4 rounded transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-blue-600 text-white font-semibold shadow-xs' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={16} className={isActive ? 'text-white' : 'text-slate-400'} />
                    <span className="text-xs">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`px-1.5 py-0.5 rounded font-black text-[9px] ${
                      isActive ? 'bg-white text-blue-600' : 'bg-red-500 text-white animate-pulse'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* System Operations summary footer */}
        <div className="border-t border-slate-800 pt-4 space-y-2.5">
          {/* Quick theme toggler */}
          <div className="flex items-center justify-between p-1 bg-slate-950/40 border border-slate-800/80 rounded">
            <button
              onClick={() => setTheme('light')}
              className={`flex-1 py-1 text-[10px] font-bold rounded transition-all flex items-center justify-center gap-1 ${
                currentTheme === 'light' ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Sun size={11} />
              <span>Aydınlık</span>
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`flex-1 py-1 text-[10px] font-bold rounded transition-all flex items-center justify-center gap-1 ${
                currentTheme === 'dark' ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Moon size={11} />
              <span>Karanlık</span>
            </button>
          </div>

          <div className="text-[9px] text-slate-500 font-mono text-center">
            <p>© 2026 DEPO PRO SİSTEM</p>
            <p>Bulut Senkronizasyonu Aktif</p>
          </div>
        </div>
      </aside>

      {/* MOBILE HEADER & DRAWER NAVIGATION */}
      <header className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 p-4 flex justify-between items-center sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-600 text-white rounded">
            <WhIcon size={16} />
          </div>
          <strong className="text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200">DEPO PRO</strong>
        </div>

        <button
          onClick={() => setMobileMenuOpen(true)}
          className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded"
        >
          <Menu size={18} />
        </button>
      </header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 flex justify-end">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="w-4/5 max-w-[280px] bg-white dark:bg-slate-900 h-full p-4 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-150 dark:border-slate-800">
                  <span className="font-extrabold text-xs text-slate-700 dark:text-slate-300">MENÜ SEÇENEKLERİ</span>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-1 hover:bg-slate-50 dark:hover:bg-slate-850 rounded">
                    <X size={18} />
                  </button>
                </div>

                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                        className={`w-full flex items-center justify-between p-2 rounded text-xs ${
                          isActive ? 'bg-blue-600 text-white font-bold' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon size={14} className="text-slate-400" />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className={`px-1.5 py-0.5 rounded font-bold text-[9px] ${
                            isActive ? 'bg-white text-blue-600' : 'bg-red-500 text-white'
                          }`}>
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-150 dark:border-slate-800">
                {/* Teme selection mobile */}
                <button
                  onClick={() => setTheme(currentTheme === 'light' ? 'dark' : 'light')}
                  className="w-full py-2 bg-slate-50 dark:bg-slate-800 text-xs font-bold rounded flex items-center justify-center gap-1.5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                >
                  {currentTheme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
                  <span>{currentTheme === 'light' ? 'Gece Modu' : 'Gündüz Modu'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* WORKSPACE & GLOBAL STATUS CONTROLS - ROW TOP BAR */}
      <main className="flex-1 flex flex-col min-w-0" id="main-application-window">
        {/* Top bar with Warehouse select, Role switch, Language switch, Cloud backup actions */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800/80 px-6 py-4 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between sticky top-0 z-10 transition-colors">
          <div className="flex flex-wrap items-center gap-3">
            {/* WAREHOUSE SCOPE FILTER (Multi-warehouse support - Section 16) */}
            <div className="flex items-center gap-1.5">
              <WhIcon className="text-slate-400 shrink-0" size={16} />
              <select
                value={selectedWarehouseId}
                onChange={(e) => setSelectedWarehouseId(e.target.value)}
                className="p-2 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-[11px] font-black rounded-xl text-slate-750 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
              >
                <option value="all">Saha Kapsamı: (Tüm Depolar &amp; Şantiyeler)</option>
                {warehouses.map(w => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>

            {/* QUICK MULTILANGUAGE SWITCHER WITH FLAGS (Section 16) */}
            <div className="flex bg-slate-50 dark:bg-slate-800 border border-slate-205 dark:border-slate-700 p-0.5 rounded-xl font-bold text-[11px] items-center">
              <button
                onClick={() => setLanguage('tr')}
                className={`px-2 py-1 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                  currentLanguage === 'tr' ? 'bg-white dark:bg-slate-710 text-teal-650 font-black shadow-xs' : 'text-slate-400'
                }`}
                title="Sistem dilini Türkçe yap"
              >
                <Globe size={11} />
                <span>TR</span>
              </button>
              <button
                onClick={() => setLanguage('bg')}
                className={`px-2 py-1 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                  currentLanguage === 'bg' ? 'bg-white dark:bg-slate-710 text-teal-650 font-black shadow-xs' : 'text-slate-400'
                }`}
                title="Sistem dilini Bulgarca yap"
              >
                <Globe size={11} />
                <span>BG</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* BULUT OPERASYONLARI (Save, Sync, Restore, Backup - Section 16) */}
            <div className="flex items-center gap-1.5 border-r border-slate-100 dark:border-slate-800 pr-3.5 mr-1 text-[11px]">
              <button
                onClick={handleCloudSync}
                disabled={isSyncing}
                className={`py-1.5 px-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-650 dark:text-slate-350 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center gap-1 font-bold ${
                  isSyncing ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                }`}
                title="Çevrimdışı veritabanınızı bulut sunucularıyla güvenle senkronize edin"
              >
                <CloudLightning className={isSyncing ? 'animate-spin' : ''} size={12} />
                <span>{isSyncing ? 'Eşitleniyor...' : 'Buluta Eşitle'}</span>
              </button>

              <button
                onClick={handleBackup}
                className="py-1.5 px-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-650 dark:text-slate-350 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center gap-1 font-bold cursor-pointer"
                title="Mevcut envanter yapısını bir JSON belgesi olarak yerel bilgisayarınıza yedekleyin"
              >
                <DatabaseBackup size={12} />
                <span>Yedek Al</span>
              </button>

              <button
                onClick={() => setIsDriveModalOpen(true)}
                className="py-1.5 px-2.5 bg-blue-50 dark:bg-blue-950/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-blue-600 dark:text-blue-400 border border-blue-250 dark:border-blue-800 rounded-xl flex items-center gap-1 font-bold cursor-pointer transition-all animate-pulse"
                title="Google Drive bulut yedekleme entegrasyonu ile yedekleri bulutta saklayın ve geri yükleyin"
              >
                <Cloud size={12} />
                <span>Google Drive</span>
              </button>

              <button
                onClick={handleClear}
                className="py-1.5 px-2.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 text-red-600 rounded-xl flex items-center gap-1 font-bold cursor-pointer transition-all border border-red-200 dark:border-red-900"
                title="Sistemdeki tüm verileri tamamen temizleyin (boşaltın)"
              >
                <Trash2 size={12} />
                <span>Verileri Temizle</span>
              </button>

              <button
                onClick={handleReset}
                className="py-1.5 px-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-xl flex items-center gap-1 font-bold cursor-pointer"
                title="Sistemi varsayılan fabrika ayarlarında sıfırlayın"
              >
                <RefreshCcw size={12} />
              </button>
            </div>

            {/* INTERACTIVE USER ROLE SWITCHER - Permitted in Section 15 */}
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700/60 font-semibold" id="role-selector-trigger">
              <UserSquare2 size={13} className="text-teal-600" />
              <select
                value={currentRole}
                onChange={(e) => setRole(e.target.value as any)}
                className="p-1 bg-transparent border-none text-[10px] font-black text-slate-750 dark:text-slate-250 focus:outline-none"
              >
                {rolesList.map(r => (
                  <option key={r} value={r}>Rol: {r}</option>
                ))}
              </select>
            </div>
            
            {/* User Badge indicator info */}
            <div className="hidden lg:flex items-center gap-2 ml-2 pr-1 text-[11px]" id="profile-indicator">
              <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-705 dark:text-slate-355 text-[10px] uppercase border border-slate-200 dark:border-slate-700">
                {currentUser.name.split(' ').map(n=>n[0]).join('')}
              </div>
            </div>
          </div>
        </header>

        {/* WORKSPACE VIEW PORT CONTAINER WINDOW */}
        <div className="flex-1 p-6 space-y-6 overflow-y-auto max-w-7xl w-full mx-auto" id="application-interactive-viewport">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
          >
            {renderActiveContent()}
          </motion.div>
        </div>
      </main>

      <GoogleDriveBackupModal isOpen={isDriveModalOpen} onClose={() => setIsDriveModalOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <SystemMainContent />
    </AppProvider>
  );
}
