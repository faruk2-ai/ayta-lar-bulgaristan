/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MaintenanceLog } from '../types';
import { 
  Wrench, 
  Calendar, 
  Clock, 
  Check, 
  AlertTriangle, 
  AlertCircle, 
  CheckCircle,
  Clock3,
  Search,
  Filter
} from 'lucide-react';
import { motion } from 'motion/react';

export default function Maintenance() {
  const { maintenanceLogs, machines, updateMaintenanceStatus, t } = useApp();
  const [activeFilter, setActiveFilter] = useState<'Tümü' | 'Tamamlandı' | 'Bekliyor' | 'Gecikti'>('Tümü');
  const [search, setSearch] = useState('');

  const activeLogs = maintenanceLogs.filter(log => {
    const matchesFilter = activeFilter === 'Tümü' || log.status === activeFilter;
    const machineObj = machines.find(m => m.id === log.machineId);
    const matchesSearch = 
      log.type.toLowerCase().includes(search.toLowerCase()) ||
      log.description.toLowerCase().includes(search.toLowerCase()) ||
      (machineObj && machineObj.name.toLowerCase().includes(search.toLowerCase()));
    
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6" id="maintenance-panel">
      {/* Alert zone: Gecikmiş / Bekleyen bakımlar */}
      {maintenanceLogs.filter(l => l.status === 'Gecikti').length > 0 && (
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900 p-4.5 rounded-2xl flex items-start gap-3 text-red-900 dark:text-red-200">
          <AlertCircle className="text-red-600 dark:text-red-400 shrink-0 mt-0.5" size={18} />
          <div>
            <h4 className="font-extrabold text-xs uppercase tracking-wider">⚠️ DİKKAT: Zamanı Geçmiş Makina Bakımları Var!</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-450 mt-1">Sistemde acilen müdahale edilmesi gereken {maintenanceLogs.filter(l => l.status === 'Gecikti').length} adet zamanı geçmiş servis kaydı tespit edildi. Gecikme, iş makinelerinde parça aşınmasına ve şantiye duruşlarına sebep olabilir.</p>
          </div>
        </div>
      )}

      {/* Control bar */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
          <input
            type="text"
            placeholder="Bakım veya iş makinası ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>

        {/* Tab Filters */}
        <div className="flex bg-slate-100 dark:bg-slate-900/60 p-0.5 rounded-xl font-semibold gap-1 text-[11px]">
          {(['Tümü', 'Bekliyor', 'Gecikti', 'Tamamlandı'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeFilter === filter
                  ? 'bg-white dark:bg-slate-800 text-teal-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {filter === 'Tümü' ? 'Tümü' : filter === 'Bekliyor' ? 'Bekleyen' : filter === 'Gecikti' ? 'Geciken' : 'Tamamlanan'}
            </button>
          ))}
        </div>
      </div>

      {/* List block */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="maintenance-grid">
        {activeLogs.length > 0 ? (
          activeLogs.map((log) => {
            const machineObj = machines.find(m => m.id === log.machineId);
            const isCompleted = log.status === 'Tamamlandı';
            const isOverdue = log.status === 'Gecikti';
            const isPending = log.status === 'Bekliyor' || log.status === 'Bekiyor';

            return (
              <div
                key={log.id}
                className={`bg-white dark:bg-slate-800 p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                  isOverdue 
                    ? 'border-red-200 dark:border-red-950/80' 
                    : isPending 
                    ? 'border-amber-200 dark:border-amber-900' 
                    : 'border-slate-100 dark:border-slate-700/80 hover:border-slate-200'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className={`px-2 py-0.5 rounded font-extrabold text-[9px] ${
                        isOverdue 
                          ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300' 
                          : isPending 
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' 
                          : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      }`}>
                        {log.status.toUpperCase()}
                      </span>
                      <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm mt-2 leading-snug">
                        {machineObj?.name || 'Ekipman'}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">Sınıflandırma: {log.type}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-black font-mono text-slate-700 dark:text-slate-300">
                        ₺{log.cost.toLocaleString('tr-TR')}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl space-y-2 text-[11px] text-slate-500 font-medium">
                    <p className="flex items-center gap-1.5">
                      <Calendar size={13} className="text-slate-400" />
                      <span>{t.purchaseDate}: <strong className="text-slate-700 dark:text-slate-300 font-mono">{log.date}</strong></span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Clock size={13} className="text-slate-400" />
                      <span>Bakım Kilometresi: <strong className="text-teal-600">{log.workingHourAtMaintenance} M/Ç</strong></span>
                    </p>
                    {log.nextMaintenanceHours && (
                      <p className="flex items-center gap-1.5 font-bold text-teal-600">
                        <Clock3 size={13} />
                        <span>Sonraki Bakım: {log.nextMaintenanceHours} M/Ç</span>
                      </p>
                    )}
                    {log.nextMaintenanceDate && (
                      <p className="flex items-center gap-1.5 font-bold text-amber-600">
                        <Calendar size={13} />
                        <span>Hedef Tarih: {log.nextMaintenanceDate}</span>
                      </p>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-4 leading-relaxed font-sans italic">
                    "{log.description}"
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-50 dark:border-slate-700 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Sorumlu: <strong>{log.performedBy}</strong></span>

                  {!isCompleted && (
                    <button
                      onClick={() => updateMaintenanceStatus(log.id, 'Tamamlandı')}
                      className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold flex items-center gap-0.5 shadow-sm transition-colors"
                      title="Bakımı onayla"
                    >
                      <Check size={12} />
                      <span>Onayla</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-20 text-center text-slate-400 dark:text-slate-500">
            <Wrench className="mx-auto text-slate-300 dark:text-slate-600 mb-2.5" size={40} />
            <p className="text-xs">Filtrelere uygun makina kontrolü bulunmamaktadır.</p>
          </div>
        )}
      </div>
    </div>
  );
}
