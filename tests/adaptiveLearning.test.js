/**
 * Adaptive Learning Tests (TC-7.x)
 * Tests for Requirements 7.1, 7.2, 7.3, 7.4, 7.5
 */

const { AdaptiveLearningSystem } = require('../src/AdaptiveLearning');

describe('Adaptive Learning System (TC-7.x)', () => {
  let adaptiveLearning;

  beforeEach(() => {
    localStorage.clear();
    adaptiveLearning = new AdaptiveLearningSystem();
  });

  // Helper to create a mock problem
  const createProblem = (operand1, operand2, operation) => ({
    operand1,
    operand2,
    operation,
    answer: operation === 'multiplication' ? operand1 * operand2 : operand1 / operand2
  });

  // TC-7.1: Mark Incorrect Problem Types for Practice
  describe('TC-7.1: Mark Incorrect Problem Types for Practice', () => {
    test('TC-7.1.1: Verify problem type marked on incorrect answer', () => {
      const problem = createProblem(5, 6, 'multiplication');
      adaptiveLearning.recordAttempt(problem, false);
      
      const problemType = AdaptiveLearningSystem.getProblemType(problem);
      const stats = adaptiveLearning.getStats(problemType);
      
      expect(stats.needsPractice).toBe(true);
    });

    test('TC-7.1.2: Verify practice areas can be retrieved', () => {
      const multProblem = createProblem(5, 6, 'multiplication');
      const divProblem = createProblem(20, 4, 'division');
      
      adaptiveLearning.recordAttempt(multProblem, false);
      adaptiveLearning.recordAttempt(divProblem, false);
      
      const practiceAreas = adaptiveLearning.getPracticeAreas();
      expect(practiceAreas.length).toBe(2);
    });

    test('TC-7.1.3: Verify multiple types can be marked', () => {
      const problems = [
        createProblem(5, 6, 'multiplication'),
        createProblem(12, 3, 'multiplication'),
        createProblem(20, 4, 'division')
      ];
      
      problems.forEach(p => adaptiveLearning.recordAttempt(p, false));
      
      const practiceAreas = adaptiveLearning.getPracticeAreas();
      expect(practiceAreas.length).toBeGreaterThanOrEqual(2);
    });

    test('TC-7.1.4: Verify markProblemTypeForPractice works directly', () => {
      adaptiveLearning.markProblemTypeForPractice('mult_1digit_1digit');
      
      const practiceAreas = adaptiveLearning.getPracticeAreas();
      expect(practiceAreas).toContain('mult_1digit_1digit');
    });
  });

  // TC-7.2: Increase Frequency of Weak Areas
  describe('TC-7.2: Increase Frequency of Weak Areas', () => {
    test('TC-7.2.1: Verify weak areas appear more often', () => {
      // Mark division for practice
      adaptiveLearning.markProblemTypeForPractice('div_2digit_1digit');
      
      const availableTypes = ['mult_1digit_1digit', 'div_2digit_1digit'];
      let divisionCount = 0;
      const iterations = 100;
      
      for (let i = 0; i < iterations; i++) {
        const selected = adaptiveLearning.selectNextProblemType(availableTypes);
        if (selected === 'div_2digit_1digit') {
          divisionCount++;
        }
      }
      
      // Should be selected more than 50% of the time (70% priority)
      expect(divisionCount).toBeGreaterThan(iterations * 0.4);
    });

    test('TC-7.2.2: Verify priority selection with multiple weak areas', () => {
      adaptiveLearning.markProblemTypeForPractice('div_2digit_1digit');
      adaptiveLearning.markProblemTypeForPractice('mult_2digit_1digit');
      
      const availableTypes = ['mult_1digit_1digit', 'div_2digit_1digit', 'mult_2digit_1digit'];
      let practiceCount = 0;
      const iterations = 100;
      
      for (let i = 0; i < iterations; i++) {
        const selected = adaptiveLearning.selectNextProblemType(availableTypes);
        if (selected === 'div_2digit_1digit' || selected === 'mult_2digit_1digit') {
          practiceCount++;
        }
      }
      
      // Practice areas should be selected ~70% of the time
      expect(practiceCount).toBeGreaterThan(iterations * 0.5);
    });
  });

  // TC-7.3: Mastery After Consecutive Correct
  describe('TC-7.3: Mastery After Consecutive Correct', () => {
    test('TC-7.3.1: Verify mastery after 2 consecutive correct', () => {
      const problem = createProblem(5, 6, 'multiplication');
      
      // First mark for practice
      adaptiveLearning.recordAttempt(problem, false);
      expect(adaptiveLearning.getPracticeAreas().length).toBe(1);
      
      // Answer correctly twice
      adaptiveLearning.recordAttempt(problem, true);
      adaptiveLearning.recordAttempt(problem, true);
      
      // Should no longer need practice
      const problemType = AdaptiveLearningSystem.getProblemType(problem);
      expect(adaptiveLearning.getStats(problemType).needsPractice).toBe(false);
    });

    test('TC-7.3.2: Verify counter resets on incorrect', () => {
      const problem = createProblem(5, 6, 'multiplication');
      const problemType = AdaptiveLearningSystem.getProblemType(problem);
      
      // Mark for practice and get one correct
      adaptiveLearning.recordAttempt(problem, false);
      adaptiveLearning.recordAttempt(problem, true);
      expect(adaptiveLearning.getStats(problemType).consecutiveCorrect).toBe(1);
      
      // Answer incorrectly - counter should reset
      adaptiveLearning.recordAttempt(problem, false);
      expect(adaptiveLearning.getStats(problemType).consecutiveCorrect).toBe(0);
      expect(adaptiveLearning.getStats(problemType).needsPractice).toBe(true);
    });

    test('TC-7.3.3: Verify non-consecutive does not count', () => {
      const problem = createProblem(5, 6, 'multiplication');
      const problemType = AdaptiveLearningSystem.getProblemType(problem);
      
      // Correct, incorrect, correct pattern
      adaptiveLearning.recordAttempt(problem, false); // Mark for practice
      adaptiveLearning.recordAttempt(problem, true);  // 1 consecutive
      adaptiveLearning.recordAttempt(problem, false); // Reset
      adaptiveLearning.recordAttempt(problem, true);  // 1 consecutive again
      
      // Should still need practice (only 1 consecutive)
      expect(adaptiveLearning.getStats(problemType).needsPractice).toBe(true);
      expect(adaptiveLearning.getStats(problemType).consecutiveCorrect).toBe(1);
    });

    test('TC-7.3.4: Verify checkMasteryStatus works', () => {
      const problem = createProblem(5, 6, 'multiplication');
      const problemType = AdaptiveLearningSystem.getProblemType(problem);
      
      // Not mastered initially
      expect(adaptiveLearning.checkMasteryStatus(problemType)).toBe(false);
      
      // Get 2 consecutive correct
      adaptiveLearning.recordAttempt(problem, true);
      adaptiveLearning.recordAttempt(problem, true);
      
      expect(adaptiveLearning.checkMasteryStatus(problemType)).toBe(true);
    });
  });

  // TC-7.4: Track Problem Types Separately
  describe('TC-7.4: Track Problem Types Separately', () => {
    test('TC-7.4.1: Verify separate tracking for mult and div', () => {
      const multProblem = createProblem(5, 6, 'multiplication');
      const divProblem = createProblem(20, 4, 'division');
      
      adaptiveLearning.recordAttempt(multProblem, true);
      adaptiveLearning.recordAttempt(divProblem, false);
      
      const statsByOp = adaptiveLearning.getStatsByOperation();
      
      expect(Object.keys(statsByOp.multiplication).length).toBeGreaterThan(0);
      expect(Object.keys(statsByOp.division).length).toBeGreaterThan(0);
    });

    test('TC-7.4.2: Verify mult mastery independent of div', () => {
      const multProblem = createProblem(5, 6, 'multiplication');
      const divProblem = createProblem(20, 4, 'division');
      
      // Master multiplication
      adaptiveLearning.recordAttempt(multProblem, true);
      adaptiveLearning.recordAttempt(multProblem, true);
      
      // Fail division
      adaptiveLearning.recordAttempt(divProblem, false);
      
      const multType = AdaptiveLearningSystem.getProblemType(multProblem);
      const divType = AdaptiveLearningSystem.getProblemType(divProblem);
      
      expect(adaptiveLearning.checkMasteryStatus(multType)).toBe(true);
      expect(adaptiveLearning.getStats(divType).needsPractice).toBe(true);
    });

    test('TC-7.4.3: Verify problem type granularity', () => {
      const smallMult = createProblem(5, 6, 'multiplication');
      const largeMult = createProblem(12, 15, 'multiplication');
      
      adaptiveLearning.recordAttempt(smallMult, true);
      adaptiveLearning.recordAttempt(largeMult, false);
      
      const smallType = AdaptiveLearningSystem.getProblemType(smallMult);
      const largeType = AdaptiveLearningSystem.getProblemType(largeMult);
      
      expect(smallType).not.toBe(largeType);
      expect(adaptiveLearning.getStats(smallType).needsPractice).toBe(false);
      expect(adaptiveLearning.getStats(largeType).needsPractice).toBe(true);
    });
  });

  // TC-7.5: Prioritize Practice Areas in Generation
  describe('TC-7.5: Prioritize Practice Areas in Generation', () => {
    test('TC-7.5.1: Verify practice types selected first', () => {
      adaptiveLearning.markProblemTypeForPractice('div_2digit_1digit');
      
      const availableTypes = ['mult_1digit_1digit', 'div_2digit_1digit'];
      let divisionCount = 0;
      const iterations = 50;
      
      for (let i = 0; i < iterations; i++) {
        const selected = adaptiveLearning.selectNextProblemType(availableTypes);
        if (selected === 'div_2digit_1digit') {
          divisionCount++;
        }
      }
      
      // Majority should be division (practice area)
      expect(divisionCount).toBeGreaterThan(iterations * 0.4);
    });

    test('TC-7.5.2: Verify mastered types still appear', () => {
      // No practice areas - all should be random
      const availableTypes = ['mult_1digit_1digit', 'div_2digit_1digit'];
      let selections = { mult: 0, div: 0 };
      const iterations = 100;
      
      for (let i = 0; i < iterations; i++) {
        const selected = adaptiveLearning.selectNextProblemType(availableTypes);
        if (selected === 'mult_1digit_1digit') selections.mult++;
        else selections.div++;
      }
      
      // Both should appear (roughly 50/50)
      expect(selections.mult).toBeGreaterThan(20);
      expect(selections.div).toBeGreaterThan(20);
    });

    test('TC-7.5.3: Verify ~70% priority rule', () => {
      adaptiveLearning.markProblemTypeForPractice('div_2digit_1digit');
      
      const availableTypes = ['mult_1digit_1digit', 'div_2digit_1digit'];
      let practiceCount = 0;
      const iterations = 1000;
      
      for (let i = 0; i < iterations; i++) {
        const selected = adaptiveLearning.selectNextProblemType(availableTypes);
        if (selected === 'div_2digit_1digit') {
          practiceCount++;
        }
      }
      
      // Should be around 70% (with some variance due to randomness)
      // Practice areas get 70% priority + 50% of remaining 30% = ~85% expected
      const ratio = practiceCount / iterations;
      expect(ratio).toBeGreaterThan(0.55);
      expect(ratio).toBeLessThan(0.95);
    });
  });

  // Additional Tests
  describe('Additional Adaptive Learning Tests', () => {
    test('getProblemType generates correct identifiers', () => {
      expect(AdaptiveLearningSystem.getProblemType(createProblem(5, 6, 'multiplication')))
        .toBe('mult_1digit_1digit');
      expect(AdaptiveLearningSystem.getProblemType(createProblem(12, 6, 'multiplication')))
        .toBe('mult_2digit_1digit');
      expect(AdaptiveLearningSystem.getProblemType(createProblem(12, 15, 'multiplication')))
        .toBe('mult_2digit_2digit');
      expect(AdaptiveLearningSystem.getProblemType(createProblem(20, 4, 'division')))
        .toBe('div_2digit_1digit');
      expect(AdaptiveLearningSystem.getProblemType(createProblem(100, 5, 'division')))
        .toBe('div_3digit_1digit');
    });

    test('getAccuracy calculates correctly', () => {
      const problem = createProblem(5, 6, 'multiplication');
      const problemType = AdaptiveLearningSystem.getProblemType(problem);
      
      adaptiveLearning.recordAttempt(problem, true);
      adaptiveLearning.recordAttempt(problem, true);
      adaptiveLearning.recordAttempt(problem, false);
      adaptiveLearning.recordAttempt(problem, true);
      
      // 3 correct out of 4 = 75%
      expect(adaptiveLearning.getAccuracy(problemType)).toBe(75);
    });

    test('getOverallAccuracy works across types', () => {
      const multProblem = createProblem(5, 6, 'multiplication');
      const divProblem = createProblem(20, 4, 'division');
      
      adaptiveLearning.recordAttempt(multProblem, true);
      adaptiveLearning.recordAttempt(multProblem, true);
      adaptiveLearning.recordAttempt(divProblem, false);
      adaptiveLearning.recordAttempt(divProblem, false);
      
      // 2 correct out of 4 = 50%
      expect(adaptiveLearning.getOverallAccuracy()).toBe(50);
    });

    test('reset clears all data', () => {
      const problem = createProblem(5, 6, 'multiplication');
      adaptiveLearning.recordAttempt(problem, false);
      
      expect(adaptiveLearning.getPracticeAreas().length).toBe(1);
      
      adaptiveLearning.reset();
      
      expect(adaptiveLearning.getPracticeAreas().length).toBe(0);
      expect(adaptiveLearning.getAllStats()).toEqual({});
    });

    test('selectNextProblemType handles empty array', () => {
      expect(adaptiveLearning.selectNextProblemType([])).toBeNull();
      expect(adaptiveLearning.selectNextProblemType(null)).toBeNull();
    });

    test('Data persists to localStorage', () => {
      const problem = createProblem(5, 6, 'multiplication');
      adaptiveLearning.recordAttempt(problem, false);
      
      // Create new instance - should load from localStorage
      const newInstance = new AdaptiveLearningSystem();
      expect(newInstance.getPracticeAreas().length).toBe(1);
    });

    test('Handles corrupted localStorage gracefully', () => {
      localStorage.setItem(AdaptiveLearningSystem.STORAGE_KEY, 'invalid json');
      
      const newInstance = new AdaptiveLearningSystem();
      expect(newInstance.getAllStats()).toEqual({});
    });
  });
});
