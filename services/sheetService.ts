// Constants
const DISCOVERY_DOC = 'https://sheets.googleapis.com/$discovery/rest?version=v4';
const SCOPES = 'https://www.googleapis.com/auth/spreadsheets';

// Types for Global Google Objects
declare global {
  interface Window {
    google: any;
    gapi: any;
  }
}

let tokenClient: any;
let gapiInited = false;
let gisInited = false;

export const initSheetService = async () => {
  if (gapiInited) return;
  
  await new Promise<void>((resolve, reject) => {
    if (window.gapi) {
      window.gapi.load('client', { callback: resolve, onerror: reject });
    } else {
      reject(new Error("Google API script not loaded"));
    }
  });
  
  await window.gapi.client.init({
    discoveryDocs: [DISCOVERY_DOC],
  });
  
  gapiInited = true;
};

export const initTokenClient = (clientId: string, callback: (resp: any) => void) => {
  if (!window.google) return;
  
  tokenClient = window.google.accounts.oauth2.initTokenClient({
    client_id: clientId,
    scope: SCOPES,
    callback: '', // Defined at request time
  });
  gisInited = true;
  return tokenClient;
};

export const requestAccessToken = async (tClient: any): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!tClient) return reject("Token client not initialized");
    
    tClient.callback = (resp: any) => {
      if (resp.error !== undefined) {
        reject(resp);
      }
      resolve(resp);
    };
    
    if (window.gapi.client.getToken() === null) {
      tClient.requestAccessToken({ prompt: 'consent' });
    } else {
      tClient.requestAccessToken({ prompt: '' });
    }
  });
};

export const appendRowToSheet = async (spreadsheetId: string, values: string[]) => {
  try {
    const response = await window.gapi.client.sheets.spreadsheets.values.append({
      spreadsheetId: spreadsheetId,
      range: 'Sheet1!A:H', // Appending to columns A-H (8 columns)
      valueInputOption: 'USER_ENTERED',
      resource: {
        values: [values],
      },
    });
    return response;
  } catch (error) {
    console.error("Error appending to sheet:", error);
    throw error;
  }
};