
export class StorageManager {
  private inMemoryStore: { [key: string]: string } = {};

  setItem(key: string, value: string): boolean {
    try {
      localStorage.setItem(key, value);
      console.log('✓ Successfully saved to localStorage:', key);
      return true;
    } catch (error) {
      console.warn('localStorage failed, trying sessionStorage:', error);
      try {
        sessionStorage.setItem(key, value);
        console.log('✓ Successfully saved to sessionStorage:', key);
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
        console.log('✓ Retrieved from localStorage:', key);
        return value;
      }
    } catch (error) {
      console.warn('localStorage read failed:', error);
    }

    try {
      const value = sessionStorage.getItem(key);
      if (value !== null) {
        console.log('✓ Retrieved from sessionStorage:', key);
        return value;
      }
    } catch (error) {
      console.warn('sessionStorage read failed:', error);
    }

    const value = this.inMemoryStore[key];
    if (value !== undefined) {
      console.log('✓ Retrieved from in-memory storage:', key);
      return value;
    }

    return null;
  }
}

export const storageManager = new StorageManager();
