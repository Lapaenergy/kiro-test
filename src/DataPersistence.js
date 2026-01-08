/**
 * DataPersistence class - Handles localStorage operations with error handling
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5
 */
class DataPersistence {
  static STORAGE_KEYS = {
    SETTINGS: 'mathGame_settings',
    PROGRESS: 'mathGame_progress',
    ADAPTIVE: 'mathGame_adaptiveLearning'
  };

  constructor() {
    this.isStorageAvailable = this.checkStorageAvailability();
    this.corruptionDetected = false;
    this.onCorruptionDetected = null;
  }

  /**
   * Check if localStorage is available (Req 6.5)
   * @returns {boolean} True if available
   */
  checkStorageAvailability() {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, testKey);
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Save data immediately (Req 6.1, 6.2)
   * @param {string} key - Storage key
   * @param {*} data - Data to save
   * @returns {Object} Result with success and error
   */
  save(key, data) {
    if (!this.isStorageAvailable) {
      return { 
        success: false, 
        error: 'localStorage is not available' 
      };
    }

    try {
      const serialized = JSON.stringify(data);
      localStorage.setItem(key, serialized);
      return { success: true, error: null };
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        return { 
          success: false, 
          error: 'Storage quota exceeded. Please clear some data.' 
        };
      }
      return { 
        success: false, 
        error: `Failed to save data: ${error.message}` 
      };
    }
  }

  /**
   * Load data from storage (Req 6.3)
   * @param {string} key - Storage key
   * @param {*} defaultValue - Default value if not found
   * @returns {Object} Result with data, success, and error
   */
  load(key, defaultValue = null) {
    if (!this.isStorageAvailable) {
      return { 
        data: defaultValue, 
        success: false, 
        error: 'localStorage is not available',
        corrupted: false
      };
    }

    try {
      const stored = localStorage.getItem(key);
      if (stored === null) {
        return { 
          data: defaultValue, 
          success: true, 
          error: null,
          corrupted: false
        };
      }

      const parsed = JSON.parse(stored);
      return { 
        data: parsed, 
        success: true, 
        error: null,
        corrupted: false
      };
    } catch (error) {
      // Data corruption detected (Req 6.5)
      this.corruptionDetected = true;
      if (this.onCorruptionDetected) {
        this.onCorruptionDetected(key, error);
      }
      
      return { 
        data: defaultValue, 
        success: false, 
        error: `Data corruption detected: ${error.message}`,
        corrupted: true
      };
    }
  }

  /**
   * Remove data from storage
   * @param {string} key - Storage key
   * @returns {Object} Result with success
   */
  remove(key) {
    if (!this.isStorageAvailable) {
      return { success: false, error: 'localStorage is not available' };
    }

    try {
      localStorage.removeItem(key);
      return { success: true, error: null };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Clear all game data
   * @returns {Object} Result with success
   */
  clearAll() {
    const results = {};
    for (const [name, key] of Object.entries(DataPersistence.STORAGE_KEYS)) {
      results[name] = this.remove(key);
    }
    this.corruptionDetected = false;
    return results;
  }

  /**
   * Reset to defaults (Req 6.5)
   * @returns {Object} Result with success
   */
  resetToDefaults() {
    return this.clearAll();
  }

  /**
   * Validate data integrity
   * @param {string} key - Storage key
   * @param {Function} validator - Validation function
   * @returns {Object} Validation result
   */
  validateData(key, validator) {
    const result = this.load(key);
    
    if (!result.success || result.corrupted) {
      return { 
        valid: false, 
        error: result.error,
        corrupted: result.corrupted
      };
    }

    if (result.data === null) {
      return { valid: true, error: null, corrupted: false };
    }

    try {
      const isValid = validator(result.data);
      return { 
        valid: isValid, 
        error: isValid ? null : 'Data validation failed',
        corrupted: false
      };
    } catch (error) {
      return { 
        valid: false, 
        error: `Validation error: ${error.message}`,
        corrupted: false
      };
    }
  }

  /**
   * Get storage usage info
   * @returns {Object} Storage usage info
   */
  getStorageInfo() {
    if (!this.isStorageAvailable) {
      return { available: false, used: 0, keys: [] };
    }

    let totalSize = 0;
    const keys = [];

    for (const [name, key] of Object.entries(DataPersistence.STORAGE_KEYS)) {
      const item = localStorage.getItem(key);
      if (item) {
        const size = new Blob([item]).size;
        totalSize += size;
        keys.push({ name, key, size });
      }
    }

    return {
      available: true,
      used: totalSize,
      keys,
      corruptionDetected: this.corruptionDetected
    };
  }

  /**
   * Export all data for backup
   * @returns {Object} All game data
   */
  exportData() {
    const data = {};
    for (const [name, key] of Object.entries(DataPersistence.STORAGE_KEYS)) {
      const result = this.load(key);
      if (result.success && result.data !== null) {
        data[name] = result.data;
      }
    }
    return data;
  }

  /**
   * Import data from backup
   * @param {Object} data - Data to import
   * @returns {Object} Import results
   */
  importData(data) {
    const results = {};
    
    for (const [name, key] of Object.entries(DataPersistence.STORAGE_KEYS)) {
      if (data[name] !== undefined) {
        results[name] = this.save(key, data[name]);
      }
    }
    
    return results;
  }

  /**
   * Set corruption detection callback
   * @param {Function} callback - Callback function
   */
  setCorruptionCallback(callback) {
    this.onCorruptionDetected = callback;
  }

  /**
   * Check if corruption was detected
   * @returns {boolean} True if corruption detected
   */
  hasCorruption() {
    return this.corruptionDetected;
  }

  /**
   * Check if storage is available
   * @returns {boolean} True if available
   */
  isAvailable() {
    return this.isStorageAvailable;
  }
}

// Export for both Node.js and browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { DataPersistence };
}
