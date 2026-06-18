/**
 * @license
 * SPDX-License-Identifier:Apache-2.0
 */

import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Shield, Search, Download, Clock, SlidersHorizontal } from 'lucide-react';

export default function AuditLogs() {
  const { auditLogs } = useApp();
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = 
      log.action.toLowerCase().includes(query.toLowerCase()) ||
      log.details.toLowerCase().includes(query.toLowerCase()) ||
      log.userName.toLowerCase().includes(query.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || log.userRole === roleFilter;

    return matchesSearch && matchesRole;
  });

  const exportLogsAsJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(auditLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `depo_sistem_loglari_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const rolesList = ['Yönetici', 'Muhasebe', 'Satın Alma', 'Depo Sorumlusu', 'Şantiye Şefi', 'Operatör'];

  return (
    <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-150 dark:border-slate-700/80 shadow-sm p-6 space-y-6" id="audit-logs-module">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-50 dark:border-slate-700 pb-4">
        <div>
          <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5 uppercase tracking-wider">
            <Shield size={16} className="text-teal-600" />
            <span>Sistem Güvenliği ve İşlem Günlükleri (Audit Trails)</span>
          </h3>
          <p className="text-[11px] text-slate-400 mt-1">Hangi kullanıcının hangi parça kaydı üzerinde ne zaman işlem yaptığının şeffaf dökümü</p>
        </div>

        <button
          onClick={exportLogsAsJson}
          className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-650 dark:text-slate-350 flex items-center gap-1 shadow-xs shrink-0 self-end sm:self-auto"
        >
          <Download size={14} />
          <span>Veriyi JSON Çıkar</span>
        </button>
      </div>

      {/* Filter and query */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
          <input
            type="text"
            placeholder="Aksiyon, açıklama veya kullanıcı adıyla canlı filtre..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-600 dark:text-slate-300"
        >
          <option value="all">Tüm Yetki Grupları</option>
          {rolesList.map(role => <option key={role} value={role}>{role}</option>)}
        </select>
      </div>

      {/* Log list table */}
      <div className="border border-slate-100 dark:border-slate-700 rounded-2xl overflow-hidden bg-slate-50/20 dark:bg-slate-900/10">
        <div className="overflow-x-auto max-h-[480px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-55 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold border-b border-slate-150 dark:border-slate-700 sticky top-0">
              <tr>
                <th className="p-3">Tarih / Saat</th>
                <th className="p-3">Kullanıcı Sorumlusu</th>
                <th className="p-3">Yapılan Değişiklik / Aksiyon</th>
                <th className="p-3">İşlem Detayları</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-750 font-sans">
              {filteredLogs.length > 0 ? (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-700/15">
                    <td className="p-3 font-mono text-slate-400 text-[10px] whitespace-nowrap">
                      <span className="flex items-center gap-1">
                        <Clock size={11} className="text-slate-400" />
                        <span>{new Date(log.timestamp).toLocaleString('tr-TR')}</span>
                      </span>
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <div>
                        <span className="font-extrabold text-slate-800 dark:text-slate-200">{log.userName}</span>
                        <span className="text-[10px] text-slate-400 block font-semibold">Grup: {log.userRole}</span>
                      </div>
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-705 text-slate-700 dark:text-slate-300 rounded text-[10px] font-extrabold border border-slate-200/50 dark:border-slate-650/40">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-3 text-slate-650 dark:text-slate-350 leading-relaxed text-[11px] min-w-[280px]">
                      {log.details}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-400 italic">
                    Log verisi bulunamadı.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
