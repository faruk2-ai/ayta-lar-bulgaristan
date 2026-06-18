/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Product, UserRole } from '../types';
import { 
  Plus, 
  Search, 
  QrCode, 
  Edit, 
  Trash2, 
  Info, 
  AlertCircle, 
  MapPin, 
  History, 
  FileText, 
  Maximize2,
  Wrench,
  Camera,
  X,
  Check,
  LayoutGrid,
  List
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Products() {
  const { 
    products, 
    machines, 
    suppliers, 
    movements, 
    addProduct, 
    editProduct, 
    deleteProduct, 
    currentRole, 
    selectedWarehouseId, 
    warehouses,
    t 
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeStockFilter, setActiveStockFilter] = useState<'all' | 'critical' | 'low'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Modals state
  const [inspectProduct, setInspectProduct] = useState<Product | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProd, setEditingProd] = useState<Product | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannedProduct, setScannedProduct] = useState<Product | null>(null);

  // Form states для добавления/редактирования
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formBarcode, setFormBarcode] = useState('');
  const [formBrand, setFormBrand] = useState('');
  const [formModel, setFormModel] = useState('');
  const [formOem, setFormOem] = useState('');
  const [formManufacturer, setFormManufacturer] = useState('');
  const [formSupplierId, setFormSupplierId] = useState('');
  const [formCategory, setFormCategory] = useState<'Filtre' | 'Yağ' | 'Rulman' | 'Elektrik' | 'Hidrolik' | 'Lastik' | 'Civata ve Bağlantı' | 'Yedek Parça' | 'Sarf Malzeme' | 'Diğer'>('Filtre');
  const [formDesc, setFormDesc] = useState('');
  const [formUtility, setFormUtility] = useState('');
  const [formSpecs, setFormSpecs] = useState('');
  const [formDimensions, setFormDimensions] = useState('');
  const [formWeight, setFormWeight] = useState('');
  const [formUsageArea, setFormUsageArea] = useState('');
  const [formQty, setFormQty] = useState(0);
  const [formMin, setFormMin] = useState(5);
  const [formCrit, setFormCrit] = useState(2);
  const [formMax, setFormMax] = useState(100);
  const [formUnit, setFormUnit] = useState<'Adet' | 'Litre' | 'Set' | 'Kg' | 'Metre'>('Adet');
  const [formExpiry, setFormExpiry] = useState('');
  const [formWarehouse, setFormWarehouse] = useState('');
  const [formAisle, setFormAisle] = useState('');
  const [formShelf, setFormShelf] = useState('');
  const [formBin, setFormBin] = useState('');
  const [formCompMachines, setFormCompMachines] = useState<string[]>([]);

  // Simulation parameters
  const [cameraActive, setCameraActive] = useState(false);
  const webcamRef = useRef<HTMLVideoElement>(null);

  const activeProducts = products.filter(p => !p.isDeleted);

  // Role based read-write restriction
  const canModify = currentRole === 'Yönetici' || currentRole === 'Depo Sorumlusu' || currentRole === 'Satın Alma';

  // Apply filters
  const filteredProducts = activeProducts.filter(p => {
    // Search query check
    const query = searchTerm.toLowerCase();
    const matchesSearch = 
      p.name.toLowerCase().includes(query) ||
      p.code.toLowerCase().includes(query) ||
      p.barcode.toLowerCase().includes(query) ||
      p.brand.toLowerCase().includes(query) ||
      (p.oemCode && p.oemCode.toLowerCase().includes(query)) ||
      p.location.warehouse.toLowerCase().includes(query) ||
      p.manufacturer.toLowerCase().includes(query);

    // Category filter check
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;

    // Warehouse filter check
    const matchesWarehouse = selectedWarehouseId === 'all' || 
                             p.location.warehouse.includes(selectedWarehouseId) || 
                             (selectedWarehouseId === 'wh-1' && p.location.warehouse.includes('Merkez')) || 
                             (selectedWarehouseId === 'wh-2' && p.location.warehouse.includes('Kuzey')) || 
                             (selectedWarehouseId === 'wh-3' && p.location.warehouse.includes('Bulgaristan'));

    // Stock alert thresholds
    let matchesStock = true;
    if (activeStockFilter === 'critical') {
      matchesStock = p.currentQuantity <= p.criticalStock;
    } else if (activeStockFilter === 'low') {
      matchesStock = p.currentQuantity > p.criticalStock && p.currentQuantity <= p.minStock;
    }

    return matchesSearch && matchesCategory && matchesWarehouse && matchesStock;
  });

  const categories = [
    'Filtre', 'Yağ', 'Rulman', 'Elektrik', 'Hidrolik', 'Lastik', 
    'Civata ve Bağlantı', 'Yedek Parça', 'Sarf Malzeme', 'Diğer'
  ];

  // Forms initializers
  const openCreateModal = () => {
    setFormName('');
    setFormCode(`P-${Math.floor(100 + Math.random() * 900)}`);
    setFormBarcode(Math.floor(1000000000000 + Math.random() * 9000000000000).toString());
    setFormBrand('');
    setFormModel('');
    setFormOem('');
    setFormManufacturer('');
    setFormSupplierId(suppliers[0]?.id || '');
    setFormCategory('Filtre');
    setFormDesc('');
    setFormUtility('');
    setFormSpecs('');
    setFormDimensions('');
    setFormWeight('');
    setFormUsageArea('');
    setFormQty(10);
    setFormMin(5);
    setFormCrit(2);
    setFormMax(100);
    setFormUnit('Adet');
    setFormExpiry('');
    setFormWarehouse(warehouses[0]?.name || 'Depo A (Merkez Şantiye)');
    setFormAisle('A-Koridor');
    setFormShelf('Raf 1');
    setFormBin('Göz 1');
    setFormCompMachines([]);
    
    setIsCreateModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProd(p);
    setFormName(p.name);
    setFormCode(p.code);
    setFormBarcode(p.barcode);
    setFormBrand(p.brand);
    setFormModel(p.model);
    setFormOem(p.oemCode || '');
    setFormManufacturer(p.manufacturer);
    setFormSupplierId(p.supplierId);
    setFormCategory(p.category);
    setFormDesc(p.description);
    setFormUtility(p.utility);
    setFormSpecs(p.specs);
    setFormDimensions(p.dimensions);
    setFormWeight(p.weight);
    setFormUsageArea(p.usageArea);
    setFormQty(p.currentQuantity);
    setFormMin(p.minStock);
    setFormCrit(p.criticalStock);
    setFormMax(p.maxStock);
    setFormUnit(p.unit);
    setFormExpiry(p.expiryDate || '');
    setFormWarehouse(p.location.warehouse);
    setFormAisle(p.location.aisle);
    setFormShelf(p.location.shelf);
    setFormBin(p.location.bin);
    setFormCompMachines(p.compatibleMachineIds);

    setIsEditModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formCode) return;

    addProduct({
      name: formName,
      code: formCode,
      barcode: formBarcode,
      brand: formBrand,
      model: formModel,
      oemCode: formOem,
      manufacturer: formManufacturer || formBrand,
      supplierId: formSupplierId,
      category: formCategory,
      description: formDesc,
      utility: formUtility,
      specs: formSpecs,
      dimensions: formDimensions,
      weight: formWeight,
      usageArea: formUsageArea,
      currentQuantity: Number(formQty),
      minStock: Number(formMin),
      criticalStock: Number(formCrit),
      maxStock: Number(formMax),
      unit: formUnit,
      expiryDate: formExpiry || undefined,
      location: {
        warehouse: formWarehouse,
        aisle: formAisle,
        shelf: formShelf,
        bin: formBin
      },
      compatibleMachineIds: formCompMachines
    });

    setIsCreateModalOpen(false);
  };

  const handleUpdateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProd) return;

    editProduct(editingProd.id, {
      name: formName,
      code: formCode,
      barcode: formBarcode,
      brand: formBrand,
      model: formModel,
      oemCode: formOem,
      manufacturer: formManufacturer,
      supplierId: formSupplierId,
      category: formCategory,
      description: formDesc,
      utility: formUtility,
      specs: formSpecs,
      dimensions: formDimensions,
      weight: formWeight,
      usageArea: formUsageArea,
      currentQuantity: Number(formQty),
      minStock: Number(formMin),
      criticalStock: Number(formCrit),
      maxStock: Number(formMax),
      unit: formUnit,
      expiryDate: formExpiry || undefined,
      location: {
        warehouse: formWarehouse,
        aisle: formAisle,
        shelf: formShelf,
        bin: formBin
      },
      compatibleMachineIds: formCompMachines
    });

    setIsEditModalOpen(false);
    setEditingProd(null);
  };

  const toggleCompatibleMachine = (macId: string) => {
    setFormCompMachines(prev => 
      prev.includes(macId) ? prev.filter(id => id !== macId) : [...prev, macId]
    );
  };

  // QR Scanning Emulation
  const startCameraSimulation = async () => {
    setCameraActive(true);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (webcamRef.current) {
          webcamRef.current.srcObject = stream;
        }
      }
    } catch (err) {
      console.warn("Camera hardware not responsive, running virtual scanner mockup.", err);
    }
  };

  const stopCameraSimulation = () => {
    if (webcamRef.current && webcamRef.current.srcObject) {
      const stream = webcamRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setCameraActive(false);
  };

  const triggerBarcodeScannerClick = () => {
    setIsScannerOpen(true);
    startCameraSimulation();
  };

  const onScanMockProduct = (prod: Product) => {
    setScannedProduct(prod);
    stopCameraSimulation();
  };

  const closeScanner = () => {
    stopCameraSimulation();
    setIsScannerOpen(false);
    setScannedProduct(null);
  };

  return (
    <div className="space-y-6" id="products-workspace">
      {/* Search and Action Bar */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-3 text-slate-400" size={17} />
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Görünüm Değiştirici */}
          <div className="flex bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-0.5 rounded-xl font-bold text-xs items-center shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                viewMode === 'grid' ? 'bg-white dark:bg-slate-800 text-teal-600 dark:text-teal-400 shadow-xs font-black' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-350'
              }`}
              title="Kart Görünümü"
            >
              <LayoutGrid size={14} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                viewMode === 'list' ? 'bg-white dark:bg-slate-800 text-teal-600 dark:text-teal-400 shadow-xs font-black' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-350'
              }`}
              title="Liste Görünümü (Satır Satır)"
            >
              <List size={14} />
            </button>
          </div>

          {/* Quick Filters */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="all">Kategoriler ({t.all})</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          {/* Stock state filter */}
          <button
            onClick={() => setActiveStockFilter(prev => prev === 'all' ? 'critical' : prev === 'critical' ? 'low' : 'all')}
            className={`px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              activeStockFilter === 'critical'
                ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300'
                : activeStockFilter === 'low'
                ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
            }`}
          >
            <AlertCircle size={14} />
            <span>
              {activeStockFilter === 'critical' 
                ? `${t.criticalStock} (Aktif)` 
                : activeStockFilter === 'low' 
                ? 'Minimum Seviye' 
                : 'Filtrele: Kritik'}
            </span>
          </button>

          {/* QR Scan Simulator Action */}
          <button
            onClick={triggerBarcodeScannerClick}
            className="p-2.5 bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 rounded-xl border border-teal-100 dark:border-teal-900/60 flex items-center gap-1 text-xs font-bold transition-colors"
            title="Kamera ile QR Barkod Okut"
            id="qr-simulation-launcher"
          >
            <QrCode size={15} />
            <span className="hidden sm:inline">QR Kod Okut</span>
          </button>

          {/* Create product */}
          {canModify && (
            <button
              onClick={openCreateModal}
              className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 w-full sm:w-auto justify-center shadow-sm"
              id="add-product-btn"
            >
              <Plus size={15} />
              <span>Yeni Ürün Kartı</span>
            </button>
          )}
        </div>
      </div>

      {/* Products Listing Container */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="products-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((p) => {
              const isCrit = p.currentQuantity <= p.criticalStock;
              const isLow = p.currentQuantity > p.criticalStock && p.currentQuantity <= p.minStock;
              
              return (
                <motion.div
                  key={p.id}
                  layoutId={`prod-card-${p.id}`}
                  className={`bg-white dark:bg-slate-800 p-5 rounded-2xl border transition-all shadow-sm flex flex-col justify-between ${
                    isCrit 
                      ? 'border-red-200 dark:border-red-950 hover:border-red-400' 
                      : isLow 
                      ? 'border-amber-200 dark:border-amber-900 hover:border-amber-400' 
                      : 'border-slate-100 dark:border-slate-700/80 hover:border-teal-500'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded font-semibold text-[10px] uppercase">
                          {p.category}
                        </span>
                        <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm mt-1.5 leading-snug tracking-tight">
                          {p.name}
                        </h4>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[10px] font-mono font-medium text-slate-400 bg-slate-50 dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-100 dark:border-slate-850">
                          {p.code}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 text-xs text-slate-500 space-y-1.5 border-b border-dashed border-slate-50 dark:border-slate-700/60 pb-3">
                      <p><span className="text-slate-400 font-medium">Marka / Model:</span> {p.brand} {p.model}</p>
                      {p.oemCode && <p className="font-mono text-[11px]"><span className="text-slate-400 font-sans font-medium">{t.oemCode}:</span> {p.oemCode}</p>}
                      <p className="flex items-center gap-1">
                        <MapPin size={12} className="text-slate-400" />
                        <span className="text-[11px] truncate">{p.location.warehouse} • {p.location.shelf}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-1 flex items-end justify-between">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">{t.currentStock}</p>
                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span className={`text-xl font-black font-mono ${
                          isCrit ? 'text-red-600 dark:text-red-400' : isLow ? 'text-amber-500' : 'text-slate-800 dark:text-slate-200'
                        }`}>
                          {p.currentQuantity}
                        </span>
                        <span className="text-xs text-slate-400 font-semibold">{p.unit}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Inspections ledger / History trigger */}
                      <button
                        onClick={() => setInspectProduct(p)}
                        className="p-2 text-slate-400 hover:text-teal-600 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-700"
                        title="Geçmişi Sorgula"
                      >
                        <History size={16} />
                      </button>

                      {/* Edit Form Trigger */}
                      {canModify && (
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-2 text-slate-400 hover:text-cyan-500 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors border border-transparent"
                          title="Düzenle"
                        >
                          <Edit size={15} />
                        </button>
                      )}

                      {/* Soft Delete */}
                      {canModify && (
                        <button
                          onClick={() => deleteProduct(p.id)}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors border border-transparent"
                          title="Sil (Kurtarılabilir)"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="col-span-full py-20 text-center text-slate-400 dark:text-slate-500" id="no-products-msg">
              <Info className="mx-auto text-slate-300 dark:text-slate-600 mb-2.5" size={40} />
              <p className="text-xs">{t.noData}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden" id="products-list">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700 bg-slate-55/45 dark:bg-slate-900/40 text-slate-400 text-[10px] uppercase font-mono tracking-wider">
                  <th className="py-3 px-4">Kategori / Kod</th>
                  <th className="py-3 px-4">Malzeme Adı</th>
                  <th className="py-3 px-4">Marka / Model / OEM</th>
                  <th className="py-3 px-4">Konum (Depo - Konum)</th>
                  <th className="py-3 px-4 text-right">Stok Miktarı</th>
                  <th className="py-3 px-4 text-center">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60 text-xs">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((p) => {
                    const isCrit = p.currentQuantity <= p.criticalStock;
                    const isLow = p.currentQuantity > p.criticalStock && p.currentQuantity <= p.minStock;
                    
                    return (
                      <tr 
                        key={p.id} 
                        className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors ${
                          isCrit ? 'bg-red-55/20 dark:bg-red-950/10' : isLow ? 'bg-amber-55/20 dark:bg-amber-950/10' : ''
                        }`}
                      >
                        <td className="py-3.5 px-4 font-mono">
                          <span className="block text-[10px] font-sans font-bold text-slate-400 uppercase">{p.category}</span>
                          <span className="text-slate-700 dark:text-slate-300 font-bold bg-slate-50 dark:bg-slate-900 px-1.5 py-0.5 mr-1 rounded border border-slate-100 dark:border-slate-850">{p.code}</span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-850 dark:text-slate-100">
                          {p.name}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                          <span className="block font-semibold">{p.brand} {p.model}</span>
                          {p.oemCode && <span className="block font-mono text-[10px] text-slate-450 dark:text-slate-500">OEM: {p.oemCode}</span>}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                          <div className="flex items-center gap-1">
                            <MapPin size={11} className="text-slate-400" />
                            <span className="font-semibold">{p.location.warehouse}</span>
                          </div>
                          <span className="block text-[10px] text-slate-400 font-medium pl-4">{p.location.shelf} - {p.location.bin}</span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-baseline justify-end gap-1 font-mono">
                            <span className={`text-base font-black ${
                              isCrit ? 'text-red-600 dark:text-red-400' : isLow ? 'text-amber-500' : 'text-slate-800 dark:text-slate-200'
                            }`}>
                              {p.currentQuantity}
                            </span>
                            <span className="text-[10px] text-slate-400 font-sans font-semibold">{p.unit}</span>
                          </div>
                          {isCrit && <span className="block text-[9px] text-red-500 font-bold tracking-tight">Kritik Stok</span>}
                          {isLow && <span className="block text-[9px] text-amber-505 dark:text-amber-400 font-bold tracking-tight">Minimum Seviye</span>}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-center gap-2">
                            {/* Inspections ledger / History trigger */}
                            <button
                              onClick={() => setInspectProduct(p)}
                              className="p-1.5 text-slate-400 hover:text-teal-600 hover:bg-slate-50 dark:hover:bg-slate-700/80 rounded transition-colors border border-transparent"
                              title="Geçmişi Sorgula"
                            >
                              <History size={14} />
                            </button>

                            {/* Edit Form Trigger */}
                            {canModify && (
                              <button
                                onClick={() => openEditModal(p)}
                                className="p-1.5 text-slate-400 hover:text-cyan-500 hover:bg-slate-50 dark:hover:bg-slate-700/80 rounded transition-colors border border-transparent"
                                title="Düzenle"
                              >
                                <Edit size={14} />
                              </button>
                            )}

                            {/* Soft Delete */}
                            {canModify && (
                              <button
                                onClick={() => deleteProduct(p.id)}
                                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-slate-50 dark:hover:bg-slate-700/80 rounded transition-colors border border-transparent"
                                title="Sil (Kurtarılabilir)"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="py-20 text-center text-slate-400 dark:text-slate-500">
                      <div className="flex flex-col items-center justify-center">
                        <Info className="mx-auto text-slate-300 dark:text-slate-600 mb-2.5" size={40} />
                        <p className="text-xs">{t.noData}</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* INSPECT PRODUCT HISTORY & DETAIL MODAL */}
      <AnimatePresence>
        {inspectProduct && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full border border-slate-100 dark:border-slate-700 shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setInspectProduct(null)}
                className="absolute right-4 top-4 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-slate-400"
              >
                <X size={18} />
              </button>

              <div className="border-b border-slate-100 dark:border-slate-700 pb-4 mb-4">
                <span className="px-2 py-0.5 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 rounded text-[10px] font-extrabold uppercase">
                  {inspectProduct.category}
                </span>
                <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 mt-2">
                  {inspectProduct.name}
                </h3>
                <p className="font-mono text-xs text-slate-400 mt-0.5">Ürün Kodu: {inspectProduct.code} • Barkod: {inspectProduct.barcode}</p>
              </div>

              {/* Grid content detailing everything requested in Section 1 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs mb-6 text-slate-600 dark:text-slate-300">
                {/* Sol Blok: Fiziksel özellikler ve Konum */}
                <div className="space-y-3.5 bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-100 dark:border-slate-700/60">
                  <h4 className="font-bold text-slate-700 dark:text-slate-200 pb-1.5 border-b border-slate-100 dark:border-slate-700/80">
                    Yerleşim ve Özellikler
                  </h4>
                  <p><span className="text-slate-400">Üretici Firma:</span> {inspectProduct.manufacturer}</p>
                  <p><span className="text-slate-450">Tedarikçi Firma:</span> {suppliers.find(s => s.id === inspectProduct.supplierId)?.name || 'Mega Yedek Parça Ltd.'}</p>
                  <p className="flex items-center gap-1">
                    <MapPin size={13} className="text-slate-400" />
                    <span>
                      <strong className="text-teal-600 font-semibold">{inspectProduct.location.warehouse}</strong>
                    </span>
                  </p>
                  <p className="pl-4 font-mono text-[11px] text-slate-400">
                    {t.aisle}: {inspectProduct.location.aisle} | {t.shelf}: {inspectProduct.location.shelf} | {t.bin}: {inspectProduct.location.bin}
                  </p>
                  <p><span className="text-slate-400">Açıklama:</span> {inspectProduct.description}</p>
                  <p><span className="text-slate-400">Ne İşe Yarar:</span> {inspectProduct.utility || 'Motor yağı temizliği sağlar.'}</p>
                  <p><span className="text-slate-405">Teknik Özellikleri:</span> {inspectProduct.specs || 'N/A'}</p>
                  <p><span className="text-slate-400">Ölçü ve Ağırlık:</span> {inspectProduct.dimensions} ({inspectProduct.weight})</p>
                  {inspectProduct.expiryDate && (
                    <p className="text-amber-600 font-semibold">
                      <span>Son Kullanım Tarihi (SKT):</span> {inspectProduct.expiryDate}
                    </p>
                  )}
                </div>

                {/* Sağ Blok: Detaylı stok tavanları ve QR, Barcode */}
                <div className="space-y-4 flex flex-col justify-between">
                  <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-100 dark:border-slate-700/60 space-y-2">
                    <h4 className="font-bold text-slate-700 dark:text-slate-200 pb-1.5 border-b border-slate-100 dark:border-slate-700/80">
                      Stok Seviye Eşikleri
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-[11px] font-medium">
                      <p className="text-slate-500">Mevcut Stok: <strong className="text-slate-800 dark:text-slate-200 font-mono text-xs">{inspectProduct.currentQuantity} {inspectProduct.unit}</strong></p>
                      <p className="text-slate-500">Kritik Sınır: <strong className="text-red-500 font-mono text-xs">{inspectProduct.criticalStock} {inspectProduct.unit}</strong></p>
                      <p className="text-slate-500">Minimum Sınır: <strong className="text-amber-500 font-mono text-xs">{inspectProduct.minStock} {inspectProduct.unit}</strong></p>
                      <p className="text-slate-500">Maksimum Sınır: <strong className="text-slate-400 font-mono text-xs">{inspectProduct.maxStock} {inspectProduct.unit}</strong></p>
                    </div>

                    <div className="mt-4 pt-2 border-t border-slate-100 dark:border-slate-750">
                      <h5 className="font-bold text-slate-500 text-[10px] uppercase mb-1">Uyumlu Makinalar</h5>
                      <div className="flex flex-wrap gap-1">
                        {inspectProduct.compatibleMachineIds.length > 0 ? (
                          inspectProduct.compatibleMachineIds.map(mId => {
                            const mac = machines.find(m => m.id === mId);
                            return (
                              <span key={mId} className="bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-300 px-2 py-0.5 rounded text-[10px] font-semibold border border-teal-100 dark:border-teal-900">
                                {mac?.name || mId}
                              </span>
                            );
                          })
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">Hiçbir makina ile ilişkilendirilmemiş</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* QR ve Barkod Görsel Alanı */}
                  <div className="p-4 bg-slate-50 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-700/60 rounded-xl flex items-center gap-4">
                    <div className="p-2 bg-white rounded-lg border border-slate-200">
                      {/* Generaring a clean mock QR code block visually */}
                      <div className="w-16 h-16 bg-slate-800 relative flex items-center justify-center text-white font-black text-[7px] select-none rounded">
                        <span className="absolute inset-1 border border-dashed border-slate-450"></span>
                        QR CODE
                        <span className="absolute bottom-1 right-1 font-mono text-[5px]">2026</span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-mono text-slate-450 uppercase tracking-widest">{t.qrCode}</p>
                      <p className="font-bold text-slate-700 dark:text-slate-200 text-xs truncate mt-0.5">{inspectProduct.qrCode}</p>
                      <p className="text-[10px] font-mono text-slate-400 dark:text-slate-500 mt-1">Barkod: {inspectProduct.barcode}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* LEDGER/HISTORY TIMELINE - Answering exact list of questions from Section 1 */}
              <div>
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-3">
                  <History className="text-teal-600" size={16} />
                  <span>Ürün Hareketleri ve İşlem Öyküsü</span>
                </h4>
                
                <div className="border border-slate-100 dark:border-slate-700 rounded-xl max-h-56 overflow-y-auto bg-slate-50/50 dark:bg-slate-900/20">
                  {movements.filter(m => m.productId === inspectProduct.id).length > 0 ? (
                    <table className="w-full text-[11px] text-left">
                      <thead className="bg-slate-100 dark:bg-slate-800 sticky top-0 font-bold text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-700">
                        <tr>
                          <th className="p-3">Tarih / Saat</th>
                          <th className="p-3">İşlem</th>
                          <th className="p-3 text-right">Adet</th>
                          <th className="p-3">Şirket / Kim Karşıladı</th>
                          <th className="p-3 text-right">Maliyet / Makina</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-750">
                        {movements
                          .filter(m => m.productId === inspectProduct.id)
                          .map((m) => {
                            const isEntry = m.type === 'GİRİŞ';
                            return (
                              <tr key={m.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-700/20">
                                <td className="p-3 text-slate-500 font-mono">
                                  {m.date} <span className="text-[10px] font-mono opacity-80">{m.time}</span>
                                </td>
                                <td className="p-3 font-semibold">
                                  <span className={`px-2 py-0.5 rounded font-bold text-[9px] ${
                                    isEntry 
                                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' 
                                      : 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                  }`}>
                                    {isEntry ? 'GİRİŞ (+)' : 'ÇIKIŞ (-)'}
                                  </span>
                                </td>
                                <td className={`p-3 text-right font-black font-mono ${isEntry ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-600'}`}>
                                  {m.quantity} {inspectProduct.unit}
                                </td>
                                <td className="p-3">
                                  {isEntry ? (
                                    <div>
                                      <p className="font-bold text-slate-700 dark:text-slate-300">
                                        {suppliers.find(s => s.id === m.supplierId)?.name || 'Mega Tedarik'}
                                      </p>
                                      <p className="text-[9px] text-slate-400 font-medium">Teslim alan: {m.receivedBy}</p>
                                    </div>
                                  ) : (
                                    <div>
                                      <p className="font-bold text-slate-700 dark:text-slate-300">Alan: {m.receiverBy}</p>
                                      <p className="text-[9px] text-slate-400 font-semibold">Onaylayan: {m.approvedBy}</p>
                                    </div>
                                  )}
                                </td>
                                <td className="p-3 text-right">
                                  {isEntry ? (
                                    <span className="font-mono text-emerald-700 dark:text-emerald-400 font-bold">
                                      {m.totalPrice ? `₺${m.totalPrice}` : 'N/A'}
                                    </span>
                                  ) : (
                                    <span className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded font-mono font-medium text-slate-600 dark:text-slate-300">
                                      {machines.find(mac => mac.id === m.machineId)?.name || m.projectName || 'Dahili Bakım'}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  ) : (
                    <div className="p-8 text-center text-slate-400 italic font-medium">
                      Bu ürüne ait herhangi bir stok giriş/çıkış hareketi kaydedilmemiş.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CREATE MODAL */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full border border-slate-100 dark:border-slate-700 shadow-2xl p-6 relative"
            >
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="absolute right-4 top-4 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-slate-400"
              >
                <X size={18} />
              </button>

              <h3 className="text-md font-extrabold text-slate-800 dark:text-slate-100 mb-4 pb-2 border-b border-slate-100 dark:border-slate-700">
                Yeni Ürün Kartı Tanımlama
              </h3>

              <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Ürün Adı*</label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      placeholder="Örn: Yağ Filtresi 320"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Ürün Kodu*</label>
                    <input
                      type="text"
                      required
                      value={formCode}
                      onChange={(e) => setFormCode(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Barkod No</label>
                    <input
                      type="text"
                      value={formBarcode}
                      onChange={(e) => setFormBarcode(e.target.value)}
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
                    <label className="block text-slate-450 font-bold mb-1">Model / OEM</label>
                    <input
                      type="text"
                      value={formModel}
                      onChange={(e) => setFormModel(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      placeholder="LF16015 veya OEM no"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">OEM Kodu</label>
                    <input
                      type="text"
                      value={formOem}
                      onChange={(e) => setFormOem(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Kategori</label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as any)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    >
                      {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Birim</label>
                    <select
                      value={formUnit}
                      onChange={(e) => setFormUnit(e.target.value as any)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    >
                      <option value="Adet">Adet</option>
                      <option value="Litre">Litre</option>
                      <option value="Set">Set</option>
                      <option value="Kg">Kg</option>
                      <option value="Metre">Metre</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Tedarikçi</label>
                    <select
                      value={formSupplierId}
                      onChange={(e) => setFormSupplierId(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    >
                      {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Mevcut Miktar</label>
                    <input
                      type="number"
                      required
                      value={formQty}
                      onChange={(e) => setFormQty(Number(e.target.value))}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Minimum Limit</label>
                    <input
                      type="number"
                      required
                      value={formMin}
                      onChange={(e) => setFormMin(Number(e.target.value))}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Kritik Limit</label>
                    <input
                      type="number"
                      required
                      value={formCrit}
                      onChange={(e) => setFormCrit(Number(e.target.value))}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>
                </div>

                {/* Konum Blok */}
                <div className="border border-slate-100 dark:border-slate-700 p-3.5 rounded-xl space-y-3">
                  <h5 className="font-extrabold text-slate-700 dark:text-slate-200">Konum & Raf Bilgileri</h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                    <div>
                      <label className="block text-slate-450 mb-0.5">Depo</label>
                      <select
                        value={formWarehouse}
                        onChange={(e) => setFormWarehouse(e.target.value)}
                        className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      >
                        {warehouses.map(w => <option key={w.id} value={w.name}>{w.name}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-450 mb-0.5">{t.aisle}</label>
                      <input
                        type="text"
                        value={formAisle}
                        onChange={(e) => setFormAisle(e.target.value)}
                        className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-450 mb-0.5">{t.shelf}</label>
                      <input
                        type="text"
                        value={formShelf}
                        onChange={(e) => setFormShelf(e.target.value)}
                        className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-450 mb-0.5">{t.bin}</label>
                      <input
                        type="text"
                        value={formBin}
                        onChange={(e) => setFormBin(e.target.value)}
                        className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      />
                    </div>
                  </div>
                </div>

                {/* Teknik ve Diğer */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Açıklama / Ne İşe Yarar?</label>
                    <textarea
                      value={formDesc}
                      onChange={(e) => setFormDesc(e.target.value)}
                      rows={2}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      placeholder="Teknik kullanım detayları..."
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Uyumlu Ekipmanlar / Makinalar</label>
                    <div className="border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-2 rounded-lg max-h-20 overflow-y-auto space-y-1">
                      {machines.filter(m => !m.isDeleted).map(mac => (
                        <label key={mac.id} className="flex items-center gap-1.5 select-none cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formCompMachines.includes(mac.id)}
                            onChange={() => toggleCompatibleMachine(mac.id)}
                            className="rounded text-teal-600 focus:ring-0"
                          />
                          <span>{mac.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 rounded-lg font-bold"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold"
                  >
                    {t.save}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* EDIT MODAL */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl max-w-2xl w-full border border-slate-100 dark:border-slate-700 shadow-2xl p-6 relative"
            >
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="absolute right-4 top-4 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-slate-400"
              >
                <X size={18} />
              </button>

              <h3 className="text-md font-extrabold text-slate-800 dark:text-slate-100 mb-4 pb-2 border-b border-slate-100 dark:border-slate-700">
                Ürün Kartı Düzenle
              </h3>

              <form onSubmit={handleUpdateProduct} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Ürün Adı*</label>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Ürün Kodu*</label>
                    <input
                      type="text"
                      required
                      value={formCode}
                      onChange={(e) => setFormCode(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Barkod No</label>
                    <input
                      type="text"
                      value={formBarcode}
                      onChange={(e) => setFormBarcode(e.target.value)}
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
                    <label className="block text-slate-450 font-bold mb-1">Model / OEM</label>
                    <input
                      type="text"
                      value={formModel}
                      onChange={(e) => setFormModel(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">OEM Kodu</label>
                    <input
                      type="text"
                      value={formOem}
                      onChange={(e) => setFormOem(e.target.value)}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Mevcut Miktar</label>
                    <input
                      type="number"
                      required
                      value={formQty}
                      onChange={(e) => setFormQty(Number(e.target.value))}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Minimum Miktar</label>
                    <input
                      type="number"
                      value={formMin}
                      onChange={(e) => setFormMin(Number(e.target.value))}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Kritik Miktar</label>
                    <input
                      type="number"
                      value={formCrit}
                      onChange={(e) => setFormCrit(Number(e.target.value))}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-mono"
                    />
                  </div>
                </div>

                <div className="border border-slate-100 dark:border-slate-700 p-3.5 rounded-xl space-y-3">
                  <h5 className="font-extrabold text-slate-700 dark:text-slate-200">Konum Yenile</h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                    <div>
                      <label className="block text-slate-450 mb-0.5">Depo</label>
                      <select
                        value={formWarehouse}
                        onChange={(e) => setFormWarehouse(e.target.value)}
                        className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      >
                        {warehouses.map(w => <option key={w.id} value={w.name}>{w.name}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-450 mb-0.5">{t.aisle}</label>
                      <input
                        type="text"
                        value={formAisle}
                        onChange={(e) => setFormAisle(e.target.value)}
                        className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-450 mb-0.5">{t.shelf}</label>
                      <input
                        type="text"
                        value={formShelf}
                        onChange={(e) => setFormShelf(e.target.value)}
                        className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-450 mb-0.5">{t.bin}</label>
                      <input
                        type="text"
                        value={formBin}
                        onChange={(e) => setFormBin(e.target.value)}
                        className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Açıklama</label>
                    <textarea
                      value={formDesc}
                      onChange={(e) => setFormDesc(e.target.value)}
                      rows={2}
                      className="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-450 font-bold mb-1">Uyumlu Makinalar</label>
                    <div className="border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-2 rounded-lg max-h-20 overflow-y-auto space-y-1">
                      {machines.filter(m => !m.isDeleted).map(mac => (
                        <label key={mac.id} className="flex items-center gap-1.5 select-none cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formCompMachines.includes(mac.id)}
                            onChange={() => toggleCompatibleMachine(mac.id)}
                            className="rounded text-teal-600 focus:ring-0"
                          />
                          <span>{mac.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 rounded-lg font-bold"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold"
                  >
                    Güncelle
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* QR/BARCODE SCANNING SIMULATOR MODAL */}
      <AnimatePresence>
        {isScannerOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 text-slate-100 rounded-3xl max-w-md w-full p-6 relative shadow-2xl"
            >
              <button
                onClick={closeScanner}
                className="absolute right-4 top-4 p-1.5 hover:bg-slate-800 rounded-lg text-slate-400"
              >
                <X size={18} />
              </button>

              <div className="text-center mb-5">
                <h3 className="font-bold text-sm text-slate-100">Kamera ile QR/Barkod Tarayıcı Simülasyonu</h3>
                <p className="text-[11px] text-slate-400 mt-1">Cihaz kamerasını barkoda yaklaştırın veya hızlı seçim yapın</p>
              </div>

              {/* simulated camera viewport */}
              <div className="relative aspect-video bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 flex flex-col items-center justify-center text-slate-500 text-xs">
                {cameraActive ? (
                  <video
                    ref={webcamRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  ></video>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Camera size={32} className="text-teal-500 animate-pulse" />
                    <span>Aktif kamera algılanıyor...</span>
                  </div>
                )}
                <div className="absolute inset-x-8 inset-y-6 border-2 border-dashed border-teal-500 pointer-events-none rounded transition-all animate-pulse"></div>
                <div className="absolute top-2 left-2 bg-black/60 px-2 py-0.5 rounded text-[9px] font-mono tracking-widest text-teal-400 flex items-center gap-1">
                  <span>LIVE CAM 1080P</span>
                </div>
              </div>

              {/* virtual test cards selector */}
              <div className="mt-5">
                <h4 className="text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-2">Simülatör İçin Bir Ürün Seçin (Hızlı Okut)</h4>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {activeProducts.map(p => (
                    <button
                      key={p.id}
                      onClick={() => onScanMockProduct(p)}
                      className="w-full p-2.5 bg-slate-950 hover:bg-slate-850 rounded-xl border border-slate-850 text-left flex items-center justify-between text-xs transition-colors"
                    >
                      <div>
                        <p className="font-bold text-slate-200">{p.name}</p>
                        <p className="text-[10px] font-mono text-slate-500 mt-0.5">{p.code} • {p.barcode}</p>
                      </div>
                      <QrCode className="text-teal-500" size={15} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Scanned result inspect box */}
              {scannedProduct && (
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="mt-5 p-4 bg-teal-950/40 border border-teal-900 rounded-2xl flex flex-col justify-between"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="px-1.5 py-0.2 bg-teal-900 text-teal-300 rounded text-[9px] font-bold font-mono">
                        BAŞARILI EŞLEŞTİRME
                      </span>
                      <h4 className="font-extrabold text-sm mt-1">{scannedProduct.name}</h4>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">{scannedProduct.code} • {scannedProduct.location.warehouse}</p>
                    </div>
                    <span className="text-lg font-black text-teal-400 font-mono shrink-0">
                      {scannedProduct.currentQuantity} {scannedProduct.unit}
                    </span>
                  </div>

                  <div className="flex justify-end gap-1.5 mt-4">
                    <button
                      onClick={() => {
                        setInspectProduct(scannedProduct);
                        setIsScannerOpen(false);
                        setScannedProduct(null);
                        stopCameraSimulation();
                      }}
                      className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-[11px] rounded-lg transition-colors"
                    >
                      Ürün Kartını Detaylı Görüntüle
                    </button>
                    <button
                      onClick={() => setScannedProduct(null)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[11px] rounded-lg transition-colors"
                    >
                      Tekrar Tara
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
