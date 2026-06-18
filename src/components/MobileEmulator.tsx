/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Smartphone, 
  Search, 
  QrCode, 
  Camera, 
  Boxes, 
  Check, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Zap, 
  History, 
  Package,
  Sparkles,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function MobileEmulator() {
  const { products, movements, addStockMovement, currentUser } = useApp();
  const [mobileQuery, setMobileQuery] = useState('');
  const [scannedProductCode, setScannedProductCode] = useState('');
  const [isScannerActive, setIsScannerActive] = useState(false);
  const [photoCaptured, setPhotoCaptured] = useState(false);
  const [successAnimation, setSuccessAnimation] = useState(false);

  // Quick transaction state
  const [selectedProductId, setSelectedProductId] = useState('');
  const [amount, setAmount] = useState(1);
  const [isEntryMode, setIsEntryMode] = useState(true);

  const activeProducts = products.filter(p => !p.isDeleted);
  
  const filteredProducts = activeProducts.filter(p => {
    const q = mobileQuery.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q);
  });

  const handleMobileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || amount <= 0) return;

    const matched = activeProducts.find(p => p.id === selectedProductId);
    if (!matched) return;

    if (!isEntryMode && matched.currentQuantity < amount) {
      alert("HATA: Depoda yeterli stok yok!");
      return;
    }

    addStockMovement({
      productId: selectedProductId,
      type: isEntryMode ? 'GİRİŞ' : 'ÇIKIŞ',
      quantity: amount,
      receivedBy: isEntryMode ? currentUser.name : undefined,
      receiverBy: !isEntryMode ? 'Şantiye İşçisi' : undefined,
      purpose: !isEntryMode ? 'Mobil Hızlı Pratik Sahaf Çıkışı' : 'Mobil Mal Kabul',
    });

    setSuccessAnimation(true);
    setSelectedProductId('');
    setAmount(1);

    setTimeout(() => {
      setSuccessAnimation(false);
    }, 2500);
  };

  // Simulated scan of part
  const mockBarcodeScan = (code: string) => {
    setScannedProductCode(code);
    setIsScannerActive(true);
    setTimeout(() => {
      setIsScannerActive(false);
      setMobileQuery(code);
    }, 1500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" id="mobile-emulator-container">
      {/* Left panel: Info Guide */}
      <div className="lg:col-span-4 bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-705 shadow-sm space-y-4">
        <div>
          <span className="text-[9px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 font-extrabold px-2 py-0.5 rounded tracking-wider uppercase">
            MOBİL KULLANIM SİMÜLASYONU
          </span>
          <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 mt-2">Saha Mobil Portalı (Section 14)</h3>
          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">Depo sorumluları ve şantiye ekipleri yedek parça depolarında gezerken, tablet ve telefonlarından QR Kod/Barkod okutarak veya fotoğraf yükleyerek işlemleri gerçekleştirebilirler.</p>
        </div>

        {/* Action guidelines */}
        <div className="space-y-2 text-xs">
          <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl space-y-1 text-slate-650 dark:text-slate-350">
            <p className="font-bold flex items-center gap-1"><QrCode size={13} className="text-indigo-600" /> Barkod &amp; QR Okuyucu</p>
            <p className="text-[10px] text-slate-400">Ürünlerin üzerindeki etiketleri cep telefonu kamerasıyla okutup, malzeme kartlarına anında ulaşabilirsiniz.</p>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl space-y-1 text-slate-650 dark:text-slate-350">
            <p className="font-bold flex items-center gap-1"><Camera size={13} className="text-indigo-650" /> Saha Hasar / Fotoğraf Çekim</p>
            <p className="text-[10px] text-slate-400">Arızalı parçanın fotoğrafını anında çekerek ilgili makina bakım kaydı veya faturaya ekleyebilirsiniz.</p>
          </div>
        </div>
      </div>

      {/* Center/Right: Visual Device Emulator Mockup */}
      <div className="lg:col-span-8 flex justify-center">
        {/* Customized device frame */}
        <div className="relative mx-auto border-gray-800 dark:border-gray-800 bg-gray-800 border-[14px] rounded-[2.5rem] h-[640px] w-[320px] shadow-2xl flex flex-col overflow-hidden">
          {/* Notch Speaker and Camera */}
          <div className="absolute top-0 inset-x-0 h-4 bg-gray-850 z-20 flex justify-center items-center">
            <div className="w-16 h-2.5 bg-black rounded-b-lg flex justify-around px-2 items-center gap-1">
              <span className="w-1 h-1 bg-blue-500 rounded-full"></span>
              <span className="w-4 h-1 bg-zinc-800 rounded-sm"></span>
            </div>
          </div>

          {/* Screen Content */}
          <div className="flex-1 bg-slate-50 dark:bg-slate-900 flex flex-col overflow-y-auto text-xs text-slate-600 pt-5 pr-1 relative">
            
            {/* Header Status Bar inside mobile */}
            <div className="px-4 py-2 bg-slate-100 dark:bg-slate-805/80 border-b border-slate-200/50 flex justify-between items-center text-[10px] text-slate-450 font-bold font-mono">
              <span>TR-MOBILE</span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Çevrimdışı Aktif</span>
              </span>
            </div>

            {/* Mobile App Body */}
            <div className="p-3 space-y-4 flex-1">
              {/* App banner */}
              <div className="p-2.5 bg-indigo-600 rounded-xl text-white flex items-center justify-between shadow-sm">
                <div>
                  <h4 className="font-black text-[13px] tracking-tight">DepoCep Mobil v1.0</h4>
                  <p className="text-[9px] text-indigo-200">Kullanıcı: {currentUser.name}</p>
                </div>
                <Smartphone size={20} className="text-indigo-200" />
              </div>

              {/* Dynamic feedback indicator */}
              <AnimatePresence>
                {successAnimation && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="p-3 bg-emerald-500 text-white rounded-xl text-center space-y-1 shadow-md"
                  >
                    <Check className="mx-auto" size={18} />
                    <strong>Mobil İşlem Tamamlandı!</strong>
                    <p className="text-[9px] text-emerald-100">Stok anında senkronize edildi.</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Quick interactive scanner simulator */}
              <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-150 shadow-xs space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="font-extrabold text-[10px] text-slate-500 uppercase tracking-wider">Hızlı Mobil Donanım Simülatörü</span>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                  {/* Simulate Scans */}
                  <button
                    onClick={() => mockBarcodeScan('FLT-44040')}
                    className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-lg font-bold flex items-center justify-center gap-1 text-slate-700 dark:text-slate-250 cursor-pointer"
                  >
                    <QrCode size={13} className="text-indigo-650" />
                    <span>Lube Filtre Tarat</span>
                  </button>

                  <button
                    onClick={() => mockBarcodeScan('OIL-1040')}
                    className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-lg font-bold flex items-center justify-center gap-1 text-slate-700 dark:text-slate-250 cursor-pointer"
                  >
                    <QrCode size={13} className="text-amber-550" />
                    <span>Yağ Varili Tarat</span>
                  </button>
                </div>

                {isScannerActive && (
                  <div className="p-3 bg-violet-50 dark:bg-violet-950/20 border border-violet-100 dark:border-violet-900 rounded-lg text-center text-violet-800 dark:text-violet-300 font-semibold text-[10px] flex flex-col items-center gap-1.5 animate-pulse">
                    <span className="w-4 h-4 border-2 border-t-transparent border-indigo-600 rounded-full animate-spin"></span>
                    <span>Cep Telefonu Kamerası Barkodu Çözümlüyor: <strong>{scannedProductCode}</strong></span>
                  </div>
                )}
              </div>

              {/* Instant Search input */}
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 text-slate-400" size={13} />
                <input
                  type="text"
                  placeholder="Saha stoğundan malzeme parça arayın..."
                  value={mobileQuery}
                  onChange={(e) => setMobileQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-[11px] focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Mini results feed */}
              {mobileQuery && (
                <div className="bg-white dark:bg-slate-800 border border-slate-150 dark:border-slate-750 p-2.5 rounded-xl space-y-2 max-h-36 overflow-y-auto">
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map(p => (
                      <div 
                        key={p.id} 
                        onClick={() => { setSelectedProductId(p.id); setMobileQuery(''); }}
                        className="p-1.5 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 rounded border border-slate-100 dark:border-slate-800 cursor-pointer flex justify-between items-center text-[10px]"
                      >
                        <div>
                          <strong className="text-slate-800 dark:text-slate-200">{p.name}</strong>
                          <span className="text-[9px] text-slate-400 block font-mono">Stok: {p.currentQuantity} {p.unit}</span>
                        </div>
                        <span className="bg-slate-200 dark:bg-slate-700 px-1 font-mono rounded text-[8px] text-slate-500">SEÇ</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-[9px] text-slate-400 italic text-center py-2">Eşleşen ürün bulunamadı.</p>
                  )}
                </div>
              )}

              {/* Quick Transaction action forms */}
              <form onSubmit={handleMobileSubmit} className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-150 shadow-xs space-y-3">
                <h5 className="font-extrabold text-[10px] text-slate-550 flex items-center gap-1">
                  <Boxes size={13} className="text-indigo-600" />
                  <span>Sahada Hızlı Stok Düzenleme</span>
                </h5>

                {/* Sub-selector of Action */}
                <div className="grid grid-cols-2 p-0.5 bg-slate-100 rounded-lg text-[9px]">
                  <button
                    type="button"
                    onClick={() => setIsEntryMode(true)}
                    className={`py-1 rounded font-bold transition-all ${isEntryMode ? 'bg-white text-emerald-600 shadow-xs' : 'text-slate-500'}`}
                  >
                    Giriş (Gelen)
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEntryMode(false)}
                    className={`py-1 rounded font-bold transition-all ${!isEntryMode ? 'bg-white text-amber-500 shadow-xs' : 'text-slate-500'}`}
                  >
                    Çıkış (Saha)
                  </button>
                </div>

                <div className="space-y-1.5 text-[10px]">
                  <div>
                    <label className="block text-slate-400 font-bold">Malzeme Seçin</label>
                    <select
                      value={selectedProductId}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 rounded-lg font-semibold"
                    >
                      <option value="">-- Parça Seçiniz --</option>
                      {activeProducts.map(p => (
                        <option key={p.id} value={p.id}>{p.name} ({p.currentQuantity} {p.unit})</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-400 font-bold">İşlem Miktarı</label>
                      <input
                        type="number"
                        min={1}
                        value={amount}
                        onChange={(e) => setAmount(Math.max(1, Number(e.target.value)))}
                        className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 rounded-lg text-[10px] font-mono"
                      />
                    </div>
                    
                    <div className="flex flex-col justify-end">
                      <button
                        type="submit"
                        disabled={!selectedProductId}
                        className={`w-full p-1.5 rounded-lg text-[10px] font-bold text-white shadow-xs ${
                          !selectedProductId 
                            ? 'bg-slate-300' 
                            : isEntryMode 
                            ? 'bg-emerald-600 hover:bg-emerald-700' 
                            : 'bg-amber-600 hover:bg-amber-700'
                        }`}
                      >
                        {isEntryMode ? 'Kabul Et' : 'Kullan'}
                      </button>
                    </div>
                  </div>
                </div>
              </form>

              {/* Photo Snapping simulation */}
              <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-150 shadow-xs space-y-2 text-[10px]">
                <h5 className="font-extrabold text-[10px] text-slate-500 flex items-center gap-1">
                  <Camera size={13} className="text-zinc-500" />
                  <span>Saha Fotoğraf Kanıtı Ekle</span>
                </h5>

                {photoCaptured ? (
                  <div className="p-2 bg-indigo-50/50 rounded-lg border border-indigo-100 flex items-center justify-between">
                    <span>📸 <strong>hasar_fiyat_bilgi.png</strong> eklendi!</span>
                    <button
                      onClick={() => setPhotoCaptured(false)}
                      className="text-red-500 font-bold font-mono text-[9px] hover:underline"
                    >
                      SİL
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setPhotoCaptured(true)}
                    className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 rounded-lg text-indigo-700 font-semibold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Camera size={12} />
                    <span>Simüle Kamera ile Resim Çek</span>
                  </button>
                )}
              </div>

            </div>

            {/* Simulated home button notch at the bottom */}
            <div className="p-2 flex justify-center bg-slate-100 dark:bg-slate-900">
              <span className="w-16 h-1 bg-gray-500 rounded-full"></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
