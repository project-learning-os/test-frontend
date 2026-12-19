// Simple logging utility

const isDev = import.meta.env.DEV;

const log = (...args: any[]) => {
  if (isDev) {
    console.log('[API]', ...args);
  }
};

export default log;
