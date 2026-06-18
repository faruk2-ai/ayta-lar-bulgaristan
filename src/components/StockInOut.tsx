/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { StockMovement, UserRole, DocumentInfo } from '../types';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  Calendar, 
  FileText, 
  CheckCircle, 
  Upload, 
  Trash2, 
  Truck, 
  User, 
  DollarSign, 
  FileCheck,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';

export default function StockInOut() {
  const { 
    products, 
    machines, 
    suppliers, 
    movements, 
    addStockMovement, 
    addDocument, 
    currentUser, 
    t 
  } = useApp();

  // Active Transaction Tab
  const [activeSubTab, setActiveSubTab] = useState<'GİRİŞ' | 'ÇIKIŞ'>('GİRİŞ');

  // Common fields
  const [selectedProductId, setSelectedProductId] = useState('');
  const [qty, setQty] = useState(1);

  // Entry specific
  const [waybillNum, setWaybillNum] = useState('');
  const [invoiceNum, setInvoiceNum] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [deliveredBy, setDeliveredBy] = useState('');
  const [receivedBy, setReceivedBy] = useState(currentUser.name);
  const [unitPrice, setUnitPrice] = useState<number>(0);
  const [taxRate, setTaxRate] = useState<number>(20); // standard 20% KDV

  // Exit specific
  const [exitReceiver, setExitReceiver] = useState('');
  const [exitApprover, setExitApprover] = useState(currentUser.name);
  const [exitPurpose, setExitPurpose] = useState('');
  const [exitMachineId, setExitMachineId] = useState('');
  const [exitProject, setExitProject] = useState('');

  // Document attachments
  const [attachedFile, setAttachedFile] = useState<{ name: string; size: string; type: string } | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Notification feedback
  const [successMsg, setSuccessMsg] = useState('');

  const activeProducts = products.filter(p => !p.isDeleted);
  const activeMachines = machines.filter(m => !m.isDeleted);
  const activeSuppliers = suppliers.filter(s => !s.isDeleted);

  const selectedProduct = activeProducts.find(p => p.id === selectedProductId);

  const handleDocumentDrag = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDocumentDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const mockDoc: DocumentInfo = {
        id: `doc-${Date.now()}`,
        name: file.name.substring(0, file.name.lastIndexOf('.')) || file.name,
        type: activeSubTab === 'GİRİŞ' ? 'Fatura' : 'İrsaliye',
        fileName: file.name,
        fileSize: `${(file.size / 1024).toFixed(1)} KB`,
        uploadDate: new Date().toISOString().split('T')[0],
        uploadedBy: currentUser.name,
      };
      addDocument(mockDoc);
      setAttachedFile({ name: file.name, size: mockDoc.fileSize, type: file.type });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const mockDoc: DocumentInfo = {
        id: `doc-${Date.now()}`,
        name: file.name.substring(0, file.name.lastIndexOf('.')) || file.name,
        type: activeSubTab === 'GİRİŞ' ? 'Fatura' : 'İrsaliye',
        fileName: file.name,
        fileSize: `${(file.size / 1024).toFixed(1)} KB`,
        uploadDate: new Date().toISOString().split('T')[0],
        uploadedBy: currentUser.name,
      };
      addDocument(mockDoc);
      setAttachedFile({ name: file.name, size: mockDoc.fileSize, type: file.type });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || qty <= 0) return;

    if (activeSubTab === 'GİRİŞ') {
      const totPrice = Number(unitPrice) * qty;
      const totInvoicePrice = totPrice * (1 + Number(taxRate) / 100);

      addStockMovement({
        productId: selectedProductId,
        type: 'GİRİŞ',
        quantity: qty,
        waybillNumber: waybillNum || undefined,
        invoiceNumber: invoiceNum || undefined,
        supplierId: supplierId || undefined,
        deliveredBy: deliveredBy || undefined,
        receivedBy: receivedBy || undefined,
        unitPrice: Number(unitPrice) || undefined,
        totalPrice: Number(totInvoicePrice.toFixed(2)) || undefined,
        taxRate: Number(taxRate) || undefined,
      });

      setSuccessMsg(`Stok Girişi Başarıyla Tamamlandı! ${qty} adet ürün depoya katıldı.`);
    } else {
      // ÇILIŞ
      // Check stock sufficiency first
      if (selectedProduct && selectedProduct.currentQuantity < qty) {
        alert("HATA: Depoda yeterli miktarda ürün bulunmuyor! Çıkış yapmak istediğiniz miktar mevcut stoktan fazladır.");
        return;
      }

      addStockMovement({
        productId: selectedProductId,
        type: 'ÇIKIŞ',
        quantity: qty,
        receiverBy: exitReceiver || undefined,
        approvedBy: exitApprover || undefined,
        purpose: exitPurpose || undefined,
        machineId: exitMachineId || undefined,
        projectName: exitProject || undefined,
      });

      setSuccessMsg(`Stok Çıkışı Başarıyla Tamamlandı! ${qty} adet ürün yedek parça olarak tahsis edildi.`);
    }

    // Reset forms
    setSelectedProductId('');
    setQty(1);
    setWaybillNum('');
    setInvoiceNum('');
    setSupplierId('');
    setDeliveredBy('');
    setUnitPrice(0);
    setExitReceiver('');
    setExitPurpose('');
    setExitMachineId('');
    setExitProject('');
    setAttachedFile(null);

    // Timeout notification feedback
    setTimeout(() => {
      setSuccessMsg('');
    }, 4000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="stock-transactions-board">
      {/* Left 2-cols: Interactive Input Ledger form */}
      <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-6">
        {/* Subtabs Segment Selector */}
        <div className="flex bg-slate-100 dark:bg-slate-900/60 p-1 rounded-xl">
          <button
            onClick={() => { setActiveSubTab('GİRİŞ'); setAttachedFile(null); }}
            className={`flex-1 py-3 text-xs font-black rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeSubTab === 'GİRİŞ'
                ? 'bg-white dark:bg-slate-800 text-teal-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <ArrowUpRight size={15} />
            <span>DEPO GİRİŞİ (MALZEME KABUL)</span>
          </button>
          <button
            onClick={() => { setActiveSubTab('ÇIKIŞ'); setAttachedFile(null); }}
            className={`flex-1 py-3 text-xs font-black rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeSubTab === 'ÇIKIŞ'
                ? 'bg-white dark:bg-slate-800 text-amber-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <ArrowDownLeft size={15} />
            <span>DEPO ÇIKIŞI (FİİLİ KULLANIM)</span>
          </button>
        </div>

        {/* Status indicator alerts */}
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900 rounded-xl text-emerald-850 dark:text-emerald-350 text-xs font-semibold flex items-center gap-2"
          >
            <CheckCircle className="text-emerald-600 shrink-0" size={16} />
            <span>{successMsg}</span>
          </motion.div>
        )}

        {/* Operational Form */}
        <form onSubmit={handleSubmit} className="space-y-5 text-xs text-slate-600 dark:text-slate-300">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* PRODUCT SELECTOR */}
            <div className="col-span-1">
              <label className="block text-slate-450 font-extrabold mb-1.5">Malzeme Adı / Ürün Seçin*</label>
              <select
                required
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-700 rounded-xl font-semibold text-slate-800 dark:text-slate-200"
              >
                <option value="">-- Ürün Kartı Seçiniz --</option>
                {activeProducts.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} [{p.code}] - (Mevcut: {p.currentQuantity} {p.unit})
                  </option>
                ))}
              </select>
            </div>

            {/* QUANTITY */}
            <div>
              <label className="block text-slate-450 font-extrabold mb-1.5">İşlem Miktarı ({selectedProduct?.unit || 'Adet'})*</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  required
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-700 rounded-xl font-mono text-slate-800 dark:text-slate-200 text-sm font-bold"
                />
                {selectedProduct && (
                  <span className="text-xs text-slate-400 font-semibold bg-slate-50 dark:bg-slate-900 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 whitespace-nowrap">
                    Birim: {selectedProduct.unit}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* DYNAMIC METADATA INPUTS BY ACTION */}
          {activeSubTab === 'GİRİŞ' ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4 pt-3 border-t border-slate-50 dark:border-slate-700"
              id="entry-specific-fields"
            >
              <h4 className="font-extrabold text-teal-600 uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1">
                <Truck size={14} />
                <span>Teslimat &amp; Fatura Bilgileri</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-450 mb-1">İrsaliye Numarası</label>
                  <input
                    type="text"
                    value={waybillNum}
                    onChange={(e) => setWaybillNum(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-850 dark:text-slate-200"
                    placeholder="Örn: IRS-2026-1029"
                  />
                </div>

                <div>
                  <label className="block text-slate-450 mb-1">Fatura Numarası</label>
                  <input
                    type="text"
                    value={invoiceNum}
                    onChange={(e) => setInvoiceNum(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-850 dark:text-slate-200"
                    placeholder="Örn: FAT-2026-99120"
                  />
                </div>

                <div>
                  <label className="block text-slate-450 mb-1">Tedarikçi Şirket</label>
                  <select
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-850 dark:text-slate-200 font-semibold"
                  >
                    <option value="">-- Şirket Seçiniz --</option>
                    {activeSuppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-450 mb-1">Birim Alış Fiyatı (TL)*</label>
                  <div className="relative">
                    <input
                      type="number"
                      step={0.01}
                      value={unitPrice}
                      onChange={(e) => setUnitPrice(Number(e.target.value))}
                      className="w-full p-2 pl-6 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-850 dark:text-slate-200 font-mono"
                    />
                    <DollarSign className="absolute left-1.5 top-2 text-slate-400" size={13} />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-450 mb-1">KDV Oranı (%)</label>
                  <select
                    value={taxRate}
                    onChange={(e) => setTaxRate(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg font-mono text-slate-850 dark:text-slate-200"
                  >
                    <option value={20}>20% (Standart KDV)</option>
                    <option value={10}>10% (İndirimli KDV)</option>
                    <option value={8}>8% (Gıda/Tıbbi)</option>
                    <option value={0}>0% (KDV Muaf)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-450 mb-1">Teslim Kim Karşıladı? (Kabul)</label>
                  <input
                    type="text"
                    value={receivedBy}
                    onChange={(e) => setReceivedBy(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-850 dark:text-slate-200"
                  />
                </div>

                <div className="col-span-full">
                  <label className="block text-slate-450 mb-1">Teslim Eden Nakliyeci / Kurye</label>
                  <input
                    type="text"
                    value={deliveredBy}
                    onChange={(e) => setDeliveredBy(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-850"
                    placeholder="Örn: Hasan Usta (Aras Kargo) veya Ahmet Bey (Şoför)"
                  />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4 pt-3 border-t border-slate-50 dark:border-slate-700"
              id="exit-specific-fields"
            >
              <h4 className="font-extrabold text-amber-500 uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1">
                <User size={14} />
                <span>Malzeme Kullanım / Tahsis Çıkışı</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-450 mb-1">Teslim Alan Kişi*</label>
                  <input
                    type="text"
                    required
                    value={exitReceiver}
                    onChange={(e) => setExitReceiver(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-850"
                    placeholder="Örn: Mehmet Operatör, Veli Şef"
                  />
                </div>

                <div>
                  <label className="block text-slate-450 mb-1">Çıkışı Onaylayan Sorumlu*</label>
                  <input
                    type="text"
                    required
                    value={exitApprover}
                    onChange={(e) => setExitApprover(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-850"
                  />
                </div>

                <div>
                  <label className="block text-slate-450 mb-1">Kullanılacağı Makina / Araç</label>
                  <select
                    value={exitMachineId}
                    onChange={(e) => setExitMachineId(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-850 font-semibold"
                  >
                    <option value="">-- Makina Seçiniz --</option>
                    {activeMachines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-450 mb-1">Kullanılacağı Şantiye / Proje</label>
                  <input
                    type="text"
                    value={exitProject}
                    onChange={(e) => setExitProject(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-850"
                    placeholder="Örn: Tünel Altyapı, Merkez Kanalizasyon"
                  />
                </div>

                <div className="col-span-1 sm:col-span-2">
                  <label className="block text-slate-450 mb-1">Kullanım Amacı Detayı*</label>
                  <input
                    type="text"
                    required
                    value={exitPurpose}
                    onChange={(e) => setExitPurpose(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-850"
                    placeholder="Örn: JCB 3CX 1000 saat periyodik filtre yenilemesi"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* FILE UPLOAD UTILITY MOCK - SECTION 5 & 9 */}
          <div className="pt-3 border-t border-slate-50 dark:border-slate-700">
            <h5 className="font-extrabold text-[11px] mb-2 uppercase tracking-wide text-slate-500">Evrak / Fotoğraf / Fatura &amp; İrsaliye Belgesi</h5>
            
            <div
              onDragOver={handleDocumentDrag}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDocumentDrop}
              className={`border-2 border-dashed rounded-xl p-5 text-center transition-all ${
                isDragOver 
                  ? 'border-teal-500 bg-teal-50/20' 
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-350'
              }`}
            >
              <input
                type="file"
                id="stock-doc-uploader"
                className="hidden"
                onChange={handleFileSelect}
                accept="image/*,application/pdf"
              />

              {attachedFile ? (
                <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-900 p-2 text-xs rounded-lg max-w-sm mx-auto border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1.5 truncate">
                    <FileCheck className="text-emerald-500 shrink-0" size={16} />
                    <span className="font-semibold text-slate-700 dark:text-slate-250 truncate text-[11px]">{attachedFile.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-semibold px-2 shrink-0">{attachedFile.size}</span>
                  <button
                    type="button"
                    onClick={() => setAttachedFile(null)}
                    className="text-red-500 hover:bg-red-50 p-1 rounded font-bold shrink-0"
                  >
                    Kaldır
                  </button>
                </div>
              ) : (
                <label htmlFor="stock-doc-uploader" className="cursor-pointer block text-slate-500 font-medium">
                  <Upload className="mx-auto text-slate-400 mb-2" size={24} />
                  <p className="text-[11px]">Kabule ait fatura PDF'ini, sevk irsaliyesini veya garanti belgesi fotoğrafını sürükleyin veya <strong className="text-teal-600 underline">Göz Atın</strong></p>
                  <p className="text-[9px] text-slate-400 mt-1">Desteklenenler: PDF, PNG, JPG (Maks: 5,4 MB)</p>
                </label>
              )}
            </div>
          </div>

          {/* Form triggering */}
          <div className="flex justify-end pt-3">
            <button
              type="submit"
              disabled={!selectedProductId}
              className={`px-5 py-3 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all text-white ${
                !selectedProductId 
                  ? 'bg-slate-300 dark:bg-slate-700 cursor-not-allowed text-slate-500' 
                  : activeSubTab === 'GİRİŞ' 
                  ? 'bg-teal-600 hover:bg-teal-700' 
                  : 'bg-amber-600 hover:bg-amber-700'
              }`}
            >
              <span>{activeSubTab === 'GİRİŞ' ? 'STOK KABUL ET VE ENVENTERE YAZ' : 'YEDEK PARÇA ÇIKIŞI YAP VE ONAYLA'}</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </form>
      </div>

      {/* Right Column: Calculations & Pricing projection card */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-4">
          <h4 className="font-extrabold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-wider">İşlem Gider Özeti (KDV Dahil)</h4>

          {selectedProduct ? (
            <div className="space-y-4" id="accounting-projection">
              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl space-y-1.5 text-xs text-slate-650 dark:text-slate-350">
                <p className="flex justify-between"><span>Seçilen Malzeme:</span> <strong className="text-slate-800 dark:text-slate-200">{selectedProduct.name}</strong></p>
                <p className="flex justify-between"><span>Birim:</span> <strong>{selectedProduct.unit}</strong></p>
                <p className="flex justify-between"><span>Lokasyon:</span> <strong className="max-w-[130px] truncate">{selectedProduct.location.warehouse}</strong></p>
              </div>

              {activeSubTab === 'GİRİŞ' ? (
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-dashed border-slate-100 dark:border-slate-755 text-slate-500">
                    <span>Miktar x Birim Fiyat:</span>
                    <span className="font-mono">{qty} x ₺{unitPrice.toLocaleString('tr-TR')}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-dashed border-slate-100 dark:border-slate-755 text-slate-500">
                    <span>Toplam Matrah (KDV Hariç):</span>
                    <span className="font-mono">₺{(qty * unitPrice).toLocaleString('tr-TR')}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-dashed border-slate-100 dark:border-slate-750 text-slate-500">
                    <span>KDV Tutarı (%{taxRate}):</span>
                    <span className="font-mono text-red-500">₺{(qty * unitPrice * (taxRate / 100)).toLocaleString('tr-TR')}</span>
                  </div>

                  <div className="pt-2 flex justify-between items-baseline">
                    <span className="font-bold text-slate-800 dark:text-slate-200 uppercase">GENEL TOPLAM:</span>
                    <span className="text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono">
                      ₺{(qty * unitPrice * (1 + taxRate / 100)).toLocaleString('tr-TR')}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5 text-xs">
                  <div className="p-3 bg-amber-50/40 dark:bg-amber-950/20 border border-amber-100/60 dark:border-amber-900/40 rounded-xl space-y-1">
                    <p className="text-amber-800 dark:text-amber-300 font-semibold flex items-center gap-1.5">
                      <Sparkles size={13} />
                      <span>Stok Karşılaştırma Analizi</span>
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Mevcut Stok: <strong className="font-mono text-slate-700 dark:text-slate-200">{selectedProduct.currentQuantity} {selectedProduct.unit}</strong></p>
                    <p className="text-slate-500 dark:text-slate-400">Çıkış Sonrası Stok: <strong className="font-mono text-teal-600">{selectedProduct.currentQuantity - qty} {selectedProduct.unit}</strong></p>
                    {selectedProduct.currentQuantity - qty <= selectedProduct.criticalStock && (
                      <p className="text-[10px] text-red-600 font-bold mt-1.5 animate-pulse">
                        ⚠️ UYARI: Bu işlem sonrasında malzeme stok adeti kritik eşiğin ({selectedProduct.criticalStock}) altına düşecektir!
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-450 italic text-center py-6">
              Matrah, toplam vergi oranları ve KDV dökümlerini yakından görmek için listeden bir malzeme seçimi yapın.
            </p>
          )}
        </div>

        {/* Recent Transactions List Feed */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
          <h4 className="font-extrabold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-4">Günün Depo Sevkiyat Akışı</h4>

          <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
            {movements.slice(0, 5).map((m) => {
              const matchedP = products.find(prod => prod.id === m.productId);
              const isEntry = m.type === 'GİRİŞ';
              return (
                <div key={m.id} className="p-2.5 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-105 dark:border-slate-800 flex items-center justify-between text-xs gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${isEntry ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                      <strong className="text-slate-750 dark:text-slate-250 truncate block" title={matchedP?.name}>{matchedP?.name || 'Ürün'}</strong>
                    </div>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">{m.date} {m.time} • Kod: {matchedP?.code}</p>
                  </div>
                  <span className={`font-mono font-black shrink-0 ${isEntry ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-600'}`}>
                    {isEntry ? '+' : '-'}{m.quantity}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
