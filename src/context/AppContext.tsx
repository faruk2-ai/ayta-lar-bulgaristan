/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Product,
  Machine,
  Supplier,
  StockMovement,
  MaintenanceLog,
  SystemAuditLog,
  Warehouse,
  Translation,
  UserRole,
  AppUser,
  DocumentInfo
} from '../types';
import {
  mockProducts,
  mockMachines,
  mockSuppliers,
  mockStockMovements,
  mockMaintenanceLogs,
  mockDocuments,
  mockWarehouses,
  mockUsers,
  trTranslations,
  bgTranslations
} from '../data/mockData';

interface AppContextType {
  products: Product[];
  machines: Machine[];
  suppliers: Supplier[];
  movements: StockMovement[];
  maintenanceLogs: MaintenanceLog[];
  auditLogs: SystemAuditLog[];
  warehouses: Warehouse[];
  documents: DocumentInfo[];
  users: AppUser[];
  
  // Settings
  currentLanguage: 'tr' | 'bg';
  currentTheme: 'light' | 'dark';
  currentRole: UserRole;
  currentUser: AppUser;
  selectedWarehouseId: string; // 'all' or actual id

  // Translation helper
  t: Translation;

  // Setters/Actions
  setLanguage: (lang: 'tr' | 'bg') => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setRole: (role: UserRole) => void;
  setSelectedWarehouseId: (id: string) => void;
  
  // Product handlers
  addProduct: (product: Omit<Product, 'id' | 'qrCode' | 'isDeleted'>) => Product;
  editProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  restoreProduct: (id: string) => void;

  // Machine handlers
  addMachine: (machine: Omit<Machine, 'id' | 'isDeleted'>) => Machine;
  editMachine: (id: string, machine: Partial<Machine>) => void;
  deleteMachine: (id: string) => void;
  restoreMachine: (id: string) => void;

