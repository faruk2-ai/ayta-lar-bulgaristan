/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Supplier, StockMovement, Product } from '../types';
import { 
  Plus, 
  Search, 
  Building, 
  Phone, 
  Mail, 
  MapPin, 
  User, 
  TrendingUp, 
  X, 
  Info, 
  Edit, 
  Trash2, 
  ChevronRight,
  Receipt
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Suppliers() {
  const { 
    suppliers, 
    movements, 
    products, 
    addSupplier, 
    editSupplier, 
    deleteSupplier, 
    currentRole, 
    t 
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formTax, setFormTax] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formContact, setFormContact] = useState('');

  const activeSuppliers = suppliers.filter(s => !s.isDeleted);
  const filteredSuppliers = activeSuppliers.filter(s => {
    const q = searchTerm.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.taxNumber.toLowerCase().includes(q) ||
      s.contactPerson.toLowerCase().includes(q)
    );
  });

  const canModify = currentRole === 'Yönetici' || currentRole === 'Satın Alma' || currentRole === 'Muhasebe';

  const handleCreateSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName) return;

    addSupplier({
      name: formName,
      taxNumber: formTax,
      phone: formPhone,
      email: formEmail,
      address: formAddress,
      contactPerson: formContact,
    });

    setIsAddModalOpen(false);
  };

  const handleUpdateSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSupplier) return;

    editSupplier(editingSupplier.id, {
      name: formName,
      taxNumber: formTax,
      phone: formPhone,
      email: formEmail,
      address: formAddress,
      contactPerson: formContact,
    });

    setIsEditModalOpen(false);
    setEditingSupplier(null);
  };

  const openAddModal = () => {
    setFormName('');
    setFormTax(Math.floor(1000000000 + Math.random() * 9000000000).toString());
    setFormPhone('');
    setFormEmail('');
    setFormAddress('');
    setFormContact('');
    setIsAddModalOpen(true);
  };

  const openEditModal = (s: Supplier) => {
    setEditingSupplier(s);
    setFormName(s.name);
    setFormTax(s.taxNumber);
    setFormPhone(s.phone);
    setFormEmail(s.email);
    setFormAddress(s.address);
    setFormContact(s.contactPerson);
    setIsEditModalOpen(true);
  };

  return (
    <div className="space-y-6" id="suppliers-workspace">
      {/* Search and Action Bar */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-3 text-slate-400" size={17} />
          <input
            type="text"
            placeholder="Tedarikçi firma adı, vergi no veya yetkili kişi ile ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>

        {canModify && (
          <button
            onClick={openAddModal}
            className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 w-full md:w-auto justify-center shadow-sm"
          >
            <Plus size={15} />
            <span>Yeni Tedarikçi Ekle</span>
          </button>
        )}
      </div>

      {/* Main split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="suppliers-cols-grid">
        {/* Left cols: Suppliers List with metadata */}
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredSuppliers.map((s) => {
              // Calculate spending indicators
              const supplierEntries = movements.filter(m => m.type === 'GİRİŞ' && m.supplierId === s.id);
              const totalItemsBought = supplierEntries.reduce((sum, item) => sum + item.quantity, 0);
              const totalHarcama = supplierEntries.reduce((sum, item) => sum + (item.totalPrice || 0), 0);

              return (
                <div
                  key={s.id}
                  onClick={() => setSelectedSupplier(s)}
                  className={`bg-white dark:bg-slate-800 p-5 rounded-2xl border cursor-pointer hover:shadow-md transition-all flex flex-col justify-between ${
                    selectedSupplier?.id === s.id 
                      ? 'border-teal-500 ring-2 ring-teal-500/20' 
                      : 'border-slate-100 dark:border-slate-700/80 hover:border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex items-center gap-2">
                        <div className="p-2.5 bg-slate-50 dark:bg-slate-900 text-slate-500 rounded-xl">
                          <Building size={18} />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm leading-snug tracking-tight truncate max-w-[170px]" title={s.name}>
                            {s.name}
                          </h4>
                          <p className="text-[10px] text-slate-400 mt-0.5">Vergi No: {s.taxNumber}</p>
                        </div>
                      </div>

                      <div className="flex gap-1 shrink-0">
                        {canModify && (
                          <button
                            onClick={(e) => { e.stopPropagation(); openEditModal(s); }}
                            className="p-1 text-slate-400 hover:text-cyan-500 rounded"
                          >
                            <Edit size={13} />
                          </button>
                        )}
                        {canModify && (
                          <button
                            onClick={(e) => { e.stopPropagation(); deleteSupplier(s.id); }}
                            className="p-1 text-slate-400 hover:text-red-500 rounded"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 text-[11px] text-slate-500 space-y-1.5 border-b border-dashed border-slate-50 dark:border-slate-750 pb-3">
                      <p className="flex items-center gap-1.5"><Phone size={11} /> {s.phone || 'N/A'}</p>
                      <p className="flex items-center gap-1.5"><Mail size={11} className="truncate" /> {s.email || 'N/A'}</p>
                      <p className="flex items-center gap-1.5"><User size={11} /> Yetkili: {s.contactPerson}</p>
                    </div>
                  </div>

                  <div className="mt-3 pt-1 flex items-center justify-between text-xs text-slate-500">
                    <div>
                      <p className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">Alınan Ürün</p>
                      <span className="font-bold font-mono text-slate-750 dark:text-slate-350">{totalItemsBought} Adet</span>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">Toplam Harcama</p>
                      <span className="font-black text-emerald-600 dark:text-emerald-400 font-mono text-xs">
                        ₺{totalHarcama.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right col: Specific Supplier Purchase History (What we bought, how much we spent - Section 8) */}
        <div className="lg:col-span-1">
          {selectedSupplier ? (
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-5 sticky top-6">
              <div>
                <span className="text-[9px] bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 font-extrabold px-1.5 py-0.5 rounded">
                  FİRMA SATIN ALMA TARİHÇESİ
                </span>
                <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm mt-2 leading-relaxed">
                  {selectedSupplier.name}
                </h3>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">Yetkili Sorumlu: {selectedSupplier.contactPerson}</p>
              </div>

              {/* Aggregation statistics block */}
              <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">Net Harcanan Tutar</span>
                  <p className="text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono">
                    ₺{movements.filter(m => m.type === 'GİRİŞ' && m.supplierId === selectedSupplier.id).reduce((sum, item) => sum + (item.totalPrice || 0), 0).toLocaleString('tr-TR', { maximumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 rounded-xl">
                  <TrendingUp size={22} />
                </div>
              </div>

              {/* CORE REQ: "Bu firmadan bugüne kadar ne aldık? Kaç para harcadık?" */}
              <div className="space-y-3">
                <h4 className="font-bold text-xs text-slate-700 dark:text-slate-350 uppercase tracking-wider flex items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <Receipt size={14} className="text-teal-600" />
                  <span>Bu Tedarikçiden Alınan Tüm Malzemeler</span>
                </h4>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {movements.filter(m => m.type === 'GİRİŞ' && m.supplierId === selectedSupplier.id).length > 0 ? (
                    movements
                      .filter(m => m.type === 'GİRİŞ' && m.supplierId === selectedSupplier.id)
                      .map((movement) => {
                        const productObj = products.find(p => p.id === movement.productId);
                        return (
                          <div key={movement.id} className="p-2.5 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-750/50 text-xs flex items-center justify-between gap-3">
                            <div>
                              <p className="font-bold text-slate-800 dark:text-slate-200">{productObj?.name || 'Ürün Kartı'}</p>
                              <p className="text-[10px] text-slate-400 font-mono mt-0.5">Tarih: {movement.date} • {movement.quantity} {productObj?.unit || 'Adet'}</p>
                            </div>
                            <div className="text-right">
                              <span className="font-black text-slate-800 dark:text-slate-200 font-mono">
                                ₺{movement.totalPrice?.toLocaleString('tr-TR')}
                              </span>
                              <p className="text-[9px] text-slate-400 font-semibold truncate max-w-[85px]" title={movement.waybillNumber}>İrs: {movement.waybillNumber || 'Kayıtsız'}</p>
                            </div>
                          </div>
                        );
                      })
                  ) : (
                    <p className="text-xs text-slate-405 italic py-4">Bu tedarikçiden henüz faturalandırılmış bir mal alımı yapılmamış.</p>
                  )}
                </div>
              </div>

              {/* Address context */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 text-xs rounded-xl border border-slate-100 dark:border-slate-805 space-y-1.5">
                <p className="font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1">
                  <MapPin size={12} />
                  <span>Şirket Adresi</span>
                </p>
                <p className="leading-relaxed font-sans">{selectedSupplier.address || 'N/A'}</p>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-900/40 p-10 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-slate-400 h-96 flex flex-col items-center justify-center gap-2">
              <Building size={32} className="text-slate-300 dark:text-slate-700 animate-pulse" />
              <p className="text-xs">Tedarikçi firma geçmişini ("Gelen faturaya göre ne kadar ödedik? Ne aldık?") sorgulamak için sol taraftan bir firma seçin.</p>
            </div>
          )}
        </div>
      </div>

      {/* ADD SUPPLIER MODAL */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full border border-slate-100 dark:border-slate-700 shadow-2xl p-6 relative"
            >
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="absolute right-4 top-4 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-slate-400"
              >
                <X size={18} />
              </button>

              <h3 className="text-md font-extrabold text-slate-800 dark:text-slate-100 mb-4 pb-2 border-b border-slate-100 dark:border-slate-700">
                Yeni Tedarikçi Firma Girişi
              </h3>

              <form onSubmit={handleCreateSupplier} className="space-y-4 text-xs">
                <div className="space-y-3">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Firma Ticari Adı*</label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="Örn: Mega Yedek Parça Ltd."
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Firma Vergi Numarası / Daresi</label>
                    <input
                      type="text"
                      value={formTax}
                      onChange={(e) => setFormTax(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-450 font-bold mb-1">Telefon No</label>
                      <input
                        type="tel"
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                        placeholder="+90 212..."
                        className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-450 font-bold mb-1">E-posta</label>
                      <input
                        type="email"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        placeholder="satis@firma.com"
                        className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Yetkili / Sorumlu Kişi*</label>
                    <input
                      type="text"
                      required
                      value={formContact}
                      onChange={(e) => setFormContact(e.target.value)}
                      placeholder="Örn: Süleyman Bey"
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Şirket Merkez Adresi</label>
                    <textarea
                      value={formAddress}
                      onChange={(e) => setFormAddress(e.target.value)}
                      rows={2.5}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-755 dark:text-slate-200 rounded-lg font-bold"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold"
                  >
                    Tedarikçiyi Kaydet
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* EDIT SUPPLIER MODAL */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full border border-slate-100 dark:border-slate-700 shadow-2xl p-6 relative"
            >
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="absolute right-4 top-4 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-slate-400"
              >
                <X size={18} />
              </button>

              <h3 className="text-md font-extrabold text-slate-800 dark:text-slate-100 mb-4 pb-2 border-b border-slate-100 dark:border-slate-700">
                Tedarikçi Firma Kayıtlarını Güncelle
              </h3>

              <form onSubmit={handleUpdateSupplier} className="space-y-4 text-xs">
                <div className="space-y-3">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Firma Ticari Adı*</label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Firma Vergi Numarası</label>
                    <input
                      type="text"
                      value={formTax}
                      onChange={(e) => setFormTax(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-450 font-bold mb-1">Telefon</label>
                      <input
                        type="tel"
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                        className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-450 font-bold mb-1">E-posta</label>
                      <input
                        type="email"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Yetkili / Sorumlu Kişi*</label>
                    <input
                      type="text"
                      required
                      value={formContact}
                      onChange={(e) => setFormContact(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Adres Bilgisi</label>
                    <textarea
                      value={formAddress}
                      onChange={(e) => setFormAddress(e.target.value)}
                      rows={2.5}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-755 dark:text-slate-200 rounded-lg"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold"
                  >
                    Kayıtları Güncelle
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
