/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Yönetici' | 'Muhasebe' | 'Satın Alma' | 'Depo Sorumlusu' | 'Şantiye Şefi' | 'Operatör';

export interface AppUser {
  id: string;
  name: string;
  role: UserRole;
  email: string;
}

export interface LocationInfo {
  warehouse: string;
  aisle: string; // Koridor
  shelf: string; // Raf
  bin: string; // Bölme / Göz
}

export interface DocumentInfo {
  id: string;
  name: string;
  type: 'Fatura' | 'İrsaliye' | 'Garanti Belgesi' | 'Teknik Çizim' | 'Kullanım Kılavuzu' | 'Ruhsat' | 'Lisans' | 'Diğer';
  fileName: string;
  fileSize: string;
  uploadDate: string;
  uploadedBy: string;
  content?: string; // Base64 data or mock url
}

export interface Product {
  id: string;
  name: string;
  code: string;
  barcode: string;
  qrCode: string;
  brand: string;
  model: string;
  oemCode?: string;
  manufacturer: string;
  supplierId: string;
  category: 'Filtre' | 'Yağ' | 'Rulman' | 'Elektrik' | 'Hidrolik' | 'Lastik' | 'Civata ve Bağlantı' | 'Yedek Parça' | 'Sarf Malzeme' | 'Diğer';
  
  // Technical details
  description: string;
  utility: string; // Ne işe yarar
  specs: string; // Teknik özellikler
  dimensions: string; // Ölçü
  weight: string; // Ağırlık
  usageArea: string; // Kullanım alanı

  // Stock details
  currentQuantity: number;
  minStock: number;
  criticalStock: number;
  maxStock: number;
  unit: 'Adet' | 'Litre' | 'Set' | 'Kg' | 'Metre';
  expiryDate?: string; // Son kullanım tarihi

  // Location details
  location: LocationInfo;
  
  // Relations
  compatibleMachineIds: string[]; // Hangi makinalarda kullanılıyor
  
  isDeleted?: boolean;
  deletedAt?: string;
}

export interface Machine {
  id: string;
  name: string;
  code: string;
  brand: string;
  model: string;
  serialNumber: string;
  productionYear: number;
  purchaseDate: string;
  workingHours: number;
  location: string;
  photoUrl: string;
  
  isDeleted?: boolean;
  deletedAt?: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  type: 'GİRİŞ' | 'ÇIKIŞ';
  quantity: number;
  date: string;
  time: string;
  
  // Entry specific fields
  waybillNumber?: string; // İrsaliye no
  invoiceNumber?: string; // Fatura no
  supplierId?: string;
  deliveredBy?: string; // Teslim eden
  receivedBy?: string; // Teslim alan
  unitPrice?: number;
  totalPrice?: number;
  taxRate?: number; // KDV %
  
  // Exit specific fields
  receiverBy?: string; // Alan kişi
  approvedBy?: string; // Onaylayan kişi
  purpose?: string; // Kullanım amacı
  machineId?: string; // Kullanıldığı makina
  projectName?: string; // Kullanıldığı proje
  
  // Attached document ID
  documentId?: string;
}

export interface Supplier {
  id: string;
  name: string;
  taxNumber: string; // Vergi no
  phone: string;
  email: string;
  address: string;
  contactPerson: string; // Yetkili kişi
  isDeleted?: boolean;
  deletedAt?: string;
}

export interface MaintenanceLog {
  id: string;
  machineId: string;
  type: 'Yağ Değişimi' | 'Filtre Değişimi' | 'Lastik Değişimi' | 'Periyodik Bakım' | 'Arıza Tamiri' | 'Diğer';
  date: string;
  workingHourAtMaintenance: number;
  performedBy: string;
  cost: number;
  description: string;
  nextMaintenanceHours?: number; // Gelecek bakım saati
  nextMaintenanceDate?: string; // Gelecek bakım tarihi
  status: 'Tamamlandı' | 'Bekliyor' | 'Gecikti';
}

export interface SystemAuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string; // e.g. "Ürün Eklendi", "Stok Çıkışı Yapıldı", "Yedekle yüklendi"
  details: string;
}

export interface Warehouse {
  id: string;
  name: string;
  location: string;
}

export interface Translation {
  // Common UI
  dashboard: string;
  products: string;
  machines: string;
  suppliers: string;
  stockTransactions: string;
  maintenance: string;
  auditLogs: string;
  recycleBin: string;
  settings: string;
  search: string;
  languages: string;
  theme: string;
  role: string;
  add: string;
  edit: string;
  delete: string;
  save: string;
  cancel: string;
  restore: string;
  actions: string;
  status: string;
  searchPlaceholder: string;
  all: string;
  yes: string;
  no: string;

  // Language & Multi-warehouse
  warehouse: string;
  multiWarehouse: string;
  turkish: string;
  bulgarian: string;
  darkMode: string;
  lightMode: string;

  // Stock specifics
  stockIn: string;
  stockOut: string;
  currentQuantity: string;
  currentStock: string;
  minStock: string;
  criticalStock: string;
  maxStock: string;
  location: string;
  aisle: string;
  shelf: string;
  bin: string;
  oemCode: string;
  barcode: string;
  qrCode: string;

  // Alerts & Notifications
  criticalStockAlert: string;
  maintenanceAlert: string;
  backupSuccess: string;
  cloudSyncSuccess: string;
  noData: string;

  // Machine specs
  workingHours: string;
  serialNum: string;
  prodYear: string;
  purchaseDate: string;
  
  // Supplier details
  supplier: string;
  taxNum: string;
  spentAmount: string;
  personInCharge: string;
}
