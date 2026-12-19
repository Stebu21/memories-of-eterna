// Safe localStorage wrapper: storage may be missing or throw (private mode, sandboxed frames).
export const store = {
  get(k){ try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v){ try { localStorage.setItem(k, v); return true; } catch { return false; } },
};