  // Supplier handlers
  addSupplier: (supplier: Omit<Supplier, 'id' | 'isDeleted'>) => Supplier;
  editSupplier: (id: string, supplier: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;
  restoreSupplier: (id: string) => void;

  // Operations
  addStockMovement: (movement: Omit<StockMovement, 'id' | 'date' | 'time'>) => void;
  addMaintenanceLog: (log: Omit<MaintenanceLog, 'id'>) => void;
  updateMaintenanceStatus: (id: string, status: 'Tamamlandı' | 'Bekliyor' | 'Gecikti') => void;
  addDocument: (doc: DocumentInfo) => void;

  // System actions
  logSystemAction: (action: string, details: string) => void;
  triggerSystemBackup: () => string;
  restoreSystemBackup: (backupStr: string) => boolean;
  triggerCloudSync: () => Promise<boolean>;
  resetToFactoryDefaults: () => void;
  clearAllData: () => void;
  importExcelProducts: (productsJson: any[]) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  // Load initial data from localStorage or fallback to empty arrays
  const [products, setProducts] = useState<Product[]>(() => {
    const cleanInit = localStorage.getItem('depo_clean_v1_init');
    if (!cleanInit) return [];
    const local = localStorage.getItem('depo_products2026');
    return local ? JSON.parse(local) : [];
  });

  const [machines, setMachines] = useState<Machine[]>(() => {
    const cleanInit = localStorage.getItem('depo_clean_v1_init');
    if (!cleanInit) return [];
    const local = localStorage.getItem('depo_machines2026');
    return local ? JSON.parse(local) : [];
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const cleanInit = localStorage.getItem('depo_clean_v1_init');
    if (!cleanInit) return [];
    const local = localStorage.getItem('depo_suppliers2026');
    return local ? JSON.parse(local) : [];
  });

  const [movements, setMovements] = useState<StockMovement[]>(() => {
    const cleanInit = localStorage.getItem('depo_clean_v1_init');
    if (!cleanInit) return [];
    const local = localStorage.getItem('depo_movements2026');
    return local ? JSON.parse(local) : [];
  });

  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>(() => {
    const cleanInit = localStorage.getItem('depo_clean_v1_init');
    if (!cleanInit) return [];
    const local = localStorage.getItem('depo_maintenance2026');
    return local ? JSON.parse(local) : [];
  });

  const [auditLogs, setAuditLogs] = useState<SystemAuditLog[]>(() => {
    const cleanInit = localStorage.getItem('depo_clean_v1_init');
    if (!cleanInit) {
      return [
        {
          id: 'log-seed-1',
          timestamp: new Date().toISOString(),
          userId: 'system',
          userName: 'Sistem Odası',
          userRole: 'Yönetici' as UserRole,
          action: 'Sistem Başlatıldı',
          details: 'Envanter yönetim modülleri başarıyla yüklendi. Veritabanı önbelleği boş ve aktif.',
        },
      ];
    }
    const local = localStorage.getItem('depo_audit_logs2026');
    if (local) return JSON.parse(local);
    // Initial logs seed
    return [
      {
        id: 'log-seed-1',
        timestamp: new Date().toISOString(),
        userId: 'system',
        userName: 'Sistem Odası',
        userRole: 'Yönetici' as UserRole,
        action: 'Sistem Başlatıldı',
        details: 'Envanter yönetim modülleri başarıyla yüklendi. Veritabanı önbelleği aktif.',
      },
    ];
  });

  const [warehouses, setWarehouses] = useState<Warehouse[]>(() => {
    const local = localStorage.getItem('depo_warehouses2026');
    return local ? JSON.parse(local) : mockWarehouses;
  });

  const [documents, setDocuments] = useState<DocumentInfo[]>(() => {
    const cleanInit = localStorage.getItem('depo_clean_v1_init');
    if (!cleanInit) return [];
    const local = localStorage.getItem('depo_documents2026');
    return local ? JSON.parse(local) : [];
  });

  // Settings states
  const [currentLanguage, setCurrentLanguage] = useState<'tr' | 'bg'>(() => {
    return (localStorage.getItem('depo_lang2026') as 'tr' | 'bg') || 'tr';
  });

  const [currentTheme, setCurrentTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('depo_theme2026') as 'light' | 'dark') || 'light';
  });

  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    return (localStorage.getItem('depo_role2026') as UserRole) || 'Yönetici';
  });

  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>(() => {
    return localStorage.getItem('depo_selected_wh2026') || 'all';
  });

  // Active translation
  const t = currentLanguage === 'tr' ? trTranslations : bgTranslations;

  // Active User representation object
  const currentUser = mockUsers.find(u => u.role === currentRole) || mockUsers[0];

  // Sync to localstorage
  useEffect(() => {
    localStorage.setItem('depo_clean_v1_init', 'true');
  }, []);

  useEffect(() => {
    localStorage.setItem('depo_products2026', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('depo_machines2026', JSON.stringify(machines));
  }, [machines]);

  useEffect(() => {
    localStorage.setItem('depo_suppliers2026', JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem('depo_movements2026', JSON.stringify(movements));
  }, [movements]);

  useEffect(() => {
    localStorage.setItem('depo_maintenance2026', JSON.stringify(maintenanceLogs));
  }, [maintenanceLogs]);

  useEffect(() => {
    localStorage.setItem('depo_audit_logs2026', JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem('depo_warehouses2026', JSON.stringify(warehouses));
  }, [warehouses]);

  useEffect(() => {
    localStorage.setItem('depo_documents2026', JSON.stringify(documents));
  }, [documents]);

  // Handle configuration changes
  const setLanguage = (lang: 'tr' | 'bg') => {
    setCurrentLanguage(lang);
    localStorage.setItem('depo_lang2026', lang);
    logSystemAction(
      'Dil Değiştirildi / Език Променен',
      `Yeni dil tercümesi: ${lang === 'tr' ? 'Türkçe' : 'Български'}`
    );
  };

  const setTheme = (theme: 'light' | 'dark') => {
    setCurrentTheme(theme);
    localStorage.setItem('depo_theme2026', theme);
  };

  const setRole = (role: UserRole) => {
    setCurrentRole(role);
    localStorage.setItem('depo_role2026', role);
    logSystemAction(
      'Rol Değişikliği',
      `Aktif çalışma yetkisi ${role} rolüyle değiştirildi.`
    );
  };

  const changeSelectedWarehouse = (id: string) => {
    setSelectedWarehouseId(id);
    localStorage.setItem('depo_selected_wh2026', id);
    const whName = id === 'all' ? 'Tüm Depolar' : warehouses.find(w => w.id === id)?.name || id;
    logSystemAction('Depo Filtresi Değişti', `Görüntülenen çalışma alanı: ${whName}`);
  };

  // Helper system logging
  const logSystemAction = (action: string, details: string) => {
    const newLog: SystemAuditLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action,
      details,
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // Soft delete / product helpers
  const addProduct = (p: Omit<Product, 'id' | 'qrCode' | 'isDeleted'>) => {
    const id = `prod-${Date.now()}`;
    const qrCode = `${p.code}-${p.model}`;
    const newProduct: Product = {
      ...p,
      id,
      qrCode,
      isDeleted: false,
    };
    setProducts(prev => [newProduct, ...prev]);
    logSystemAction('Ürün Kartı Oluşturuldu', `${p.name} (${p.code}) sistem envanterine eklendi.`);
    return newProduct;
  };

  const editProduct = (id: string, p: Partial<Product>) => {
    setProducts(prev =>
      prev.map(item => {
        if (item.id === id) {
          const updated = { ...item, ...p };
          if (p.code || p.model) {
            updated.qrCode = `${p.code || item.code}-${p.model || item.model}`;
          }
          return updated;
        }
        return item;
      })
    );
    const oldProd = products.find(i => i.id === id);
    logSystemAction(
      'Ürün Kartı Düzenlendi',
      `${oldProd?.name || id} detaylarında güncelleme yapıldı.`
    );
  };

  const deleteProduct = (id: string) => {
    setProducts(prev =>
      prev.map(item => (item.id === id ? { ...item, isDeleted: true, deletedAt: new Date().toISOString() } : item))
    );
    const prod = products.find(i => i.id === id);
    logSystemAction('Ürün Silindi (Geri Alınabilir)', `${prod?.name || id} çöp kutusuna taşındı.`);
  };

  const restoreProduct = (id: string) => {
    setProducts(prev => prev.map(item => (item.id === id ? { ...item, isDeleted: false } : item)));
    const prod = products.find(i => i.id === id);
    logSystemAction('Ürün Kurtarıldı', `${prod?.name || id} envantere geri yüklendi.`);
  };

  // Machine helpers
  const addMachine = (m: Omit<Machine, 'id' | 'isDeleted'>) => {
    const id = `mac-${Date.now()}`;
    const newMachine: Machine = {
      ...m,
      id,
      isDeleted: false,
    };
    setMachines(prev => [newMachine, ...prev]);
    logSystemAction('Makina Envantere Eklendi', `${m.name} (${m.code}) ekipman listesine kaydedildi.`);
    return newMachine;
  };

  const editMachine = (id: string, m: Partial<Machine>) => {
    setMachines(prev => prev.map(item => (item.id === id ? { ...item, ...m } : item)));
    const oldMac = machines.find(i => i.id === id);
    logSystemAction('Makina Kaydı Güncellendi', `${oldMac?.name || id} kayıtları yenilendi.`);
  };

  const deleteMachine = (id: string) => {
    setMachines(prev =>
      prev.map(item => (item.id === id ? { ...item, isDeleted: true, deletedAt: new Date().toISOString() } : item))
    );
    const mac = machines.find(i => i.id === id);
    logSystemAction('Makina Silindi (Geri Alınabilir)', `${mac?.name || id} çöp kutusuna taşındı.`);
  };

  const restoreMachine = (id: string) => {
    setMachines(prev => prev.map(item => (item.id === id ? { ...item, isDeleted: false } : item)));
    const mac = machines.find(i => i.id === id);
    logSystemAction('Makina Kurtarıldı', `${mac?.name || id} ekipman listesine geri döndürüldü.`);
  };

  // Supplier helpers
  const addSupplier = (s: Omit<Supplier, 'id' | 'isDeleted'>) => {
    const id = `sup-${Date.now()}`;
    const newSupplier: Supplier = {
      ...s,
      id,
      isDeleted: false,
    };
    setSuppliers(prev => [newSupplier, ...prev]);
    logSystemAction('Tedarikçi Firma Kaydedildi', `${s.name} tedarikçi portföyüne alındı.`);
    return newSupplier;
  };

  const editSupplier = (id: string, s: Partial<Supplier>) => {
    setSuppliers(prev => prev.map(item => (item.id === id ? { ...item, ...s } : item)));
    const supplier = suppliers.find(i => i.id === id);
    logSystemAction('Tedarikçi Bilgileri Güncellendi', `${supplier?.name || id} iletişim ve vergi kayıtları güncellendi.`);
  };

  const deleteSupplier = (id: string) => {
    setSuppliers(prev =>
      prev.map(item => (item.id === id ? { ...item, isDeleted: true, deletedAt: new Date().toISOString() } : item))
    );
    const supplier = suppliers.find(i => i.id === id);
    logSystemAction('Tedarikçi Silindi (Geri Alınabilir)', `${supplier?.name || id} çöp kutusuna gönderildi.`);
  };

  const restoreSupplier = (id: string) => {
    setSuppliers(prev => prev.map(item => (item.id === id ? { ...item, isDeleted: false } : item)));
    const supplier = suppliers.find(i => i.id === id);
    logSystemAction('Tedarikçi Kurtarıldı', `${supplier?.name || id} aktif firmalar listesine geri yüklendi.`);
  };

  // Operations
  const addStockMovement = (m: Omit<StockMovement, 'id' | 'date' | 'time'>) => {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().split(' ')[0].substring(0, 5);
    
    const id = `mov-${Date.now()}`;
    const newMovement: StockMovement = {
      ...m,
      id,
      date: dateStr,
      time: timeStr,
    };

    setMovements(prev => [newMovement, ...prev]);

    // Update product quantities!
    setProducts(prevProducts =>
      prevProducts.map(prod => {
        if (prod.id === m.productId) {
          const delta = m.type === 'GİRİŞ' ? m.quantity : -m.quantity;
          const newQty = Math.max(0, prod.currentQuantity + delta);
          return { ...prod, currentQuantity: newQty };
        }
        return prod;
      })
    );

    const relatedProd = products.find(p => p.id === m.productId);
    const movementDesc =
      m.type === 'GİRİŞ'
        ? `Depoya ${m.quantity} ${relatedProd?.unit || 'Adet'} ürün eklendi. Belgeler: İrsaliye (${m.waybillNumber || 'Mevcut Değil'}), Fatura (${m.invoiceNumber || 'Mevcut Değil'})`
        : `Depodan ${m.quantity} ${relatedProd?.unit || 'Adet'} ürün çıkarıldı. Teslim Alan: ${m.receiverBy || '-'}, Onaylayan: ${m.approvedBy || '-'}`;

    logSystemAction(
      m.type === 'GİRİŞ' ? 'Stok Girişi Gerçekleşti' : 'Stok Çıkışı Gerçekleşti',
      `${relatedProd?.name || m.productId}: ${movementDesc}`
    );
  };

  const addMaintenanceLog = (l: Omit<MaintenanceLog, 'id'>) => {
    const id = `maint-${Date.now()}`;
    const newLog: MaintenanceLog = {
      ...l,
      id,
    };
    setMaintenanceLogs(prev => [newLog, ...prev]);

    const relatedMac = machines.find(m => m.id === l.machineId);
    logSystemAction(
      'Bakım Kaydı Kaydedildi',
      `${relatedMac?.name || l.machineId}: ${l.type} işlemi kaydedildi. Maliyet: ${l.cost} TL.`
    );
  };

  const updateMaintenanceStatus = (id: string, status: 'Tamamlandı' | 'Bekliyor' | 'Gecikti') => {
    setMaintenanceLogs(prev =>
      prev.map(item => (item.id === id ? { ...item, status } : item))
    );
    const log = maintenanceLogs.find(i => i.id === id);
    const mac = machines.find(m => m.id === log?.machineId);
    logSystemAction(
      'Bakım Durumu Değişti',
      `${mac?.name || 'Cihaz'} için planlanan ${log?.type} bakımının yeni durumu: ${status}`
    );
  };

  const addDocument = (doc: DocumentInfo) => {
    setDocuments(prev => [doc, ...prev]);
    logSystemAction('Belge Sisteme İklendi', `${doc.name} (${doc.type}) yükleyicisi: ${doc.uploadedBy}`);
  };

  // Systems actions
  const triggerSystemBackup = () => {
    const backupObj = {
      products,
      machines,
      suppliers,
      movements,
      maintenanceLogs,
      warehouses,
      documents,
      timestamp: new Date().toISOString(),
    };
    const backupStr = JSON.stringify(backupObj, null, 2);
    logSystemAction('Sistem Yedeklemesi Alındı', 'Veritabanı yapılandırması yerel dosya olarak yedeklendi.');
    return backupStr;
  };

  const triggerCloudSync = async () => {
    // Simmons cloud delay 1.5 seconds
    logSystemAction('Bulut Senkronizasyonu Başlatıldı', 'Bulut sunucularıyla veri alışverişi başlatıldı...');
    return new Promise<boolean>((resolve) => {
      setTimeout(() => {
        logSystemAction('Bulut Eşitleme Tamamlandı', 'Tüm yerel işlemler bulut veritabanıyla tam uyumlu hale getirildi.');
        resolve(true);
      }, 1500);
    });
  };

  const resetToFactoryDefaults = () => {
    setProducts([]);
    setMachines([]);
    setSuppliers([]);
    setMovements([]);
    setMaintenanceLogs([]);
    setWarehouses(mockWarehouses);
    setDocuments([]);
    setSelectedWarehouseId('all');
    setCurrentLanguage('tr');
    setCurrentTheme('light');
    setCurrentRole('Yönetici');
    
    // Clear state storage
    localStorage.removeItem('depo_products2026');
    localStorage.removeItem('depo_machines2026');
    localStorage.removeItem('depo_suppliers2026');
    localStorage.removeItem('depo_movements2026');
    localStorage.removeItem('depo_maintenance2026');
    localStorage.removeItem('depo_audit_logs2026');
    localStorage.removeItem('depo_warehouses2026');
    localStorage.removeItem('depo_documents2026');
    localStorage.removeItem('depo_lang2026');
    localStorage.removeItem('depo_theme2026');
    localStorage.removeItem('depo_role2026');
    localStorage.removeItem('depo_selected_wh2026');

    // Re-seed log
    const seedLog: SystemAuditLog = {
      id: `log-seed-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userId: 'system',
      userName: 'Sistem Sıfırlayıcı',
      userRole: 'Yönetici',
      action: 'Fabrika Ayarlarına Sıfırlandı',
      details: 'Sistem tüm kullanıcı kayıtlarından ve verilerinden arındırılarak ilk kurulum durumuna sıfırlandı.',
    };
    setAuditLogs([seedLog]);
  };

  const clearAllData = () => {
    setProducts([]);
    setMachines([]);
    setSuppliers([]);
    setMovements([]);
    setMaintenanceLogs([]);
    setDocuments([]);
    setSelectedWarehouseId('all');

    // Clear state storage
    localStorage.removeItem('depo_products2026');
    localStorage.removeItem('depo_machines2026');
    localStorage.removeItem('depo_suppliers2026');
    localStorage.removeItem('depo_movements2026');
    localStorage.removeItem('depo_maintenance2026');
    localStorage.removeItem('depo_documents2026');

    const seedLog: SystemAuditLog = {
      id: `log-clear-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userId: 'system',
      userName: 'Sistem Temizleyici',
      userRole: 'Yönetici',
      action: 'Tüm Veriler Temizlendi',
      details: 'Sistemdeki tüm malzeme kartları, makinalar, tedarikçiler, bakım planları, dökümanlar ve envanter hareketleri kalıcı olarak temizlendi.',
    };
    setAuditLogs([seedLog]);
  };

  // Excel importer simulation
  const importExcelProducts = (items: any[]) => {
    let importCount = 0;
    const newProds = items.map(item => {
      importCount++;
      const id = `prod-excel-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
      const newP: Product = {
        id,
        name: item.name || 'Bilinmeyen Excel Ürünü',
        code: item.code || `P-EX-${Math.floor(Math.random() * 10000)}`,
        barcode: item.barcode || Math.floor(Math.random() * 10000000000000).toString(),
        qrCode: `${item.code || 'EX'}-${item.brand || 'GEN'}`,
        brand: item.brand || 'Genel',
        model: item.model || 'Standart',
        oemCode: item.oemCode || '',
        manufacturer: item.manufacturer || item.brand || 'Bilinmeyen',
        supplierId: suppliers[0]?.id || 'sup-1',
        category: (item.category || 'Sarf Malzeme') as any,
        description: item.description || 'Excel üzerinden yüklenen ürün.',
        utility: item.utility || '',
        specs: item.specs || '',
        dimensions: item.dimensions || 'Standart',
        weight: item.weight || '0.5 kg',
        usageArea: item.usageArea || 'Genel Endüstriyel',
        currentQuantity: Number(item.currentQuantity) || 0,
        minStock: Number(item.minStock) || 5,
        criticalStock: Number(item.criticalStock) || 2,
        maxStock: Number(item.maxStock) || 100,
        unit: (item.unit || 'Adet') as any,
        location: {
          warehouse: item.warehouse || warehouses[0]?.name || 'Depo A (Merkez Şantiye)',
          aisle: item.aisle || 'A-Aralığı',
          shelf: item.shelf || 'Raf 1',
          bin: item.bin || 'Göz 1',
        },
        compatibleMachineIds: [],
        isDeleted: false,
      };
      return newP;
    });

    setProducts(prev => [...newProds, ...prev]);
    logSystemAction('Excel İçe Aktarımı Yapıldı', `Excel şablonu üzerinden ${importCount} adet yeni ürün kartı başarıyla tanımlandı.`);
  };

  const restoreSystemBackup = (backupStr: string): boolean => {
    try {
      const parsed = JSON.parse(backupStr);
      if (parsed.products) {
        setProducts(parsed.products);
        localStorage.setItem('depo_products2026', JSON.stringify(parsed.products));
      }
      if (parsed.machines) {
        setMachines(parsed.machines);
        localStorage.setItem('depo_machines2026', JSON.stringify(parsed.machines));
      }
      if (parsed.suppliers) {
        setSuppliers(parsed.suppliers);
        localStorage.setItem('depo_suppliers2026', JSON.stringify(parsed.suppliers));
      }
      if (parsed.movements) {
        setMovements(parsed.movements);
        localStorage.setItem('depo_movements2026', JSON.stringify(parsed.movements));
      }
      if (parsed.maintenanceLogs) {
        setMaintenanceLogs(parsed.maintenanceLogs);
        localStorage.setItem('depo_maintenance2026', JSON.stringify(parsed.maintenanceLogs));
      }
      if (parsed.warehouses) {
        setWarehouses(parsed.warehouses);
        localStorage.setItem('depo_warehouses2026', JSON.stringify(parsed.warehouses));
      }
      if (parsed.documents) {
        setDocuments(parsed.documents);
        localStorage.setItem('depo_documents2026', JSON.stringify(parsed.documents));
      }
      logSystemAction('Bulut Sürücüden Kurtarma', 'Sistem yedek belgeniz başarıyla geri yüklendi.');
      return true;
    } catch (e) {
      console.error('Yedek yükleme hatası:', e);
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        products,
        machines,
        suppliers,
        movements,
        maintenanceLogs,
        auditLogs,
        warehouses,
        documents,
        users: mockUsers,
        currentLanguage,
        currentTheme,
        currentRole,
        currentUser,
        selectedWarehouseId,
        t,
        setLanguage,
        setTheme,
        setRole,
        setSelectedWarehouseId: changeSelectedWarehouse,
        addProduct,
        editProduct,
        deleteProduct,
        restoreProduct,
        addMachine,
        editMachine,
        deleteMachine,
        restoreMachine,
        addSupplier,
        editSupplier,
        deleteSupplier,
        restoreSupplier,
        addStockMovement,
        addMaintenanceLog,
        updateMaintenanceStatus,
        addDocument,
        logSystemAction,
        triggerSystemBackup,
        restoreSystemBackup,
        triggerCloudSync,
        resetToFactoryDefaults,
        clearAllData,
        importExcelProducts,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
