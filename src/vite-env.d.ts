/// <reference types="vite/client" />

interface Window {
  electronAPI?: {
    getVersion: () => Promise<string>;
    minimize: () => void;
    maximize: () => void;
    close: () => void;
    isElectron: boolean;
  };
}
