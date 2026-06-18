/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Trash2, RotateCcw, ShieldCheck, HelpCircle, Package, Wrench, Building } from 'lucide-react';
import { motion } from 'motion/react';

export default function RecycleBin() {
  const { 
    products, 
    machines, 
    suppliers, 
    restoreProduct, 
    restoreMachine, 
    restoreSupplier, 
    currentRole 
  } = useApp();

  const [activeSegment, setActiveSegment] = useState<'products' | 'machines' | 'suppliers'>('products');

  const deletedProducts = products.filter(p => p.isDeleted);
  const deletedMachines = machines.filter(m => m.isDeleted);
  const deletedSuppliers = suppliers.filter(s => s.isDeleted);

  const canRestore = currentRole === 'Yönetici' || currentRole === 'Depo Sorumlusu' || currentRole === 'Şantiye Şefi';

  return (
    <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-150 dark:border-slate-700 p-6 space-y-6" id="recycle-bin-workspace">
      <div>
        <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5 uppercase tracking-wider">
          <Trash2 size={16} className="text-red-500 animate-bounce" />
          <span>Sistem Geri Dönüşüm Havuzu (Çöp Kutusu)</span>
        </h3>
        <p className="text-[11px] text-slate-400 mt-1">Elde olmadan silinen malzeme kartları, makinalar ve tedarikçilerin tutulduğu kurtarma çemberi</p>
      </div>

      {/* Segment Selector tabs */}
      <div className="flex bg-slate-100 dark:bg-slate-900/60 p-1 rounded-xl text-xs max-w-md">
        <button
          onClick={() => setActiveSegment('products')}
          className={`flex-1 py-2 rounded-lg font-black transition-all flex items-center justify-center gap-1.5 ${
            activeSegment === 'products'
              ? 'bg-white dark:bg-slate-800 text-teal-600 shadow-sm'
              : 'text-slate-500 hover:text-slate-850 dark:hover:text-slate-200'
          }`}
        >
          <Package size={14} />
          <span>Malzemeler ({deletedProducts.length})</span>
        </button>

        <button
          onClick={() => setActiveSegment('machines')}
          className={`flex-1 py-2 rounded-lg font-black transition-all flex items-center justify-center gap-1.5 ${
            activeSegment === 'machines'
              ? 'bg-white dark:bg-slate-800 text-teal-600 shadow-sm'
              : 'text-slate-500 hover:text-slate-850 dark:hover:text-slate-200'
          }`}
        >
          <Wrench size={14} />
          <span>Makinalar ({deletedMachines.length})</span>
        </button>

        <button
          onClick={() => setActiveSegment('suppliers')}
          className={`flex-1 py-2 rounded-lg font-black transition-all flex items-center justify-center gap-1.5 ${
            activeSegment === 'suppliers'
              ? 'bg-white dark:bg-slate-800 text-teal-600 shadow-sm'
              : 'text-slate-500 hover:text-slate-850 dark:hover:text-slate-200'
          }`}
        >
          <Building size={14} />
          <span>Firmalar ({deletedSuppliers.length})</span>
        </button>
      </div>

      {/* Deletion Table list display */}
      <div className="border border-slate-100 dark:border-slate-700/80 rounded-2xl overflow-hidden bg-slate-50/20 dark:bg-slate-900/10">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold border-b border-slate-150">
            <tr>
              <th className="p-3">Adı / Tanımı</th>
              <th className="p-3">Sistem Kodu</th>
              <th className="p-3">Silinme Tarihi</th>
              <th className="p-3 text-right">Aksiyonlar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-750">
            {activeSegment === 'products' && (
              deletedProducts.length > 0 ? (
                deletedProducts.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50/20">
                    <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">{p.name}</td>
                    <td className="p-3 font-mono text-slate-450">{p.code}</td>
                    <td className="p-3 text-slate-400 font-mono">{p.deletedAt ? new Date(p.deletedAt).toLocaleDateString('tr-TR') : 'Bilinmiyor'}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => restoreProduct(p.id)}
                        disabled={!canRestore}
                        className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 dark:bg-teal-950 dark:text-teal-300 text-teal-700 border border-teal-150 dark:border-teal-900 rounded-lg font-bold flex items-center gap-1 ml-auto cursor-pointer"
                      >
                        <RotateCcw size={13} />
                        <span>Envantere Geri Al</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="p-10 text-center text-slate-400 italic">Silinmiş malzeme kartı yok.</td>
                </tr>
              )
            )}

            {activeSegment === 'machines' && (
              deletedMachines.length > 0 ? (
                deletedMachines.map(m => (
                  <tr key={m.id} className="hover:bg-slate-50/20">
                    <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">{m.name}</td>
                    <td className="p-3 font-mono text-slate-450">{m.code}</td>
                    <td className="p-3 text-slate-400 font-mono">{m.deletedAt ? new Date(m.deletedAt).toLocaleDateString('tr-TR') : 'Bilinmiyor'}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => restoreMachine(m.id)}
                        disabled={!canRestore}
                        className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 dark:bg-teal-950 dark:text-teal-300 text-teal-700 border border-teal-150 dark:border-teal-900 rounded-lg font-bold flex items-center gap-1 ml-auto cursor-pointer"
                      >
                        <RotateCcw size={13} />
                        <span>Envantere Geri Al</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="p-10 text-center text-slate-400 italic">Silinmiş akitf makina kaydı bulunmamaktadır.</td>
                </tr>
              )
            )}

            {activeSegment === 'suppliers' && (
              deletedSuppliers.length > 0 ? (
                deletedSuppliers.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50/20">
                    <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">{s.name}</td>
                    <td className="p-3 font-mono text-slate-450">{s.taxNumber}</td>
                    <td className="p-3 text-slate-400 font-mono">{s.deletedAt ? new Date(s.deletedAt).toLocaleDateString('tr-TR') : 'Bilinmiyor'}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => restoreSupplier(s.id)}
                        disabled={!canRestore}
                        className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 dark:bg-teal-950 dark:text-teal-300 text-teal-700 border border-teal-150 dark:border-teal-900 rounded-lg font-bold flex items-center gap-1 ml-auto cursor-pointer"
                      >
                        <RotateCcw size={13} />
                        <span>Envantere Geri Al</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="p-10 text-center text-slate-400 italic">Silinmiş aktif tedarikçi firma kaydı bulunmamaktadır.</td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>

      <div className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl flex items-center gap-2 text-xs text-slate-500">
        <HelpCircle size={15} className="text-slate-400" />
        <span>Geri Dönüşüm havuzundaki kayıtları envantere kurtarırsanız, ilişkili tüm hareket geçmişleri ve makina parça bağlantıları anında eski haline geri döner.</span>
      </div>
    </div>
  );
}
