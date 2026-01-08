/**
 * Settings class - Manages game configuration
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 6.2
 */
class Settings {
  static STORAGE_KEY = 'mathGame_settings';
  
  static DEFAULT_SETTINGS = {
    multiplication: {
      maxOperand1: 10,
      maxOperand2: 10
    },
    division: {
      maxDividend: 100,
      maxDivisor: 10
    },
    sessionLength: 10
  };

  constructor(initialSettings = null) {
    this.settings = initialSettings || this.loadSettings() || { ...Settings.DEFAULT_SETTINGS };
  }

  /**
   * Get current settings
   */
  getSettings() {
    return { ...this.settings };
  }

  /**
   * Get multiplication settings (Req 2.4)
   */
  getMultiplicationSettings() {
    return { ...this.settings.multiplication };
  }

  /**
   * Get division settings (Req 2.4)
   */
  getDivisionSettings() {
    return { ...this.settings.division };
  }

  /**
   * Get session length
   */
  getSessionLength() {
    return this.settings.sessionLength;
  }

  /**
   * Validate settings (Req 2.2, 2.5)
   * Returns { isValid: boolean, errors: string[] }
   */
  static validate(settings) {
    const errors = [];

    // Validate multiplication settings (Req 2.2 - positive integers)
    if (!settings.multiplication) {
      errors.push('Multiplication settings are required');
    } else {
      if (!Number.isInteger(settings.multiplication.maxOperand1) || 
          settings.multiplication.maxOperand1 < 1) {
        errors.push('Multiplication first number must be a positive integer (≥1)');
      }
      if (!Number.isInteger(settings.multiplication.maxOperand2) || 
          settings.multiplication.maxOperand2 < 1) {
        errors.push('Multiplication second number must be a positive integer (≥1)');
      }
    }

    // Validate division settings (Req 2.2 - positive integers)
    if (!settings.division) {
      errors.push('Division settings are required');
    } else {
      if (!Number.isInteger(settings.division.maxDividend) || 
          settings.division.maxDividend < 1) {
        errors.push('Division dividend must be a positive integer (≥1)');
      }
      if (!Number.isInteger(settings.division.maxDivisor) || 
          settings.division.maxDivisor < 1) {
        errors.push('Division divisor must be a positive integer (≥1)');
      }
      // Dividend should be >= divisor for valid problems
      if (settings.division.maxDividend < settings.division.maxDivisor) {
        errors.push('Dividend must be greater than or equal to divisor');
      }
    }

    // Validate session length
    if (settings.sessionLength !== undefined) {
      if (!Number.isInteger(settings.sessionLength) || settings.sessionLength < 1) {
        errors.push('Session length must be a positive integer (≥1)');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Update settings with validation (Req 2.2, 2.5)
   * Returns { success: boolean, errors: string[] }
   */
  updateSettings(newSettings) {
    const mergedSettings = {
      multiplication: { ...this.settings.multiplication, ...newSettings.multiplication },
      division: { ...this.settings.division, ...newSettings.division },
      sessionLength: newSettings.sessionLength ?? this.settings.sessionLength
    };

    const validation = Settings.validate(mergedSettings);
    
    if (!validation.isValid) {
      return { success: false, errors: validation.errors };
    }

    this.settings = mergedSettings;
    return { success: true, errors: [] };
  }

  /**
   * Save settings to localStorage (Req 2.3, 6.2)
   */
  saveSettings() {
    try {
      const validation = Settings.validate(this.settings);
      if (!validation.isValid) {
        return { success: false, errors: validation.errors };
      }
      
      localStorage.setItem(Settings.STORAGE_KEY, JSON.stringify(this.settings));
      return { success: true, errors: [] };
    } catch (error) {
      return { success: false, errors: ['Failed to save settings: ' + error.message] };
    }
  }

  /**
   * Load settings from localStorage (Req 6.3)
   */
  loadSettings() {
    try {
      const stored = localStorage.getItem(Settings.STORAGE_KEY);
      if (!stored) {
        return null;
      }
      
      const parsed = JSON.parse(stored);
      const validation = Settings.validate(parsed);
      
      if (!validation.isValid) {
        // Return defaults if stored settings are invalid
        console.warn('Invalid stored settings, using defaults');
        return null;
      }
      
      return parsed;
    } catch (error) {
      console.error('Failed to load settings:', error);
      return null;
    }
  }

  /**
   * Reset to default settings
   */
  resetToDefaults() {
    this.settings = { ...Settings.DEFAULT_SETTINGS };
    this.saveSettings();
    return this.settings;
  }

  /**
   * Check if settings have been modified from defaults
   */
  isModified() {
    return JSON.stringify(this.settings) !== JSON.stringify(Settings.DEFAULT_SETTINGS);
  }
}

// Export for both Node.js and browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Settings };
}