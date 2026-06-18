/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useApp } from '../context/AppContext';
import { motion } from 'motion/react';
import { 
  Package, 
  AlertTriangle, 
  Settings as SettingsIcon, 
  TrendingUp, 
  Truck, 
  Activity, 
  CornerDownRight,
  Warehouse as WhIcon
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';

export default function Dashboard({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const { products, machines, suppliers, movements, maintenanceLogs, auditLogs, t, selectedWarehouseId } = useApp();

  // Filter products by selected warehouse
  const activeProducts = products.filter(p => !p.isDeleted && (selectedWarehouseId === 'all' || p.location.warehouse.includes(selectedWarehouseId) || (selectedWarehouseId === 'wh-1' && p.location.warehouse.includes('Merkez')) || (selectedWarehouseId === 'wh-2' && p.location.warehouse.includes('Kuzey')) || (selectedWarehouseId === 'wh-3' && p.location.warehouse.includes('Bulgaristan'))));
  const activeMachines = machines.filter(m => !m.isDeleted);
  const activeSuppliers = suppliers.filter(s => !s.isDeleted);

  // Compute stats
  const totalItemCount = activeProducts.length;
  
  // Critical stock levels
  const criticalItems = activeProducts.filter(p => p.currentQuantity <= p.criticalStock);
  const lowStockItems = activeProducts.filter(p => p.currentQuantity > p.criticalStock && p.currentQuantity <= p.minStock);

  // Total warehouse values (simulated based on previous entry price or default 100 TL / item if not logged)
  const totalValueHash = activeProducts.reduce((sum, p) => {
    // find most recent entry price
    const latestIn = movements.find(m => m.productId === p.id && m.type === 'GİRİŞ');
    const costPrice = latestIn?.unitPrice || 150; // fallback standard unit price
    return sum + (p.currentQuantity * costPrice);
  }, 0);

  // Maintenance notifications
  const dueMaintenance = maintenanceLogs.filter(log => log.status === 'Gecikti' || log.status === 'Bekliyor');

  // Multi-warehouse distributions
  const whDist = [
    { name: 'Depo A (Merkez)', value: activeProducts.filter(p => p.location.warehouse.includes('Merkez') || p.location.warehouse.includes('Depo A')).reduce((acc, cur) => acc + cur.currentQuantity, 0) },
    { name: 'Depo B (Tünel)', value: activeProducts.filter(p => p.location.warehouse.includes('Kuzey') || p.location.warehouse.includes('Depo B')).reduce((acc, cur) => acc + cur.currentQuantity, 0) },
    { name: 'Depo C (Balkan)', value: activeProducts.filter(p => p.location.warehouse.includes('Bulgaristan') || p.location.warehouse.includes('Depo C')).reduce((acc, cur) => acc + cur.currentQuantity, 0) },
  ];

  const colors = ['#0f766e', '#0369a1', '#b45309'];

  // Categories count
  const categoryCounts: { [key: string]: number } = {};
  activeProducts.forEach(p => {
    categoryCounts[p.category] = (categoryCounts[p.category] || 0) + p.currentQuantity;
  });

  const catChartData = Object.keys(categoryCounts).map(cat => ({
    name: cat,
    quantity: categoryCounts[cat]
  }));

  // Safe container transition parameters
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <motion.div 
      variants={container} 
      initial="hidden" 
      animate="show" 
      className="space-y-6"
      id="dashboard-container"
    >
      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="metric-cards">
        <motion.div 
          onClick={() => setActiveTab('PRODUCTS')}
          variants={item} 
          className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:border-teal-500 cursor-pointer transition-all flex items-start justify-between"
          id="stat-total-products"
        >
          <div>
            <p className="text-xs font-mono text-slate-400 dark:text-slate-400 uppercase tracking-wider">ToplaM MALZEME</p>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-2">{totalItemCount} Kalem</h3>
            <p className="text-xs text-slate-500 mt-1">/{activeProducts.reduce((sum, p) => sum + p.currentQuantity, 0)} {t.currentStock}</p>
          </div>
          <div className="p-3 bg-teal-50 dark:bg-teal-950/40 text-teal-600 rounded-xl">
            <Package size={22} />
          </div>
        </motion.div>

        <motion.div 
          onClick={() => setActiveTab('PRODUCTS')}
          variants={item} 
          className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:border-red-500 cursor-pointer transition-all flex items-start justify-between"
          id="stat-critical-stock"
        >
          <div>
            <p className="text-xs font-mono text-slate-400 dark:text-slate-400 uppercase tracking-wider">KRİTİK STOK SEVİYESİ</p>
            <h3 className="text-2xl font-bold text-red-600 dark:text-red-400 mt-2">{criticalItems.length} Ürün</h3>
            <p className="text-xs text-slate-500 mt-1">{lowStockItems.length} ürün minimum stok seviyesinde</p>
          </div>
          <div className={`p-3 rounded-xl ${criticalItems.length > 0 ? 'bg-red-50 dark:bg-red-950/40 text-red-600' : 'bg-slate-50 dark:bg-slate-700 text-slate-400'}`}>
            <AlertTriangle size={22} />
          </div>
        </motion.div>

        <motion.div 
          variants={item} 
          className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-start justify-between"
          id="stat-warehouse-value"
        >
          <div>
            <p className="text-xs font-mono text-slate-400 dark:text-slate-400 uppercase tracking-wider">TOPLAM DEPO DEĞERİ</p>
            <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">
              ₺{totalValueHash.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-xs text-slate-500 mt-1">KDV dahil hesaplanan güncel değer</p>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 rounded-xl">
            <TrendingUp size={22} />
          </div>
        </motion.div>

        <motion.div 
          onClick={() => setActiveTab('MAINTENANCE')}
          variants={item} 
          className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:border-amber-500 cursor-pointer transition-all flex items-start justify-between"
          id="stat-maintenance-alerts"
        >
          <div>
            <p className="text-xs font-mono text-slate-400 dark:text-slate-400 uppercase tracking-wider">{t.maintenanceAlert}</p>
            <h3 className="text-2xl font-bold text-amber-500 mt-2">{dueMaintenance.length} İşlem</h3>
            <p className="text-xs text-slate-500 mt-1">{activeMachines.length} aktif makina izleniyor</p>
          </div>
          <div className={`p-3 rounded-xl ${dueMaintenance.length > 0 ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-500' : 'bg-slate-50 dark:bg-slate-700 text-slate-400'}`}>
            <SettingsIcon size={22} />
          </div>
        </motion.div>
      </div>

      {/* Critical Stock Alert Zone */}
      {criticalItems.length > 0 && (
        <motion.div 
          variants={item} 
          className="bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900 p-4 rounded-2xl shadow-sm text-red-900 dark:text-red-200"
          id="critical-items-banner"
        >
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="text-red-600 dark:text-red-400 animate-pulse" size={20} />
            <h4 className="font-bold text-sm tracking-tight">{t.criticalStockAlert}!</h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {criticalItems.map(p => (
              <div 
                key={p.id} 
                onClick={() => setActiveTab('PRODUCTS')}
                className="bg-white dark:bg-slate-800/80 p-3 rounded-xl border border-red-200 dark:border-red-950 cursor-pointer hover:shadow-sm"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate pr-2">{p.name}</h5>
                    <p className="text-[10px] font-mono text-slate-400 mt-0.5">{p.code} • {p.brand}</p>
                  </div>
                  <span className="text-[11px] font-bold bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 px-2 py-0.5 rounded-full">
                    {p.currentQuantity} / {p.criticalStock} {p.unit}
                  </span>
                </div>
                <div className="mt-2 text-[10px] text-slate-500 flex items-center gap-1">
                  <WhIcon size={12} className="inline text-slate-400" />
                  <span>{p.location.warehouse} ({p.location.shelf} - {p.location.bin})</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Charts & Distributions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="dashboard-charts">
        {/* Depo Bazlı Stok Dağılımı */}
        <motion.div variants={item} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 mb-1">{t.multiWarehouse}</h4>
            <p className="text-xs text-slate-400 mb-4">Stok adetlerinin depolara göre yüzde ağırlığı</p>
          </div>
          <div className="h-48 flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={whDist}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {whDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#f1f5f9', fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 mt-2">
            {whDist.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: colors[index] }}></span>
                  <span className="truncate max-w-[170px]">{item.name}</span>
                </div>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{item.value} Birim</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Kategori Bazlı Mevcut Stok Miktarları */}
        <motion.div variants={item} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm lg:col-span-2">
          <div>
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 mb-1">Kategori Bazlı Stok Seviyesi</h4>
            <p className="text-xs text-slate-400 mb-4">Mevcut toplam stok hacminin ürün kategorilerine göre dağılımı</p>
          </div>
          <div className="h-64">
            {catChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={catChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} strokeWidth={0.5} />
                  <YAxis stroke="#94a3b8" fontSize={11} strokeWidth={0.5} />
                  <Tooltip
                    contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#f1f5f9', fontSize: '12px' }}
                  />
                  <Bar dataKey="quantity" fill="#0f766e" radius={[4, 4, 0, 0]} name="Stok Miktarı">
                    {catChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#0f766e' : '#0d9488'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">{t.noData}</div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Bottom Row: Recent Logs & Next Maintenance Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="dashboard-bottom-row">
        {/* Live System operations log */}
        <motion.div variants={item} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Activity size={16} className="text-teal-600" />
                <span>Son İşlemler ve Loglar</span>
              </h4>
              <button 
                onClick={() => setActiveTab('AUDIT_LOGS')}
                className="text-xs font-medium text-teal-600 hover:underline"
              >
                Hepsini Gör
              </button>
            </div>
            <div className="space-y-4 max-h-[280px] overflow-y-auto pr-1">
              {auditLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="text-xs flex items-start gap-2.5 border-b border-slate-50 dark:border-slate-700/50 pb-2.5 last:border-0 last:pb-0">
                  <div className="mt-0.5 p-1 bg-slate-100 dark:bg-slate-700 rounded text-slate-400 shrink-0">
                    <CornerDownRight size={12} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-700 dark:text-slate-300 truncate">{log.action}</span>
                      <span className="font-mono text-[9px] text-slate-400 shrink-0">
                        {new Date(log.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5 line-clamp-2 leading-relaxed">{log.details}</p>
                    <div className="flex items-center gap-2 mt-1 text-[9px] text-slate-400">
                      <span className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.2 rounded font-semibold text-slate-600 dark:text-slate-300">
                        {log.userName}
                      </span>
                      <span>({log.userRole})</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Maintenance Schedule Panel */}
        <motion.div variants={item} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <SettingsIcon size={16} className="text-amber-500 animate-spin" style={{ animationDuration: '6s' }} />
                <span>{t.maintenanceAlert}</span>
              </h4>
              <button 
                onClick={() => setActiveTab('MAINTENANCE')}
                className="text-xs font-medium text-amber-500 hover:underline"
              >
                Bakımları Planla
              </button>
            </div>
            
            <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
              {dueMaintenance.length > 0 ? (
                dueMaintenance.map((log) => {
                  const macObj = machines.find(m => m.id === log.machineId);
                  return (
                    <div key={log.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700/60 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800 dark:text-slate-200">{macObj?.name || 'Makineler'}</span>
                          <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                            log.status === 'Gecikti' ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}>
                            {log.status === 'Gecikti' ? 'GECİKTİ' : 'BEKLİYOR'}
                          </span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-1 font-semibold">{log.type}</p>
                        <p className="text-slate-400 dark:text-slate-400 text-[10px] mt-0.5 line-clamp-1 italic">"{log.description}"</p>
                      </div>
                      <div className="text-right shrink-0">
                        {log.nextMaintenanceDate && (
                          <p className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-400">
                            Hedef: {log.nextMaintenanceDate}
                          </p>
                        )}
                        {log.nextMaintenanceHours && (
                          <p className="text-[10px] text-amber-600 mt-0.5">
                            Hedef: {log.nextMaintenanceHours} M/Ç
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="h-40 flex flex-col items-center justify-center text-slate-400 gap-1.5">
                  <Package className="text-slate-300 dark:text-slate-600" size={32} />
                  <p className="text-xs">Ufukta planlı veya geciken makina bakımı yok.</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
