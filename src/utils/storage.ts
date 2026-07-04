import type { UserData } from '../types/auth';

export const StorageKeys = {
  USER_DATA: 'userData',
  AUTH_TOKEN: 'authToken',
  LOGIN_TOKEN: 'loginToken',
  PRODUCT_CATEGORY: 'productCategory',
  PATIENTID: 'patientId',
} as const;

export const storage = {
  setUserData: (data: UserData) => {
    localStorage.setItem(StorageKeys.USER_DATA, JSON.stringify(data));
  },
  
  getUserData: (): UserData | null => {
    const data = localStorage.getItem(StorageKeys.USER_DATA);
    return data ? JSON.parse(data) : null;
  },
  
  setAuthToken: (token: string) => {
    localStorage.setItem(StorageKeys.AUTH_TOKEN, token);
  },
  
  getAuthToken: () => {
    return localStorage.getItem(StorageKeys.AUTH_TOKEN);
  },

  setLoginToken: (token: string) => {
    localStorage.setItem(StorageKeys.LOGIN_TOKEN, token);
  },

  getLoginToken: () => {
    return localStorage.getItem(StorageKeys.LOGIN_TOKEN);
  },

  setPatientId: (patientId: string) => {
    localStorage.setItem(StorageKeys.PATIENTID, patientId);
  },
  
  getPatientId: () => {
    return localStorage.getItem(StorageKeys.PATIENTID);
  },
  
  setProductCategory: (category: string) => {
    localStorage.setItem(StorageKeys.PRODUCT_CATEGORY, category);
  },
  
  getProductCategory: () => {
    return localStorage.getItem(StorageKeys.PRODUCT_CATEGORY);
  },
  
  clearAuth: () => {
    localStorage.removeItem(StorageKeys.USER_DATA);
    localStorage.removeItem(StorageKeys.AUTH_TOKEN);
    localStorage.removeItem(StorageKeys.LOGIN_TOKEN);
    localStorage.removeItem(StorageKeys.PRODUCT_CATEGORY);
    localStorage.removeItem(StorageKeys.PATIENTID);
  },
};