
export class StorageManager {
  private inMemoryStore: { [key: string]: string } = {};

  setItem(key: string, value: string): boolean {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      console.warn('localStorage failed, trying sessionStorage:', error);
      try {
        sessionStorage.setItem(key, value);
        return true;
      } catch (sessionError) {
        console.warn('sessionStorage failed, using in-memory storage:', sessionError);
        this.inMemoryStore[key] = value;
        return true;
      }
    }
  }

  getItem(key: string): string | null {
    try {
      const value = localStorage.getItem(key);
      if (value !== null) {
        return value;
      }
    } catch (error) {
      console.warn('localStorage read failed:', error);
    }

    try {
      const value = sessionStorage.getItem(key);
      if (value !== null) {
        return value;
      }
    } catch (error) {
      console.warn('sessionStorage read failed:', error);
    }

    const value = this.inMemoryStore[key];
    if (value !== undefined) {
      return value;
    }

    return null;
  }
}

export const storageManager = new StorageManager();
