/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Machine, MaintenanceLog, Product } from '../types';
import { 
  Plus, 
  Search, 
  Settings, 
  Clock, 
  Calendar, 
  MapPin, 
  LayoutGrid, 
  Wrench, 
  Sliders, 
  X, 
  User, 
  Tag, 
  Camera, 
  ArrowRightLeft,
  DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Machines() {
  const { 
    machines, 
    products, 
    maintenanceLogs, 
    addMachine, 
    editMachine, 
    deleteMachine, 
    addMaintenanceLog,
    currentRole, 
    t 
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);
  
  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isMaintModalOpen, setIsMaintModalOpen] = useState(false);
  const [editingMachine, setEditingMachine] = useState<Machine | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formBrand, setFormBrand] = useState('');
  const [formModel, setFormModel] = useState('');
  const [formSerial, setFormSerial] = useState('');
  const [formProdYear, setFormProdYear] = useState(new Date().getFullYear());
  const [formPurchaseDate, setFormPurchaseDate] = useState(new Date().toISOString().split('T')[0]);
  const [formHours, setFormHours] = useState(0);
  const [formLocation, setFormLocation] = useState('');
  const [formPhoto, setFormPhoto] = useState('');

  // Maintenance form states
  const [maintType, setMaintType] = useState<'Yağ Değişimi' | 'Filtre Değişimi' | 'Lastik Değişimi' | 'Periyodik Bakım' | 'Arıza Tamiri' | 'Diğer'>('Yağ Değişimi');
  const [maintPerformedBy, setMaintPerformedBy] = useState('');
  const [maintCost, setMaintCost] = useState(0);
  const [maintDesc, setMaintDesc] = useState('');
  const [maintHours, setMaintHours] = useState(0);
  const [maintNextHours, setMaintNextHours] = useState(0);
  const [maintNextDate, setMaintNextDate] = useState('');

  const activeMachines = machines.filter(m => !m.isDeleted);
  const filteredMachines = activeMachines.filter(m => {
    const q = searchTerm.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.code.toLowerCase().includes(q) ||
      m.brand.toLowerCase().includes(q) ||
      m.model.toLowerCase().includes(q) ||
      m.serialNumber.toLowerCase().includes(q)
    );
  });

  const canModify = currentRole === 'Yönetici' || currentRole === 'Şantiye Şefi' || currentRole === 'Depo Sorumlusu';

  const handleCreateMachine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formCode) return;

    addMachine({
      name: formName,
      code: formCode,
      brand: formBrand,
      model: formModel,
      serialNumber: formSerial,
      productionYear: Number(formProdYear),
      purchaseDate: formPurchaseDate,
      workingHours: Number(formHours),
      location: formLocation || 'Depo A (Merkez Şantiye)',
      photoUrl: formPhoto || 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&q=80&w=450',
    });

    setIsAddModalOpen(false);
  };

  const handleUpdateMachine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMachine) return;

    editMachine(editingMachine.id, {
      name: formName,
      code: formCode,
      brand: formBrand,
      model: formModel,
      serialNumber: formSerial,
      productionYear: Number(formProdYear),
      purchaseDate: formPurchaseDate,
      workingHours: Number(formHours),
      location: formLocation,
      photoUrl: formPhoto,
    });

    setIsEditModalOpen(false);
    setEditingMachine(null);
  };

  const handleSaveMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMachine) return;

    addMaintenanceLog({
      machineId: selectedMachine.id,
      type: maintType,
      date: new Date().toISOString().split('T')[0],
      workingHourAtMaintenance: Number(maintHours || selectedMachine.workingHours),
      performedBy: maintPerformedBy || 'Şantiye Bakım Ustası',
      cost: Number(maintCost),
      description: maintDesc,
      nextMaintenanceHours: maintNextHours ? Number(maintNextHours) : undefined,
      nextMaintenanceDate: maintNextDate || undefined,
      status: 'Tamamlandı'
    });

    // Update machine working hours automatically to reflect maintenance state!
    editMachine(selectedMachine.id, {
      workingHours: Math.max(selectedMachine.workingHours, Number(maintHours))
    });

    setIsMaintModalOpen(false);
    // Reset form
    setMaintPerformedBy('');
    setMaintCost(0);
    setMaintDesc('');
    setMaintHours(0);
    setMaintNextHours(0);
    setMaintNextDate('');
  };

  const openAddModal = () => {
    setFormName('');
    setFormCode(`M-${Math.floor(100+Math.random()*900)}`);
    setFormBrand('');
    setFormModel('');
    setFormSerial(`SN-${Math.floor(100000+Math.random()*900000)}`);
    setFormProdYear(2022);
    setFormHours(1200);
    setFormLocation('Depo A (Merkez Şantiye)');
    setFormPhoto('');
    setIsAddModalOpen(true);
  };

  const openEditModal = (m: Machine) => {
    setEditingMachine(m);
    setFormName(m.name);
    setFormCode(m.code);
    setFormBrand(m.brand);
    setFormModel(m.model);
    setFormSerial(m.serialNumber);
    setFormProdYear(m.productionYear);
    setFormPurchaseDate(m.purchaseDate);
    setFormHours(m.workingHours);
    setFormLocation(m.location);
    setFormPhoto(m.photoUrl);
    setIsEditModalOpen(true);
  };

  return (
    <div className="space-y-6" id="machines-workspace">
      {/* Top filter menu */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-3 text-slate-400" size={17} />
          <input
            type="text"
            placeholder="Makina ismi, marka, model, seri no veya kod ile ara..."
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
            <span>Yeni Makina Kaydı</span>
          </button>
        )}
      </div>

      {/* Main Grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="machines-structure-grid">
        {/* Left 2-cols: Cards List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredMachines.map((m) => {
              // Extract sum of costing
              const machineMaintLogs = maintenanceLogs.filter(logs => logs.machineId === m.id);
              const totalMaintCost = machineMaintLogs.reduce((sum, log) => sum + log.cost, 0);

              return (
                <div
                  key={m.id}
                  onClick={() => setSelectedMachine(m)}
                  className={`bg-white dark:bg-slate-800 rounded-2xl border cursor-pointer hover:shadow-md transition-all overflow-hidden flex flex-col justify-between ${
                    selectedMachine?.id === m.id 
                      ? 'border-teal-500 ring-2 ring-teal-500/20' 
                      : 'border-slate-100 dark:border-slate-700/80 hover:border-slate-200'
                  }`}
                >
                  <div>
                    {/* Simulated visual image */}
                    <div className="h-36 bg-slate-100 dark:bg-slate-900 relative">
                      <img 
                        src={m.photoUrl} 
                        alt={m.name} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 left-2 bg-black/60 px-2 py-0.5 rounded text-[10px] font-mono text-white tracking-wider">
                        {m.code}
                      </div>
                    </div>

                    <div className="p-4">
                      <h4 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm tracking-tight leading-snug truncate">
                        {m.name}
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">{m.brand} • {m.model}</p>

                      <div className="grid grid-cols-2 gap-3 mt-4 text-[11px] text-slate-500">
                        <div className="flex items-center gap-1">
                          <Clock size={13} className="text-slate-400" />
                          <span className="font-semibold text-slate-700 dark:text-slate-350">{m.workingHours} M/Ç</span>
                        </div>
                        <div className="flex items-center gap-1 justify-end">
                          <MapPin size={13} className="text-slate-400" />
                          <span className="truncate max-w-[90px]" title={m.location}>{m.location}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 py-3 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                    <span>Bakım Masrafı: <strong>₺{totalMaintCost.toLocaleString('tr-TR')}</strong></span>
                    <span className="text-teal-600 hover:underline">Kayıtları Gör &rarr;</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right col: Selected machine blueprints, relations ("Makinanin kullandigi parcalar") and details */}
        <div className="lg:col-span-1">
          {selectedMachine ? (
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm space-y-5 sticky top-6">
              {/* Header block with actions */}
              <div>
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-md truncate pr-4">
                    {selectedMachine.name}
                  </h3>
                  <div className="flex gap-1 shrink-0">
                    {canModify && (
                      <button
                        onClick={() => openEditModal(selectedMachine)}
                        className="p-1 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-400 hover:text-teal-600 rounded"
                        title="Düzenle"
                      >
                        <Settings size={14} />
                      </button>
                    )}
                    {canModify && (
                      <button
                        onClick={() => deleteMachine(selectedMachine.id)}
                        className="p-1 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-400 hover:text-red-500 rounded"
                        title="Sil"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="font-mono text-xs text-slate-400 mt-1">{selectedMachine.code} • SN: {selectedMachine.serialNumber}</p>
              </div>

              {/* Technical indicators */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl space-y-2 text-xs text-slate-600 dark:text-slate-350">
                <p className="flex justify-between"><span>Marka / Model:</span> <strong className="text-slate-800 dark:text-slate-200">{selectedMachine.brand} {selectedMachine.model}</strong></p>
                <p className="flex justify-between"><span>Üretim Yılı:</span> <strong className="text-slate-800 dark:text-slate-200">{selectedMachine.productionYear}</strong></p>
                <p className="flex justify-between"><span>{t.purchaseDate}:</span> <strong className="text-slate-850 dark:text-slate-200 font-mono">{selectedMachine.purchaseDate}</strong></p>
                <p className="flex justify-between"><span>Çalışma Saati:</span> <strong className="text-teal-600 dark:text-teal-400 font-mono">{selectedMachine.workingHours} M/Ç</strong></p>
                <p className="flex justify-between"><span>Lokasyon:</span> <strong className="text-slate-800 dark:text-slate-200 truncate max-w-[140px]">{selectedMachine.location}</strong></p>
              </div>

              {/* CORE RELATION: "Bu makina hangi parçaları kullanıyor? (Uyumlu Yedek Parçalar)" Section 4 */}
              <div className="space-y-3">
                <h4 className="font-bold text-xs text-slate-700 dark:text-slate-350 uppercase tracking-wider flex items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <Sliders size={14} className="text-teal-600" />
                  <span>Kullandığı Yedek Parçalar</span>
                </h4>
                
                {/* Dynamically queries products where compatibleMachineIds matches this ID */}
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {products.filter(p => !p.isDeleted && p.compatibleMachineIds.includes(selectedMachine.id)).length > 0 ? (
                    products
                      .filter(p => !p.isDeleted && p.compatibleMachineIds.includes(selectedMachine.id))
                      .map(p => (
                        <div key={p.id} className="p-2.5 bg-slate-50 dark:bg-slate-900 rounded-lg flex items-center justify-between text-xs border border-transparent hover:border-slate-100 dark:hover:border-slate-800 transition-all">
                          <div>
                            <p className="font-bold text-slate-800 dark:text-slate-200">{p.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">{p.code} • {p.brand}</p>
                          </div>
                          <span className="text-[11px] font-bold text-slate-500 font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                            {p.currentQuantity} {p.unit}
                          </span>
                        </div>
                      ))
                  ) : (
                    <p className="text-xs text-slate-400 italic">Bu makinayla ilişkilendirilmiş bir parça kartı tanımlanmamış.</p>
                  )}
                </div>
              </div>

              {/* Fleets maintenance log records and upcoming changes */}
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-xs text-slate-705 dark:text-slate-350 uppercase tracking-wider flex items-center gap-1.5">
                    <Wrench size={14} className="text-amber-500" />
                    <span>Bakım ve Servis Geçmişi</span>
                  </h4>
                  {canModify && (
                    <button
                      onClick={() => setIsMaintModalOpen(true)}
                      className="text-[10px] font-bold text-teal-600 hover:underline"
                    >
                      Bakım Ekle
                    </button>
                  )}
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1 font-sans">
                  {maintenanceLogs.filter(logs => logs.machineId === selectedMachine.id).length > 0 ? (
                    maintenanceLogs
                      .filter(logs => logs.machineId === selectedMachine.id)
                      .map((log) => (
                        <div key={log.id} className="p-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-xl text-xs">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-slate-700 dark:text-slate-200">{log.type}</span>
                            <span className="font-mono text-[10px] text-slate-400">{log.date}</span>
                          </div>
                          <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-1 italic">"{log.description}"</p>
                          <div className="mt-2 text-[10px] flex items-center justify-between text-slate-400">
                            <span>Sorumlu: {log.performedBy}</span>
                            <span className="font-bold text-slate-600 dark:text-slate-300">₺{log.cost}</span>
                          </div>
                        </div>
                      ))
                  ) : (
                    <p className="text-xs text-slate-405 italic">Bu makina için henüz geçmiş bakım kaydı girilmemiş.</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-900/40 p-10 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-slate-400 h-96 flex flex-col items-center justify-center gap-2">
              <LayoutGrid size={32} className="text-slate-300 dark:text-slate-700 animate-pulse" />
              <p className="text-xs">Uyumlu parça detaylarını, makina-parça ilişkilerini ve bakım geçmişini sorgulamak için sol taraftan bir makina seçin.</p>
            </div>
          )}
        </div>
      </div>

      {/* CREATE MACHINE MODAL */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full border border-slate-100 dark:border-slate-700 shadow-2xl p-6 relative"
            >
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="absolute right-4 top-4 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-slate-400"
              >
                <X size={18} />
              </button>

              <h3 className="text-md font-extrabold text-slate-800 dark:text-slate-100 mb-4 pb-2 border-b border-slate-100 dark:border-slate-700">
                Makina Envanter Girişi
              </h3>

              <form onSubmit={handleCreateMachine} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Makina Adı*</label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      placeholder="Örn: JCB Ekskavatör 3CX"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Makina Kodu*</label>
                    <input
                      type="text"
                      required
                      value={formCode}
                      onChange={(e) => setFormCode(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Marka</label>
                    <input
                      type="text"
                      value={formBrand}
                      onChange={(e) => setFormBrand(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Model / Tip</label>
                    <input
                      type="text"
                      value={formModel}
                      onChange={(e) => setFormModel(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Seri Numarası</label>
                    <input
                      type="text"
                      value={formSerial}
                      onChange={(e) => setFormSerial(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Üretim Yılı</label>
                    <input
                      type="number"
                      value={formProdYear}
                      onChange={(e) => setFormProdYear(Number(e.target.value))}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Çalışma Saati (M/Ç)</label>
                    <input
                      type="number"
                      value={formHours}
                      onChange={(e) => setFormHours(Number(e.target.value))}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Çalışma Şantiyesi / Konum</label>
                    <input
                      type="text"
                      value={formLocation}
                      onChange={(e) => setFormLocation(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      placeholder="Örn: Kuzey Tüneli Şantiye"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-slate-450 font-bold mb-1 font-mono">Fotoğraf URL (Örn: Unsplash)</label>
                    <input
                      type="url"
                      value={formPhoto}
                      onChange={(e) => setFormPhoto(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      placeholder="https://images.unsplash.com/..."
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-750 dark:text-slate-200 rounded-lg font-bold"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold"
                  >
                    Kaydet
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* EDIT MACHINE MODAL */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full border border-slate-100 dark:border-slate-700 shadow-2xl p-6 relative"
            >
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="absolute right-4 top-4 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-slate-400"
              >
                <X size={18} />
              </button>

              <h3 className="text-md font-extrabold text-slate-800 dark:text-slate-100 mb-4 pb-2 border-b border-slate-100 dark:border-slate-700">
                Makina Bilgilerini Düzenle
              </h3>

              <form onSubmit={handleUpdateMachine} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Makina Adı*</label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Makina Kodu*</label>
                    <input
                      type="text"
                      required
                      value={formCode}
                      onChange={(e) => setFormCode(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Marka</label>
                    <input
                      type="text"
                      value={formBrand}
                      onChange={(e) => setFormBrand(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Model</label>
                    <input
                      type="text"
                      value={formModel}
                      onChange={(e) => setFormModel(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Seri Numarası</label>
                    <input
                      type="text"
                      value={formSerial}
                      onChange={(e) => setFormSerial(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Konum</label>
                    <input
                      type="text"
                      value={formLocation}
                      onChange={(e) => setFormLocation(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1 font-mono">Çalışma Saati</label>
                    <input
                      type="number"
                      value={formHours}
                      onChange={(e) => setFormHours(Number(e.target.value))}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Görüntü Dosya Yolu</label>
                    <input
                      type="url"
                      value={formPhoto}
                      onChange={(e) => setFormPhoto(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-750 dark:text-slate-200 rounded-lg"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold"
                  >
                    Değişiklikleri Kaydet
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* REGISTER NEW MAINTENANCE ACTION MODAL */}
      <AnimatePresence>
        {isMaintModalOpen && selectedMachine && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full border border-slate-100 dark:border-slate-700 shadow-2xl p-6 relative"
            >
              <button
                onClick={() => setIsMaintModalOpen(false)}
                className="absolute right-4 top-4 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-slate-400"
              >
                <X size={18} />
              </button>

              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 mb-4 pb-2 border-b border-slate-100 dark:border-slate-700 flex items-center gap-1.5">
                <Wrench className="text-teal-600 animate-spin" size={16} />
                <span>Bakım &amp; Onarım Girişi</span>
              </h3>

              <p className="text-[11px] text-slate-400 mb-4">Seçilen Cihaz: <strong className="text-slate-700 dark:text-slate-300">{selectedMachine.name}</strong></p>

              <form onSubmit={handleSaveMaintenance} className="space-y-4 text-xs">
                <div className="space-y-3">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1">İşlem Türü</label>
                    <select
                      value={maintType}
                      onChange={(e) => setMaintType(e.target.value as any)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-semibold"
                    >
                      <option value="Yağ Değişimi">Yağ Değişimi</option>
                      <option value="Filtre Değişimi">Filtre Değişimi</option>
                      <option value="Lastik Değişimi">Lastik Değişimi</option>
                      <option value="Periyodik Bakım">Periyodik Bakım</option>
                      <option value="Arıza Tamiri">Arıza Tamiri</option>
                      <option value="Diğer">Diğer Amaçlı Onarım</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-450 font-bold mb-1">Mevcut Bakım Saati (M/Ç)</label>
                      <input
                        type="number"
                        value={maintHours || selectedMachine.workingHours}
                        onChange={(e) => setMaintHours(Number(e.target.value))}
                        className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-450 font-bold mb-1">Toplam Maliyet (TL)</label>
                      <input
                        type="number"
                        value={maintCost}
                        onChange={(e) => setMaintCost(Number(e.target.value))}
                        className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Hizmet Sağlayıcı / Yapan Usta</label>
                    <input
                      type="text"
                      value={maintPerformedBy}
                      onChange={(e) => setMaintPerformedBy(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      placeholder="Örn: Borusan CAT Yetkili Servis"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Yapılan İşlem Detaylı Raporu*</label>
                    <textarea
                      required
                      value={maintDesc}
                      onChange={(e) => setMaintDesc(e.target.value)}
                      rows={3}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      placeholder="Değişen filtre kodları ve işlem detayları..."
                    />
                  </div>

                  {/* Gelecek bakım planı trigger */}
                  <div className="border-t border-slate-100 dark:border-slate-750 pt-3 space-y-2">
                    <h5 className="font-bold text-slate-600 dark:text-slate-350">Gelecek Periyodik Bakım Zamanı</h5>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-400 mb-0.5">M/Ç Hedefi</label>
                        <input
                          type="number"
                          value={maintNextHours}
                          onChange={(e) => setMaintNextHours(Number(e.target.value))}
                          placeholder={String(selectedMachine.workingHours + 250)}
                          className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-0.5">Tarih Hedefi</label>
                        <input
                          type="date"
                          value={maintNextDate}
                          onChange={(e) => setMaintNextDate(e.target.value)}
                          className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsMaintModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-750 dark:text-slate-200 rounded-lg font-bold"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold"
                  >
                    Bakımı Tamamla ve Kaydet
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
