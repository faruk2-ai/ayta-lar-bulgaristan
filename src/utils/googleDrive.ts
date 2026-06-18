/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GoogleDriveFile {
  id: string;
  name: string;
  createdTime: string;
  size?: string;
}

// Default fallback client ID for Google OAuth.
// Users can configure VITE_GOOGLE_CLIENT_ID or enter their own in the UI settings fallback.
const DEFAULT_CLIENT_ID = "912140680342-u4f56f4d8b9j2l8m3n8p9q0r.apps.googleusercontent.com"; // Placeholder

export const getClientId = (): string => {
  const localOverride = localStorage.getItem("depo_google_client_id");
  if (localOverride) return localOverride;
  const envVar = (import.meta as any).env ? (import.meta as any).env.VITE_GOOGLE_CLIENT_ID : undefined;
  if (envVar) return envVar;
  return DEFAULT_CLIENT_ID;
};

export const setCustomClientId = (clientId: string | null) => {
  if (clientId) {
    localStorage.setItem("depo_google_client_id", clientId);
  } else {
    localStorage.removeItem("depo_google_client_id");
  }
};

export const getRedirectUri = (): string => {
  return `${window.location.origin}/auth/callback`;
};

/**
 * Generates the Google OAuth authorization URL
 */
export const getGoogleAuthUrl = (): string => {
  const clientId = getClientId();
  const redirectUri = encodeURIComponent(getRedirectUri());
  const scope = encodeURIComponent("https://www.googleapis.com/auth/drive.file");
  const responseType = "token"; // Implicit flow
  
  return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=${responseType}&scope=${scope}`;
};

/**
 * Lists the JSON backups from Google Drive (files containing depostok_backup_* and MIME JSON)
 */
export const listDriveBackups = async (token: string): Promise<GoogleDriveFile[]> => {
  try {
    const q = encodeURIComponent("name contains 'depostok_backup_' and mimeType = 'application/json' and trashed = false");
    const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,createdTime,size)&orderBy=createdTime+desc`;
    
    const response = await fetch(url, {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error("UNAUTHORIZED");
      }
      const errText = await response.text();
      throw new Error(`Google Drive API Hatası: ${errText}`);
    }
    
    const data = await response.json();
    return data.files || [];
  } catch (error) {
    console.error("listDriveBackups error:", error);
    throw error;
  }
};

/**
 * Uploads a backup to Google Drive using a multipart request
 */
export const uploadBackupToDrive = async (
  token: string, 
  backupContent: string, 
  fileName: string
): Promise<GoogleDriveFile> => {
  try {
    const metadata = {
      name: fileName,
      mimeType: "application/json",
      description: "DEPO PRO Sistem Otomatik Yedekleme"
    };
    
    const boundary = "depo_pro_upload_boundary_xxxx";
    const delimiter = `\r\n--${boundary}\r\n`;
    const closeDelim = `\r\n--${boundary}--`;
    
    const body = 
      delimiter + 
      "Content-Type: application/json; charset=UTF-8\r\n\r\n" + 
      JSON.stringify(metadata) + 
      delimiter + 
      "Content-Type: application/json\r\n\r\n" + 
      backupContent + 
      closeDelim;
      
    const url = "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,createdTime,size";
    
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": `multipart/related; boundary=${boundary}`
      },
      body: body
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error("UNAUTHORIZED");
      }
      const errText = await response.text();
      throw new Error(`Upload error: ${errText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error("uploadBackupToDrive error:", error);
    throw error;
  }
};

/**
 * Downloads backup file content
 */
export const downloadBackupFromDrive = async (token: string, fileId: string): Promise<string> => {
  try {
    const url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
    
    const response = await fetch(url, {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error("UNAUTHORIZED");
      }
      const errText = await response.text();
      throw new Error(`Download error: ${errText}`);
    }
    
    return await response.text();
  } catch (error) {
    console.error("downloadBackupFromDrive error:", error);
    throw error;
  }
};

/**
 * Deletes a backup file from Google Drive
 */
export const deleteBackupFromDrive = async (token: string, fileId: string): Promise<boolean> => {
  try {
    const url = `https://www.googleapis.com/drive/v3/files/${fileId}`;
    
    const response = await fetch(url, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error("UNAUTHORIZED");
      }
      const errText = await response.text();
      throw new Error(`Delete error: ${errText}`);
    }
    
    return true;
  } catch (error) {
    console.error("deleteBackupFromDrive error:", error);
    throw error;
  }
};
