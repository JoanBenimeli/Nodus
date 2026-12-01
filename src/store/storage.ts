import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage } from 'zustand/middleware';

// Shared persistence adapter for every store. Web uses browser-local storage;
// keeping persistence behind this adapter leaves room for a future sync layer.
export const storage = createJSONStorage(() => AsyncStorage);

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
