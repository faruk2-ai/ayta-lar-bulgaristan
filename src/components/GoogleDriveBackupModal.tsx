/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  X, 
  Cloud, 
  CloudOff, 
  Database, 
  Check, 
  AlertCircle, 
  RefreshCw, 
  Trash2, 
  Download, 
  Upload, 
  LogOut, 
  Key, 
  HelpCircle,
  FileJson
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { 
  getGoogleAuthUrl, 
  getClientId, 
  setCustomClientId, 
  listDriveBackups, 
  uploadBackupToDrive, 
  downloadBackupFromDrive, 
  deleteBackupFromDrive,
  GoogleDriveFile
} from '../utils/googleDrive';

interface GoogleDriveBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function GoogleDriveBackupModal({ isOpen, onClose }: GoogleDriveBackupModalProps) {
  const { triggerSystemBackup, restoreSystemBackup, logSystemAction } = useApp();
  
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('gdrive_access_token'));
  const [customClientId, setCustomClientIdState] = useState(() => getClientId());
  const [showConfig, setShowConfig] = useState(false);
  
  const [backups, setBackups] = useState<GoogleDriveFile[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null); // 'upload', 'restore-id', 'delete-id'
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showHelper, setShowHelper] = useState(false);

  useEffect(() => {
    // Listen for OAuth message from index.html callback popup redirect
    const handleOAuthMessage = (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
        return;
      }
      
      if (event.data?.type === 'GOOGLE_OAUTH_SUCCESS') {
        const receivedToken = event.data.token;
        setToken(receivedToken);
        localStorage.setItem('gdrive_access_token', receivedToken);
        setErrorMsg(null);
        setSuccessMsg("Google Drive bağlantısı başarıyla kuruldu!");
        logSystemAction("Google Drive Bağlandı", "Google bulut sürücü yedekleme entegrasyonu doğrulandı.");
        
        // Auto fetch backups list
        fetchBackups(receivedToken);
      } else if (event.data?.type === 'GOOGLE_OAUTH_FAILURE') {
        setErrorMsg(`OAuth bağlantısı başarısız oldu: ${event.data.error}`);
      }
    };

    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, []);

  // Fetch list when token is available
  useEffect(() => {
    if (isOpen && token) {
      fetchBackups(token);
    }
  }, [isOpen, token]);

  const fetchBackups = async (authToken: string) => {
    setLoadingList(true);
    setErrorMsg(null);
    try {
      const list = await listDriveBackups(authToken);
      setBackups(list);
    } catch (err: any) {
      if (err.message === "UNAUTHORIZED") {
        handleLogout();
        setErrorMsg("Bağlantı süreniz dolmuş, lütfen tekrar bağlanın.");
      } else {
        setErrorMsg("Buluttaki yedek listesi alınamadı. Entegrasyon ayarları hatalı olabilir.");
      }
    } finally {
      setLoadingList(false);
    }
  };

  const handleConnect = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    
    // Explicitly update internal Client ID storage if modified before auth
    setCustomClientId(customClientId);
    
    const authUrl = getGoogleAuthUrl();
    const width = 600;
    const height = 700;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    
    const oauthWindow = window.open(
      authUrl,
      'google_oauth_popup',
      `width=${width},height=${height},top=${top},left=${left},scrollbars=yes`
    );
    
    if (!oauthWindow) {
      setErrorMsg("Açılır pencere engelleyici aktif! Lütfen Google ile giriş yapabilmek için pencerelere izin verin.");
    }
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('gdrive_access_token');
    setBackups([]);
    setSuccessMsg(null);
    logSystemAction("Google Drive Bağlantısı Kesildi", "Kullanıcı bulut sürücü oturumunu sonlandırdı.");
  };

  const handleCreateBackup = async () => {
    if (!token) return;
    setActionLoading('upload');
    setErrorMsg(null);
    setSuccessMsg(null);
    
    try {
      const backupData = triggerSystemBackup();
      const dateStr = new Date().toISOString()
        .replace(/T/, '_')
        .replace(/\..+/, '')
        .replace(/:/g, '-');
      const fileName = `depostok_backup_${dateStr}.json`;
      
      const response = await uploadBackupToDrive(token, backupData, fileName);
      setSuccessMsg(`"${response.name}" başarıyla Google Drive hesabınıza yedeklendi!`);
      logSystemAction("Drive Yedekleme Yapıldı", `Sistem veritabanı "${response.name}" olarak Google Drive ortamına kaydedildi.`);
      
      // Refresh list
      fetchBackups(token);
    } catch (err: any) {
      if (err.message === "UNAUTHORIZED") {
        handleLogout();
        setErrorMsg("Bağlantı süreniz dolmuş, lütfen tekrar bağlanın.");
      } else {
        setErrorMsg("Yedek yükleme başarısız oldu. Lütfen tekrar deneyin.");
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleRestoreBackup = async (fileId: string, fileName: string) => {
    if (!token) return;
    const accept = window.confirm(`DİKKAT: "${fileName}" yedek içeriğini yüklemek üzeresiniz.\nBu işlem cihazınızdaki mevcut verileri tamamen silecek ve bu yedeğe döndürecektir. Devam etmek istiyor musunuz?`);
    if (!accept) return;

    setActionLoading(`restore-${fileId}`);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const backupContent = await downloadBackupFromDrive(token, fileId);
      const success = restoreSystemBackup(backupContent);
      
      if (success) {
        setSuccessMsg("Veritabanı bulut yedeğinden başarıyla geri yüklendi!");
        logSystemAction("Yedekten Geri Yükleme", `Sistem Drive üzerinden alınan "${fileName}" yedeği ile başarıyla güncellendi.`);
      } else {
        setErrorMsg("Yedek içeriği çözümlenemedi veya hatalı.");
      }
    } catch (err: any) {
      if (err.message === "UNAUTHORIZED") {
        handleLogout();
        setErrorMsg("Bağlantı süreniz geçmiş, lütfen tekrar bağlanın.");
      } else {
        setErrorMsg("Bulut yedeği indirilemedi.");
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteBackup = async (fileId: string, fileName: string) => {
    if (!token) return;
    const accept = window.confirm(`"${fileName}" yedekleme dosyasını Google Drive hesabınızdan kalıcı olarak silmek istiyor musunuz?`);
    if (!accept) return;

    setActionLoading(`delete-${fileId}`);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await deleteBackupFromDrive(token, fileId);
      setSuccessMsg("Yedek dosyası Google Drive'dan başarıyla silindi.");
      logSystemAction("Drive Yedek Silme", `Buluttaki "${fileName}" adlı yedekleme dosyası silindi.`);
      fetchBackups(token);
    } catch (err: any) {
      if (err.message === "UNAUTHORIZED") {
        handleLogout();
        setErrorMsg("Bağlantı süreniz dolmuş.");
      } else {
        setErrorMsg("Yedek dosyası silinirken bir sorun oluştu.");
      }
    } finally {
      setActionLoading(null);
    }
  };

  const saveConfig = () => {
    setCustomClientId(customClientId);
    setShowConfig(false);
    setSuccessMsg("Entegrasyon Client ID başarıyla kaydedildi.");
  };

  const resetConfigToDefault = () => {
    localStorage.removeItem("depo_google_client_id");
    setCustomClientIdState(getClientId());
    setShowConfig(false);
    setSuccessMsg("Entegrasyon varsayılan ayarlara döndürüldü.");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col max-h-[85vh] overflow-hidden">
        
        {/* HEADER */}
        <div className="p-4 border-b border-slate-155 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded">
              <Cloud size={18} />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">Google Drive Bulut Entegrasyonu</h2>
              <span className="text-[10px] text-slate-400 font-medium block">Google Drive ve Kişisel Envanter Yedekleme</span>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* BODY */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          
          {/* Notifications */}
          {errorMsg && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-100 dark:border-red-900 rounded-lg flex items-center gap-2 text-xs">
              <AlertCircle size={15} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 border border-green-100 dark:border-green-900 rounded-lg flex items-center gap-2 text-xs">
              <Check size={15} className="shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* CONNECTION STATE */}
          {!token ? (
            <div className="space-y-4 py-3">
              <div className="text-center space-y-2">
                <div className="inline-flex p-4 bg-slate-50 dark:bg-slate-800 rounded-full text-slate-400 dark:text-slate-500 mb-2">
                  <CloudOff size={32} />
                </div>
                <h3 className="text-xs font-bold text-slate-700 dark:text-white">Bulut Bağlantısı Bulunmuyor</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Depo kayıtlarınızı, makinaları, yetkilileri ve tüm sistemi Google Drive hesabınıza güvenle yedekleyebilir; istediğiniz an tek tıkla geri dönerek verilerinizi kurtarabilirsiniz.
                </p>
              </div>

              {/* ACTION: Connect */}
              <div className="flex flex-col items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleConnect}
                  className="flex items-center justify-center gap-3 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded shadow-md hover:shadow-lg transition-all cursor-pointer w-full max-w-xs"
                >
                  <Upload size={14} />
                  <span>Google Hesabını Bağla</span>
                </button>
                
                <button
                  onClick={() => setShowConfig(!showConfig)}
                  className="text-[10px] text-slate-400 hover:text-blue-500 dark:text-slate-500 dark:hover:text-blue-400 font-semibold flex items-center gap-1 transition-all"
                >
                  <Key size={11} />
                  <span>Özel Google Client ID Yapılandır</span>
                </button>
              </div>

              {/* Developer / Custom OAuth Config Panel */}
              {showConfig && (
                <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded border border-slate-100 dark:border-slate-800 space-y-3 animate-fade-in">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold text-slate-600 dark:text-slate-350 uppercase">Google Client ID Ayarları</label>
                    <button 
                      onClick={() => setShowHelper(!showHelper)}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    >
                      <HelpCircle size={13} />
                    </button>
                  </div>
                  
                  {showHelper && (
                    <div className="p-2 bg-blue-50/50 dark:bg-blue-950/20 text-slate-600 dark:text-slate-400 text-[10px] leading-relaxed rounded border border-blue-100/55 dark:border-blue-900/40 space-y-1">
                      <p className="font-bold">Kurulum Adımları:</p>
                      <ul className="list-disc list-inside space-y-0.5">
                        <li>Google Cloud Console (console.cloud.google.com) adresine gidin.</li>
                        <li>OAuth 2.0 İstemci Kimliği (Web uygulaması) oluşturun.</li>
                        <li>Yetkilendirilmiş Yönlendirme URI'si olarak buradaki adresi ekleyin:</li>
                        <li className="font-mono bg-white dark:bg-slate-900 p-0.5 mt-0.5 select-all overflow-x-auto block">
                          {window.location.origin}/auth/callback
                        </li>
                      </ul>
                    </div>
                  )}

                  <input
                    type="text"
                    value={customClientId}
                    onChange={(e) => setCustomClientIdState(e.target.value)}
                    placeholder="Örn: XXXXXX.apps.googleusercontent.com"
                    className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded font-mono text-[10px] text-slate-700 dark:text-slate-300 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />

                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={resetConfigToDefault}
                      className="px-3 py-1 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-[10px] rounded"
                    >
                      Varsayılana Dön
                    </button>
                    <button
                      onClick={saveConfig}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] rounded"
                    >
                      Ayarı Kaydet
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4 py-1">
              
              {/* CONNECTED USER INFO */}
              <div className="p-3 bg-blue-50/40 dark:bg-slate-800 border border-blue-55 dark:border-slate-800/80 rounded flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-extrabold text-xs">
                    GP
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-white">Google Bulut Yedekleme Aktif</h4>
                    <span className="text-[10px] text-slate-400 font-medium block">Google Drive ve Envanter Hub Bağlantısı</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-1 px-2.5 hover:bg-red-50 dark:hover:bg-red-950 text-red-500 text-[10px] font-bold rounded flex items-center gap-1 transition-all cursor-pointer border border-transparent hover:border-red-100"
                >
                  <LogOut size={11} />
                  <span>Kes</span>
                </button>
              </div>

              {/* CORE ZONE ACTIONS */}
              <div className="space-y-1">
                <div className="flex justify-between items-center pb-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Hızlı İşlemler</span>
                </div>
                
                <button
                  onClick={handleCreateBackup}
                  disabled={actionLoading !== null}
                  className="w-full p-4 bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-slate-150 dark:border-slate-800 text-left rounded-lg flex justify-between items-center transition-all disabled:opacity-50"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                      <Database size={16} />
                    </div>
                    <div>
                      <strong className="text-xs font-bold text-slate-700 dark:text-white block">Şimdi Yeni Yedek Gönder</strong>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Tüm yerel veritabanınızı şu anki haliyle Google Drive sunucusuna yükleyin.</span>
                    </div>
                  </div>
                  {actionLoading === 'upload' ? (
                    <RefreshCw size={14} className="animate-spin text-blue-650" />
                  ) : (
                    <Upload size={14} className="text-slate-400" />
                  )}
                </button>
              </div>

              {/* DRIVE BACKUPS LIST */}
              <div className="space-y-2">
                <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1.5">
                    <FileJson size={10} />
                    <span>Google Drive'daki Yedekleriniz({backups.length})</span>
                  </span>
                  <button 
                    onClick={() => fetchBackups(token)} 
                    disabled={loadingList}
                    className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-slate-650 transition-all"
                  >
                    <RefreshCw size={11} className={loadingList ? "animate-spin text-blue-600" : ""} />
                  </button>
                </div>

                {loadingList ? (
                  <div className="py-8 text-center text-xs text-slate-400 animate-pulse">
                    Buluttaki yedek dosyaları sorgulanıyor...
                  </div>
                ) : backups.length === 0 ? (
                  <div className="py-6 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded bg-slate-50/20 text-center text-xs text-slate-400">
                    Önceki bulut yedeği bulunamadı. Yeni bir yedek göndererek başlayın.
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                    {backups.map((bk) => {
                      const sizeKb = bk.size ? (parseInt(bk.size) / 1024).toFixed(1) : 'Bilinmeyen';
                      const isRestoring = actionLoading === `restore-${bk.id}`;
                      const isDeleting = actionLoading === `delete-${bk.id}`;
                      
                      return (
                        <div key={bk.id} className="p-3 bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded flex justify-between items-center transition-all">
                          <div className="min-w-0 flex-1">
                            <strong className="text-xs font-bold text-slate-700 dark:text-slate-200 block truncate">{bk.name}</strong>
                            <span className="text-[9px] text-slate-400 font-mono block mt-0.5">
                              Tarih: {new Date(bk.createdTime).toLocaleString("tr-TR")} • Boyut: {sizeKb} KB
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 ml-2">
                            <button
                              onClick={() => handleRestoreBackup(bk.id, bk.name)}
                              disabled={actionLoading !== null}
                              title="Geri Yükle"
                              className="p-1 px-1.5 bg-green-50 dark:bg-green-950 hover:bg-green-100 text-green-600 dark:text-green-400 text-[10px] font-bold rounded flex items-center gap-1 border border-green-100 dark:border-green-800 select-none disabled:opacity-50"
                            >
                              {isRestoring ? (
                                <RefreshCw size={11} className="animate-spin" />
                              ) : (
                                <Download size={11} />
                              )}
                              <span>Kurtar</span>
                            </button>

                            <button
                              onClick={() => handleDeleteBackup(bk.id, bk.name)}
                              disabled={actionLoading !== null}
                              title="Sil"
                              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded transition-all disabled:opacity-50"
                            >
                              {isDeleting ? (
                                <RefreshCw size={11} className="animate-spin text-red-500" />
                              ) : (
                                <Trash2 size={11} />
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

        {/* FOOTER */}
        <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 text-right">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded"
          >
            Kapat
          </button>
        </div>

      </div>
    </div>
  );
}
