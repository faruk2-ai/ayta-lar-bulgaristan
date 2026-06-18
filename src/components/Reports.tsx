/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import { 
  BarChart as RechartsBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  CartesianGrid
} from 'recharts';
import { 
  FileSpreadsheet, 
  FileDown, 
  Upload, 
  TrendingUp, 
  AlertTriangle, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Boxes, 
  DollarSign, 
  Truck, 
  Check, 
  Wrench 
} from 'lucide-react';
import { motion } from 'motion/react';

export default function Reports() {
  const { 
    products, 
    machines, 
    suppliers, 
    movements, 
    importExcelProducts, 
    t 
  } = useApp();

  const [activeReportTab, setActiveReportTab] = useState<'STOK' | 'MALİYET' | 'HIZ' | 'EXCEL_IMPORT'>('STOK');
  const [excelUploaded, setExcelUploaded] = useState(false);
  const [excelFileName, setExcelFileName] = useState('');

  const activeProducts = products.filter(p => !p.isDeleted);
  const activeMachines = machines.filter(m => !m.isDeleted);
  const activeSuppliers = suppliers.filter(s => !s.isDeleted);

  // 1. Kritik stok listesi
  const criticalStockList = activeProducts.filter(p => p.currentQuantity <= p.criticalStock);

  // 2. Makina bazlı tüketim maliyeti
  const machineConsumption = activeMachines.map(m => {
    const exitsForMachine = movements.filter(mov => mov.type === 'ÇIKIŞ' && mov.machineId === m.id);
    const costValue = exitsForMachine.reduce((sum, mov) => {
      const prod = activeProducts.find(p => p.id === mov.productId);
      const latestIn = movements.find(inbound => inbound.productId === mov.productId && inbound.type === 'GİRİŞ');
      const unitValue = latestIn?.unitPrice || 150; // default cost fallback
      return sum + (mov.quantity * unitValue);
    }, 0);

    return {
      machineName: m.name,
      maliyet: costValue,
    };
  }).filter(item => item.maliyet > 0);

  // 3. Firma bazlı satın alma
  const supplierPurchases = activeSuppliers.map(s => {
    const entries = movements.filter(mov => mov.type === 'GİRİŞ' && mov.supplierId === s.id);
    const totalSpent = entries.reduce((sum, mov) => sum + (mov.totalPrice || 0), 0);
    return {
      supplierName: s.name,
      spent: totalSpent
    };
  }).filter(item => item.spent > 0);

  // 4. Parça kullanım hızları (Most / Least used)
  const partVelocity = activeProducts.map(p => {
    const exits = movements.filter(mov => mov.type === 'ÇIKIŞ' && mov.productId === p.id);
    const totOut = exits.reduce((sum, mov) => sum + mov.quantity, 0);
    return {
      partName: p.name,
      code: p.code,
      outQuantity: totOut
    };
  }).sort((a,b) => b.outQuantity - a.outQuantity);

  const mostUsedParts = partVelocity.filter(item => item.outQuantity > 0).slice(0, 5);
  const leastUsedParts = partVelocity.filter(item => item.outQuantity === 0).slice(0, 5);

  // 5. Aylık Maliyet Dökümü curve (Simulated billing months)
  const monthlyCosts = [
    { ay: 'Ocak', Alis: 45000, Tuketim: 28000 },
    { ay: 'Şubat', Alis: 120000, Tuketim: 65000 },
    { ay: 'Mart', Alis: 85000, Tuketim: 92000 },
    { ay: 'Nisan', Alis: 95000, Tuketim: 54000 },
    { ay: 'Mayıs', Alis: 145000, Tuketim: 78000 },
    { ay: 'Haziran', Alis: 172900, Tuketim: 93400 },
  ];

  // Simulated Excel Download exporter
  const downloadCsvReport = (reportType: string) => {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (reportType === 'kritik_stok') {
      csvContent += "Urun Adi,Urun Kodu,Mevcut Miktar,Kritik Limit,Fiziksel Lokasyon\n";
      criticalStockList.forEach(p => {
        csvContent += `"${p.name}","${p.code}",${p.currentQuantity},${p.criticalStock},"${p.location.warehouse} ${p.location.shelf}"\n`;
      });
    } else if (reportType === 'makina_maliyet') {
      csvContent += "Is Makinasi,Toplam Sarf Maliyeti (TL)\n";
      machineConsumption.forEach(m => {
        csvContent += `"${m.machineName}",${m.maliyet}\n`;
      });
    } else {
      csvContent += "Urun Adi,Urun Kodu,Toplam Sarf Cikisi\n";
      partVelocity.forEach(p => {
        csvContent += `"${p.partName}","${p.code}",${p.outQuantity}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `depo_raporu_${reportType}_2026.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // Simulate Excel uploaded file and trigger import
  const handleMockExcelImport = () => {
    setExcelUploaded(true);
    setExcelFileName('merkez_depo_guncel_envanter_sablonu.xlsx');

    // Trigger state import with premium mock data
    setTimeout(() => {
      importExcelProducts([
        {
          name: 'Pnömatik Solenoid Valf 5/2',
          code: 'P-PNE-099',
          barcode: '8680129381029',
          brand: 'Festo',
          model: 'VUVS-L20',
          category: 'Elektrik',
          currentQuantity: 25,
          minStock: 8,
          criticalStock: 3,
          maxStock: 50,
          unit: 'Adet',
          warehouse: 'Depo B (Kuzey Tüneli)',
          aisle: 'E-Rafı',
          shelf: 'Göz 4'
        },
        {
          name: 'Ağır Hizmet Hidrolik Hortum R2AT',
          code: 'P-HYD-505',
          barcode: '8692810293102',
          brand: 'Manuli',
          model: 'R2AT 1/2 inç',
          category: 'Hidrolik',
          currentQuantity: 80,
          minStock: 30,
          criticalStock: 15,
          maxStock: 200,
          unit: 'Metre',
          warehouse: 'Depo A (Merkez Şantiye)',
          aisle: 'H-Rafı',
          shelf: 'Palet 5'
        }
      ]);
    }, 1200);
  };

  return (
    <div className="space-y-6" id="reports-workspace">
      {/* Tab Segment Selector */}
      <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-wrap gap-2 justify-between items-center">
        <div className="flex bg-slate-100 dark:bg-slate-900/60 p-1 rounded-xl text-xs font-semibold gap-1">
          <button
            onClick={() => setActiveReportTab('STOK')}
            className={`px-4 py-2.5 rounded-lg transition-all flex items-center gap-1.5 ${
              activeReportTab === 'STOK'
                ? 'bg-white dark:bg-slate-800 text-teal-605 shadow-sm font-black'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Boxes size={14} />
            <span>Stok ve Kritik Sınırlar</span>
          </button>

          <button
            onClick={() => setActiveReportTab('MALİYET')}
            className={`px-4 py-2.5 rounded-lg transition-all flex items-center gap-1.5 ${
              activeReportTab === 'MALİYET'
                ? 'bg-white dark:bg-slate-800 text-teal-605 shadow-sm font-black'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-205'
            }`}
          >
            <DollarSign size={14} />
            <span>Maliye ve Firma Kazançları</span>
          </button>

          <button
            onClick={() => setActiveReportTab('HIZ')}
            className={`px-4 py-2.5 rounded-lg transition-all flex items-center gap-1.5 ${
              activeReportTab === 'HIZ'
                ? 'bg-white dark:bg-slate-800 text-teal-650 shadow-sm font-black'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-205'
            }`}
          >
            <TrendingUp size={14} />
            <span>Parça Tüketim Hız Analizi</span>
          </button>

          <button
            onClick={() => setActiveReportTab('EXCEL_IMPORT')}
            className={`px-4 py-2.5 rounded-lg transition-all flex items-center gap-1.5 ${
              activeReportTab === 'EXCEL_IMPORT'
                ? 'bg-white dark:bg-slate-800 text-teal-650 shadow-sm font-black'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-205'
            }`}
          >
            <FileSpreadsheet size={14} />
            <span>Excel İçe Aktar</span>
          </button>
        </div>

        <button
          onClick={() => window.print()}
          className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 border border-slate-205 dark:border-slate-700/60 rounded-xl text-xs font-bold text-slate-650 dark:text-slate-350 flex items-center gap-1"
        >
          <FileDown size={14} />
          <span>Raporu PDF / Yazıcıya Gönder</span>
        </button>
      </div>

      {/* DYNAMIC CONTENT PANELS */}
      {activeReportTab === 'STOK' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sol: Kritik stok listesi ve CSV aktarım */}
          <div className="lg:col-span-1 bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-750 dark:text-slate-200">Kritik Stok Uyarısı Veren Ürünler</h4>
                <button
                  onClick={() => downloadCsvReport('kritik_stok')}
                  className="text-[11px] font-bold text-teal-600 hover:underline flex items-center gap-0.5"
                >
                  <FileSpreadsheet size={12} />
                  <span>Excel (CSV) İndir</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Stok adeti güvenli eşiklerin altına inmiş ve acil sipariş beklenen malzemeler</p>

              <div className="space-y-2 mt-4 max-h-96 overflow-y-auto pr-1">
                {criticalStockList.length > 0 ? (
                  criticalStockList.map(p => (
                    <div key={p.id} className="p-3 bg-red-50/40 dark:bg-red-950/20 border border-red-100/60 dark:border-red-900/40 rounded-xl flex items-center justify-between gap-3 text-xs">
                      <div>
                        <strong className="text-slate-800 dark:text-slate-200 block">{p.name}</strong>
                        <span className="text-[10px] text-slate-450 font-mono mt-0.5">{p.code} • {p.location.warehouse}</span>
                      </div>
                      <span className="text-[11px] font-black bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-300 px-2 py-0.5 rounded-full">
                        {p.currentQuantity} / {p.criticalStock}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic py-6 text-center">Tebrikler! Kritik limit altında malzeme bulunmuyor.</p>
                )}
              </div>
            </div>
            
            <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl text-[11px] text-slate-500 leading-relaxed font-semibold flex items-center gap-2">
              <AlertTriangle size={15} className="text-amber-500" />
              <span>Buradaki ürünleri satın alma listenize ("Tedarikçi siparişleri") hızlıca aktararak tedariğe başlayabilirsiniz.</span>
            </div>
          </div>

          {/* Sağ: İstatistik dökümleri */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-105 dark:border-slate-700 shadow-sm space-y-6">
            <div>
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-755 dark:text-slate-200">Giriş ve Çıkış Hacim Dağılımı</h4>
              <p className="text-[11px] text-slate-400 mt-1">Aylık bazda depolara gelen (Giriş) ve sahaya çıkan (Sarf) toplam malzeme grafiği</p>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyCosts} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="ay" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#f1f5f9', fontSize: '11px' }} />
                  <Legend />
                  <Line type="monotone" dataKey="Alis" stroke="#0f766e" strokeWidth={2} name="Alınan Mal Kabul (TL)" />
                  <Line type="monotone" dataKey="Tuketim" stroke="#ea580c" strokeWidth={2} name="Sahaya Çıkan Tüketim (TL)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeReportTab === 'MALİYET' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Makina bazlı tüketim listesi */}
          <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-200">Makina Bazlı Sarf Maliyetleri</h4>
                <p className="text-[11px] text-slate-400 mt-1">İş makinalarının depodan aldıkları parçalara göre biriken maliyet yükü</p>
              </div>
              <button
                onClick={() => downloadCsvReport('makina_maliyet')}
                className="text-xs font-bold text-teal-600 hover:underline flex items-center gap-0.5"
              >
                <FileSpreadsheet size={13} />
                <span>Tek Tıkla Excel Çıkar</span>
              </button>
            </div>

            <div className="h-64">
              {machineConsumption.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsBarChart data={machineConsumption} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                    <XAxis dataKey="machineName" stroke="#94a3b8" fontSize={10} />
                    <YAxis stroke="#94a3b8" fontSize={10} />
                    <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#f1f5f9', fontSize: '11px' }} />
                    <Bar dataKey="maliyet" fill="#e2e8f0" radius={[4, 4, 0, 0]} name="Toplam Sarfiyat (TL)">
                      {machineConsumption.map((entry, index) => (
                        <rect key={`rect-${index}`} fill={index % 2 === 0 ? '#0f766e' : '#0d9488'} />
                      ))}
                    </Bar>
                  </RechartsBarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">Yedek parça harcaması olan makina bulunmamaktadır.</div>
              )}
            </div>
          </div>

          {/* Firma bazlı harcama dağlımı */}
          <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700/80 shadow-sm space-y-4">
            <div>
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-200">Firma Bazlı Satın Alma / Alış Oranları</h4>
              <p className="text-[11px] text-slate-400 mt-1">Hangi tedarikçi firmaya bugüne kadar ne kadar fatura ödendiğinin kırılımı</p>
            </div>

            <div className="h-64">
              {supplierPurchases.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsBarChart data={supplierPurchases} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                    <XAxis dataKey="supplierName" stroke="#94a3b8" fontSize={10} />
                    <YAxis stroke="#94a3b8" fontSize={10} />
                    <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#f1f5f9', fontSize: '11px' }} />
                    <Bar dataKey="spent" fill="#0f766e" radius={[4, 4, 0, 0]} name="Fatura Ödemesi (TL)" />
                  </RechartsBarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">Kayıtlı fatura alımı bulunmamaktadır.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeReportTab === 'HIZ' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="velocity-report">
          {/* En çok kullanılan parçalar listesi */}
          <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-sm space-y-4">
            <div>
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-750 dark:text-slate-200 flex items-center gap-1">
                <ArrowUpRight className="text-emerald-500" size={14} />
                <span>En Çok Kullanılan / Hızlı Çıkan Parçalar</span>
              </h4>
              <p className="text-[11px] text-slate-400 mt-1">Sahadaki talebi en yüksek, turnover sürati en fırlak olan malzemeler</p>
            </div>

            <div className="space-y-2 mt-2">
              {mostUsedParts.length > 0 ? (
                mostUsedParts.map((p, idx) => (
                  <div key={p.partName} className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <span className="font-black text-slate-300 w-4 font-mono">#{idx+1}</span>
                      <div>
                        <strong>{p.partName}</strong>
                        <span className="text-[10px] text-slate-450 block font-mono">Kod: {p.code}</span>
                      </div>
                    </div>
                    <span className="font-bold text-teal-600 font-mono">
                      {p.outQuantity} Kez Kullanıldı
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic py-6 text-center">Çıkışı olan parça bulunmamaktadır.</p>
              )}
            </div>
          </div>

          {/* En az kullanılan parçalar listesi */}
          <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-sm space-y-4">
            <div>
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-750 dark:text-slate-200 flex items-center gap-1">
                <ArrowDownLeft className="text-slate-400" size={14} />
                <span>En Az Kullanılan / Durağan Parçalar</span>
              </h4>
              <p className="text-[11px] text-slate-400 mt-1">Raf ömrünü depoda geçiren ve stok azaltılması önerilen durağan ekipmanlar</p>
            </div>

            <div className="space-y-2 mt-2">
              {leastUsedParts.length > 0 ? (
                leastUsedParts.map((p, idx) => (
                  <div key={p.partName} className="p-3 bg-slate-55 dark:bg-slate-900 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <span className="font-black text-slate-300 w-4 font-mono">#{idx+1}</span>
                      <div>
                        <strong>{p.partName}</strong>
                        <span className="text-[10px] text-slate-450 block font-mono">Kod: {p.code}</span>
                      </div>
                    </div>
                    <span className="text-slate-400 font-semibold text-[10px]">Atıl Stok (Sıfır Çıkış)</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic py-6 text-center">Tüm parçalar sahada aktif olarak rol alıyor!</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* EXCEL IMPORT INTERACTIVE SIMULATION SECTION (Mandated in Section 16) */}
      {activeReportTab === 'EXCEL_IMPORT' && (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-sm space-y-6" id="excel-importer-panel">
          <div>
            <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-750 dark:text-slate-200 flex items-center gap-1">
              <FileSpreadsheet className="text-emerald-600" size={15} />
              <span>Sanal Excel ile Toplu Malzeme Kartı Yükleme (İçe Aktarma)</span>
            </h4>
            <p className="text-[11px] text-slate-400 mt-1">Elinizdeki XLS/XLSX listesini sisteme yükleyerek toplu ürün kartı ekleyin ve mevcut stok miktarlarını anında güncelleyin.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Step 1: Download Standard Template */}
            <div className="p-5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200/50 space-y-3 flex flex-col justify-between">
              <div className="space-y-1.5">
                <span className="px-2 py-0.5 bg-slate-200 dark:bg-slate-800 text-slate-600 rounded text-[9px] font-bold">AŞAMA 1</span>
                <h5 className="font-extrabold text-xs text-slate-850">Standart Şablona Sahip Olun</h5>
                <p className="text-[11px] text-slate-400 leading-relaxed">Sistemin tanıdığı excel sütun yapısına (name, code, barcode, brand, category, currentQuantity, warehouse vb.) sahip örnek XLS dosyasını indirin.</p>
              </div>
              <button
                onClick={() => {
                  const dataStr = "data:text/csv;charset=utf-8,name,code,barcode,brand,model,category,currentQuantity,minStock,criticalStock,maxStock,unit,warehouse,aisle,shelf,bin\nÖrnek Pnömatik Solenoid,P-PNE-099,8680129381029,Festo,VUVS-L20,Elektrik,25,8,3,50,Adet,Depo B,E-Rafı,Raf 2,Göz 4\nHidrolik Hortum R2AT,P-HYD-505,8692810293102,Manuli,R2AT,Hidrolik,80,30,15,200,Metre,Depo A,H-Rafı,Raf 1,Göz 1";
                  const downloadAnchor = document.createElement('a');
                  downloadAnchor.setAttribute("href", encodeURI(dataStr));
                  downloadAnchor.setAttribute("download", "excel_depo_toplu_yukleme_sablonu.csv");
                  document.body.appendChild(downloadAnchor);
                  downloadAnchor.click();
                  downloadAnchor.remove();
                }}
                className="w-full text-center py-2.5 bg-slate-200 hover:bg-slate-250 dark:bg-slate-700 hover:dark:bg-slate-650 rounded-xl text-slate-700 dark:text-slate-200 font-bold text-xs"
              >
                Uyumlu Örnek Şablonu İndir (.CSV / .XLSX)
              </button>
            </div>

            {/* Step 2: Select/Upload simulator */}
            <div className="p-5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200/50 space-y-3 flex flex-col justify-between md:col-span-2">
              <div className="space-y-1.5">
                <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded text-[9px] font-bold">AŞAMA 2</span>
                <h5 className="font-extrabold text-xs text-slate-850">Excel Dosyasını Yükleyin ve Onaylayın</h5>
                <p className="text-[11px] text-slate-400 leading-relaxed">Doldurduğunuz XLS Excel dosyasını seçerek "Toplu İçe Aktar" düğmesine tıklayın. Sistem anında 2 yeni ürün algılayıp dikey envantere ekleyecektir.</p>
              </div>

              {excelUploaded ? (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 rounded-xl flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300">
                  <div className="flex items-center gap-1.5">
                    <Check className="text-emerald-600 animate-bounce" size={16} />
                    <span><strong>{excelFileName}</strong> başarıyla çözümlendi! 2 yeni ürün kartı depolara işlendi.</span>
                  </div>
                  <button
                    onClick={() => { setExcelUploaded(false); setExcelFileName(''); }}
                    className="text-red-500 font-bold hover:underline"
                  >
                    Yeni Yükleme
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleMockExcelImport}
                  className="w-full text-center py-5 bg-teal-50 dark:bg-teal-950/20 hover:bg-teal-100/50 border-2 border-dashed border-teal-200 dark:border-teal-900 rounded-2xl text-teal-700 dark:text-teal-400 font-bold text-xs flex flex-col items-center gap-1.5"
                >
                  <Upload size={24} className="text-teal-500" />
                  <span>Sanal Excel Listesi Yükle (.xlsx, .csv)</span>
                  <span className="text-[10px] text-slate-400 font-medium">Test etmek amacıyla tıklayın (Sözde Festo valf ve hortum kabulleri ekler)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
