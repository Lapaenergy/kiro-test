/**
 * Settings Tests (TC-2.x)
 * Tests for Requirements 2.1, 2.2, 2.3, 2.4, 2.5
 */

const { Settings } = require('../src/Settings');

describe('Settings Configuration (TC-2.x)', () => {
  let settings;

  beforeEach(() => {
    localStorage.clear();
    settings = new Settings();
  });

  // TC-2.1: Display Maximum Value Options
  describe('TC-2.1: Display Maximum Value Options', () => {
    test('TC-2.1.1: Verify multiplication settings available', () => {
      const multSettings = settings.getMultiplicationSettings();
      expect(multSettings).toHaveProperty('maxOperand1');
      expect(multSettings).toHaveProperty('maxOperand2');
    });

    test('TC-2.1.2: Verify division settings available', () => {
      const divSettings = settings.getDivisionSettings();
      expect(divSettings).toHaveProperty('maxDividend');
      expect(divSettings).toHaveProperty('maxDivisor');
    });

    test('TC-2.1.3: Verify current values returned', () => {
      const allSettings = settings.getSettings();
      expect(allSettings.multiplication.maxOperand1).toBe(10);
      expect(allSettings.multiplication.maxOperand2).toBe(10);
      expect(allSettings.division.maxDividend).toBe(100);
      expect(allSettings.division.maxDivisor).toBe(10);
    });

    test('TC-2.1.4: Verify session length available', () => {
      expect(settings.getSessionLength()).toBe(10);
    });
  });

  // TC-2.2: Validate Positive Integers
  describe('TC-2.2: Validate Positive Integers', () => {
    test('TC-2.2.1: Verify minimum value is 1', () => {
      const result = Settings.validate({
        multiplication: { maxOperand1: 0, maxOperand2: 10 },
        division: { maxDividend: 100, maxDivisor: 10 }
      });
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    test('TC-2.2.2: Verify only integers allowed', () => {
      const result = Settings.validate({
        multiplication: { maxOperand1: 5.5, maxOperand2: 10 },
        division: { maxDividend: 100, maxDivisor: 10 }
      });
      expect(result.isValid).toBe(false);
    });

    test('TC-2.2.3: Verify zero not allowed', () => {
      const result = Settings.validate({
        multiplication: { maxOperand1: 0, maxOperand2: 0 },
        division: { maxDividend: 0, maxDivisor: 0 }
      });
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    test('TC-2.2.4: Verify negative values not allowed', () => {
      const result = Settings.validate({
        multiplication: { maxOperand1: -5, maxOperand2: 10 },
        division: { maxDividend: 100, maxDivisor: 10 }
      });
      expect(result.isValid).toBe(false);
    });

    test('TC-2.2.5: Verify valid positive integers accepted', () => {
      const result = Settings.validate({
        multiplication: { maxOperand1: 15, maxOperand2: 12 },
        division: { maxDividend: 150, maxDivisor: 15 },
        sessionLength: 20
      });
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  // TC-2.3: Persist Configuration
  describe('TC-2.3: Persist Configuration', () => {
    test('TC-2.3.1: Verify save returns success', () => {
      settings.updateSettings({
        multiplication: { maxOperand1: 15, maxOperand2: 15 }
      });
      const result = settings.saveSettings();
      expect(result.success).toBe(true);
    });

    test('TC-2.3.2: Verify settings persist after save', () => {
      settings.updateSettings({
        multiplication: { maxOperand1: 15, maxOperand2: 12 }
      });
      settings.saveSettings();
      
      const newSettings = new Settings();
      expect(newSettings.getMultiplicationSettings().maxOperand1).toBe(15);
      expect(newSettings.getMultiplicationSettings().maxOperand2).toBe(12);
    });

    test('TC-2.3.3: Verify settings persist in localStorage', () => {
      settings.updateSettings({
        division: { maxDividend: 200, maxDivisor: 20 }
      });
      settings.saveSettings();
      
      const stored = JSON.parse(localStorage.getItem(Settings.STORAGE_KEY));
      expect(stored.division.maxDividend).toBe(200);
      expect(stored.division.maxDivisor).toBe(20);
    });
  });

  // TC-2.4: Separate Controls for Operations
  describe('TC-2.4: Separate Controls for Operations', () => {
    test('TC-2.4.1: Verify separate multiplication controls', () => {
      const multSettings = settings.getMultiplicationSettings();
      expect(multSettings).toHaveProperty('maxOperand1');
      expect(multSettings).toHaveProperty('maxOperand2');
      expect(multSettings).not.toHaveProperty('maxDividend');
    });

    test('TC-2.4.2: Verify separate division controls', () => {
      const divSettings = settings.getDivisionSettings();
      expect(divSettings).toHaveProperty('maxDividend');
      expect(divSettings).toHaveProperty('maxDivisor');
      expect(divSettings).not.toHaveProperty('maxOperand1');
    });

    test('TC-2.4.3: Verify independence of controls', () => {
      settings.updateSettings({
        multiplication: { maxOperand1: 20, maxOperand2: 20 }
      });
      
      // Division settings should remain unchanged
      const divSettings = settings.getDivisionSettings();
      expect(divSettings.maxDividend).toBe(100);
      expect(divSettings.maxDivisor).toBe(10);
    });
  });

  // TC-2.5: Error Messages for Invalid Settings
  describe('TC-2.5: Error Messages for Invalid Settings', () => {
    test('TC-2.5.1: Verify error for dividend < divisor', () => {
      const result = Settings.validate({
        multiplication: { maxOperand1: 10, maxOperand2: 10 },
        division: { maxDividend: 5, maxDivisor: 10 }
      });
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.includes('Dividend'))).toBe(true);
    });

    test('TC-2.5.2: Verify error message is descriptive', () => {
      const result = Settings.validate({
        multiplication: { maxOperand1: -1, maxOperand2: 10 },
        division: { maxDividend: 100, maxDivisor: 10 }
      });
      expect(result.errors[0]).toContain('positive integer');
    });

    test('TC-2.5.3: Verify update fails with invalid settings', () => {
      const result = settings.updateSettings({
        multiplication: { maxOperand1: 0, maxOperand2: 10 }
      });
      expect(result.success).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    test('TC-2.5.4: Verify settings unchanged after failed update', () => {
      const originalSettings = settings.getSettings();
      settings.updateSettings({
        multiplication: { maxOperand1: -5, maxOperand2: 10 }
      });
      expect(settings.getSettings()).toEqual(originalSettings);
    });
  });

  // Additional Settings Tests
  describe('Additional Settings Tests', () => {
    test('Reset to defaults works', () => {
      settings.updateSettings({
        multiplication: { maxOperand1: 20, maxOperand2: 20 },
        division: { maxDividend: 200, maxDivisor: 20 }
      });
      
      settings.resetToDefaults();
      
      expect(settings.getMultiplicationSettings().maxOperand1).toBe(10);
      expect(settings.getDivisionSettings().maxDividend).toBe(100);
    });

    test('isModified returns true after changes', () => {
      expect(settings.isModified()).toBe(false);
      
      settings.updateSettings({
        multiplication: { maxOperand1: 15 }
      });
      
      expect(settings.isModified()).toBe(true);
    });

    test('Handles missing localStorage gracefully', () => {
      const originalGetItem = localStorage.getItem;
      localStorage.getItem = () => { throw new Error('Storage error'); };
      
      const newSettings = new Settings();
      expect(newSettings.getSettings()).toBeDefined();
      
      localStorage.getItem = originalGetItem;
    });

    test('Handles corrupted localStorage data', () => {
      localStorage.setItem(Settings.STORAGE_KEY, 'invalid json');
      
      const newSettings = new Settings();
      // Should fall back to defaults
      expect(newSettings.getMultiplicationSettings().maxOperand1).toBe(10);
    });
  });
});