/**
 * Data Persistence Tests (TC-6.x)
 * Tests for Requirements 6.1, 6.2, 6.3, 6.4, 6.5
 */

const { DataPersistence } = require('../src/DataPersistence');
const { Settings } = require('../src/Settings');
const { ProgressTracker } = require('../src/ProgressTracker');

describe('Data Persistence (TC-6.x)', () => {
  let persistence;

  beforeEach(() => {
    localStorage.clear();
    persistence = new DataPersistence();
  });

  // Helper to create mock problem
  const createProblem = (operand1, operand2, operation) => ({
    operand1,
    operand2,
    operation,
    answer: operation === 'multiplication' ? operand1 * operand2 : operand1 / operand2
  });

  // TC-6.1: Persist Performance Data Immediately
  describe('TC-6.1: Persist Performance Data Immediately', () => {
    test('TC-6.1.1: Verify data saved after each problem', () => {
      const progressTracker = new ProgressTracker();
      progressTracker.startSession();
      
      const problem = createProblem(5, 6, 'multiplication');
      progressTracker.recordProblemAttempt(problem, 30, 2000, true);
      
      // Check localStorage directly
      const stored = localStorage.getItem(ProgressTracker.STORAGE_KEY);
      expect(stored).not.toBeNull();
      
      const parsed = JSON.parse(stored);
      expect(parsed.currentSession.problems.length).toBe(1);
    });

    test('TC-6.1.2: Verify no data loss on reload', () => {
      const progressTracker = new ProgressTracker();
      progressTracker.startSession();
      
      const problem = createProblem(5, 6, 'multiplication');
      progressTracker.recordProblemAttempt(problem, 30, 2000, true);
      progressTracker.recordProblemAttempt(problem, 30, 2000, true);
      progressTracker.recordProblemAttempt(problem, 30, 2000, false);
      progressTracker.endSession();
      
      // Create new instance (simulates reload)
      const newTracker = new ProgressTracker();
      const history = newTracker.getSessionHistory();
      
      expect(history.length).toBe(1);
      expect(history[0].totalAttempts).toBe(3);
      expect(history[0].totalCorrect).toBe(2);
    });
  });

  // TC-6.2: Save Settings Immediately
  describe('TC-6.2: Save Settings Immediately', () => {
    test('TC-6.2.1: Verify settings saved on click', () => {
      const settings = new Settings();
      settings.updateSettings({
        multiplication: { maxOperand1: 15, maxOperand2: 15 }
      });
      settings.saveSettings();
      
      const stored = localStorage.getItem(Settings.STORAGE_KEY);
      expect(stored).not.toBeNull();
      
      const parsed = JSON.parse(stored);
      expect(parsed.multiplication.maxOperand1).toBe(15);
    });

    test('TC-6.2.2: Verify save returns success', () => {
      const settings = new Settings();
      const result = settings.saveSettings();
      
      expect(result.success).toBe(true);
    });
  });

  // TC-6.3: Load Previous Settings and Progress
  describe('TC-6.3: Load Previous Settings and Progress', () => {
    test('TC-6.3.1: Verify settings loaded on start', () => {
      // Save settings first
      const settings = new Settings();
      settings.updateSettings({
        multiplication: { maxOperand1: 20, maxOperand2: 20 }
      });
      settings.saveSettings();
      
      // Create new instance
      const newSettings = new Settings();
      expect(newSettings.getMultiplicationSettings().maxOperand1).toBe(20);
    });

    test('TC-6.3.2: Verify progress data loaded', () => {
      // Create and save progress
      const tracker = new ProgressTracker();
      tracker.startSession();
      const problem = createProblem(5, 6, 'multiplication');
      tracker.recordProblemAttempt(problem, 30, 2000, true);
      tracker.endSession();
      
      // Create new instance
      const newTracker = new ProgressTracker();
      expect(newTracker.getSessionHistory().length).toBe(1);
    });
  });

  // TC-6.4: Maintain Historical Data
  describe('TC-6.4: Maintain Historical Data', () => {
    test('TC-6.4.1: Verify multiple sessions stored', () => {
      const tracker = new ProgressTracker();
      
      for (let i = 0; i < 5; i++) {
        tracker.startSession();
        const problem = createProblem(5, 6, 'multiplication');
        tracker.recordProblemAttempt(problem, 30, 2000, true);
        tracker.endSession();
      }
      
      expect(tracker.getSessionHistory().length).toBe(5);
    });

    test('TC-6.4.2: Verify data accumulates', () => {
      const tracker = new ProgressTracker();
      
      // First session
      tracker.startSession();
      tracker.recordProblemAttempt(createProblem(5, 6, 'multiplication'), 30, 2000, true);
      tracker.endSession();
      
      // Second session
      tracker.startSession();
      tracker.recordProblemAttempt(createProblem(7, 8, 'multiplication'), 56, 2000, true);
      tracker.endSession();
      
      const history = tracker.getSessionHistory();
      expect(history.length).toBe(2);
      
      // Verify both sessions have data
      expect(history[0].problems.length).toBe(1);
      expect(history[1].problems.length).toBe(1);
    });
  });

  // TC-6.5: Data Corruption Recovery
  describe('TC-6.5: Data Corruption Recovery', () => {
    test('TC-6.5.1: Verify corruption detection', () => {
      // Corrupt the data
      localStorage.setItem(DataPersistence.STORAGE_KEYS.SETTINGS, 'invalid json {{{');
      
      const result = persistence.load(DataPersistence.STORAGE_KEYS.SETTINGS);
      
      expect(result.corrupted).toBe(true);
      expect(result.success).toBe(false);
    });

    test('TC-6.5.2: Verify recovery option (reset to defaults)', () => {
      // Corrupt data
      localStorage.setItem(DataPersistence.STORAGE_KEYS.SETTINGS, 'invalid');
      
      // Reset to defaults
      persistence.resetToDefaults();
      
      // Should be able to save new data
      const result = persistence.save(DataPersistence.STORAGE_KEYS.SETTINGS, { test: true });
      expect(result.success).toBe(true);
    });

    test('TC-6.5.3: Verify graceful degradation', () => {
      // Settings should fall back to defaults on corruption
      localStorage.setItem(Settings.STORAGE_KEY, 'corrupted data');
      
      const settings = new Settings();
      // Should use defaults
      expect(settings.getMultiplicationSettings().maxOperand1).toBe(10);
    });

    test('TC-6.5.4: Verify corruption callback is called', () => {
      const callback = jest.fn();
      persistence.setCorruptionCallback(callback);
      
      localStorage.setItem(DataPersistence.STORAGE_KEYS.SETTINGS, 'invalid');
      persistence.load(DataPersistence.STORAGE_KEYS.SETTINGS);
      
      expect(callback).toHaveBeenCalled();
    });

    test('TC-6.5.5: Verify hasCorruption flag', () => {
      expect(persistence.hasCorruption()).toBe(false);
      
      localStorage.setItem(DataPersistence.STORAGE_KEYS.SETTINGS, 'invalid');
      persistence.load(DataPersistence.STORAGE_KEYS.SETTINGS);
      
      expect(persistence.hasCorruption()).toBe(true);
    });
  });

  // Additional Tests
  describe('Additional Data Persistence Tests', () => {
    test('Save and load round trip', () => {
      const testData = { 
        name: 'test', 
        value: 42, 
        nested: { a: 1, b: 2 } 
      };
      
      persistence.save('test_key', testData);
      const result = persistence.load('test_key');
      
      expect(result.success).toBe(true);
      expect(result.data).toEqual(testData);
    });

    test('Load returns default for missing key', () => {
      const result = persistence.load('nonexistent_key', { default: true });
      
      expect(result.success).toBe(true);
      expect(result.data).toEqual({ default: true });
    });

    test('Remove deletes data', () => {
      persistence.save('test_key', { data: true });
      persistence.remove('test_key');
      
      const result = persistence.load('test_key');
      expect(result.data).toBeNull();
    });

    test('ClearAll removes all game data', () => {
      persistence.save(DataPersistence.STORAGE_KEYS.SETTINGS, { test: 1 });
      persistence.save(DataPersistence.STORAGE_KEYS.PROGRESS, { test: 2 });
      
      persistence.clearAll();
      
      expect(persistence.load(DataPersistence.STORAGE_KEYS.SETTINGS).data).toBeNull();
      expect(persistence.load(DataPersistence.STORAGE_KEYS.PROGRESS).data).toBeNull();
    });

    test('Export and import data', () => {
      const settings = { multiplication: { maxOperand1: 15 } };
      persistence.save(DataPersistence.STORAGE_KEYS.SETTINGS, settings);
      
      const exported = persistence.exportData();
      expect(exported.SETTINGS).toEqual(settings);
      
      persistence.clearAll();
      persistence.importData(exported);
      
      const result = persistence.load(DataPersistence.STORAGE_KEYS.SETTINGS);
      expect(result.data).toEqual(settings);
    });

    test('Storage info returns usage data', () => {
      persistence.save(DataPersistence.STORAGE_KEYS.SETTINGS, { test: 'data' });
      
      const info = persistence.getStorageInfo();
      expect(info.available).toBe(true);
      expect(info.used).toBeGreaterThan(0);
      expect(info.keys.length).toBeGreaterThan(0);
    });

    test('Validate data with custom validator', () => {
      persistence.save('test_key', { value: 10 });
      
      const validResult = persistence.validateData('test_key', (data) => data.value > 5);
      expect(validResult.valid).toBe(true);
      
      const invalidResult = persistence.validateData('test_key', (data) => data.value > 20);
      expect(invalidResult.valid).toBe(false);
    });

    test('isAvailable returns storage status', () => {
      expect(persistence.isAvailable()).toBe(true);
    });
  });
});
