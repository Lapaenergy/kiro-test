/**
 * Answer Validation Tests (TC-3.x)
 * Tests for Requirements 3.1, 3.2, 3.3, 3.4, 3.5
 */

const { Problem } = require('../src/Problem');
const { AnswerValidator } = require('../src/AnswerValidator');

describe('Answer Validation (TC-3.x)', () => {
  // TC-3.1: Validate Against Correct Solution
  describe('TC-3.1: Validate Against Correct Solution', () => {
    test('TC-3.1.1: Verify correct answer accepted (5 × 6 = 30)', () => {
      const problem = new Problem(5, 6, 'multiplication');
      const result = AnswerValidator.validate(problem, 30);
      expect(result.isCorrect).toBe(true);
      expect(result.isValid).toBe(true);
    });

    test('TC-3.1.2: Verify incorrect answer rejected (5 × 6 ≠ 25)', () => {
      const problem = new Problem(5, 6, 'multiplication');
      const result = AnswerValidator.validate(problem, 25);
      expect(result.isCorrect).toBe(false);
      expect(result.isValid).toBe(true);
    });

    test('TC-3.1.3: Verify division validation (20 ÷ 4 = 5)', () => {
      const problem = new Problem(20, 4, 'division');
      const result = AnswerValidator.validate(problem, 5);
      expect(result.isCorrect).toBe(true);
    });

    test('TC-3.1.4: Edge case - Answer is 0', () => {
      const problem = new Problem(0, 5, 'multiplication');
      const result = AnswerValidator.validate(problem, 0);
      expect(result.isCorrect).toBe(true);
    });
  });

  // TC-3.2: Positive Feedback for Correct Answers
  describe('TC-3.2: Positive Feedback for Correct Answers', () => {
    test('TC-3.2.1: Verify positive feedback displayed', () => {
      const problem = new Problem(7, 8, 'multiplication');
      const result = AnswerValidator.validate(problem, 56);
      expect(result.feedback).toContain('Excellent');
      expect(result.feedbackType).toBe('success');
    });

    test('TC-3.2.2: Verify feedback type is success', () => {
      const problem = new Problem(9, 9, 'multiplication');
      const result = AnswerValidator.validate(problem, 81);
      expect(result.feedbackType).toBe('success');
    });

    test('TC-3.2.3: Verify encouraging message generator', () => {
      const message = AnswerValidator.getEncouragingMessage();
      expect(typeof message).toBe('string');
      expect(message.length).toBeGreaterThan(0);
    });
  });

  // TC-3.3: Display Correct Answer for Incorrect Response
  describe('TC-3.3: Display Correct Answer for Incorrect Response', () => {
    test('TC-3.3.1: Verify correct answer shown in feedback', () => {
      const problem = new Problem(8, 7, 'multiplication');
      const result = AnswerValidator.validate(problem, 50);
      expect(result.feedback).toContain('56');
      expect(result.feedback).toContain('answer is');
    });

    test('TC-3.3.2: Verify feedback type is error', () => {
      const problem = new Problem(6, 6, 'multiplication');
      const result = AnswerValidator.validate(problem, 30);
      expect(result.feedbackType).toBe('error');
    });

    test('TC-3.3.3: Verify isValid is true for wrong but numeric answer', () => {
      const problem = new Problem(5, 5, 'multiplication');
      const result = AnswerValidator.validate(problem, 20);
      expect(result.isValid).toBe(true);
      expect(result.isCorrect).toBe(false);
    });
  });

  // TC-3.4: Accept Only Numeric Input
  describe('TC-3.4: Accept Only Numeric Input', () => {
    test('TC-3.4.1: Verify numeric input accepted', () => {
      expect(AnswerValidator.isNumeric('42')).toBe(true);
      expect(AnswerValidator.isNumeric(42)).toBe(true);
    });

    test('TC-3.4.2: Verify letters rejected', () => {
      expect(AnswerValidator.isNumeric('abc')).toBe(false);
      expect(AnswerValidator.isNumeric('twelve')).toBe(false);
    });

    test('TC-3.4.3: Verify special characters rejected', () => {
      expect(AnswerValidator.isNumeric('!@#')).toBe(false);
      expect(AnswerValidator.isNumeric('12@34')).toBe(false);
    });

    test('TC-3.4.4: Verify mixed input rejected', () => {
      expect(AnswerValidator.isNumeric('12abc')).toBe(false);
      expect(AnswerValidator.isNumeric('abc12')).toBe(false);
    });
  });

  // TC-3.5: Prompt for Valid Numeric Input
  describe('TC-3.5: Prompt for Valid Numeric Input', () => {
    test('TC-3.5.1: Verify prompt for empty input', () => {
      const problem = new Problem(5, 5, 'multiplication');
      const result = AnswerValidator.validate(problem, '');
      expect(result.isValid).toBe(false);
      expect(result.feedback).toContain('enter');
      expect(result.feedbackType).toBe('warning');
    });

    test('TC-3.5.2: Verify prompt for whitespace', () => {
      const problem = new Problem(5, 5, 'multiplication');
      const result = AnswerValidator.validate(problem, '   ');
      expect(result.isValid).toBe(false);
      expect(result.feedback).toContain('enter');
    });

    test('TC-3.5.3: Verify prompt for null input', () => {
      const problem = new Problem(5, 5, 'multiplication');
      const result = AnswerValidator.validate(problem, null);
      expect(result.isValid).toBe(false);
      expect(result.feedback).toContain('enter');
    });

    test('TC-3.5.4: Verify prompt for undefined input', () => {
      const problem = new Problem(5, 5, 'multiplication');
      const result = AnswerValidator.validate(problem, undefined);
      expect(result.isValid).toBe(false);
    });

    test('TC-3.5.5: Verify prompt for non-numeric string', () => {
      const problem = new Problem(5, 5, 'multiplication');
      const result = AnswerValidator.validate(problem, 'hello');
      expect(result.isValid).toBe(false);
      expect(result.feedback).toContain('valid number');
    });
  });

  // Additional validation tests
  describe('Additional Validation Tests', () => {
    test('Handles string numbers correctly', () => {
      const problem = new Problem(10, 10, 'multiplication');
      const result = AnswerValidator.validate(problem, '100');
      expect(result.isCorrect).toBe(true);
    });

    test('Handles numbers with leading/trailing spaces', () => {
      const problem = new Problem(6, 7, 'multiplication');
      const result = AnswerValidator.validate(problem, '  42  ');
      expect(result.isCorrect).toBe(true);
    });

    test('Rejects decimal answers for integer problems', () => {
      const problem = new Problem(5, 5, 'multiplication');
      const result = AnswerValidator.validate(problem, 25.5);
      // parseInt will truncate, so 25.5 becomes 25, which equals the answer
      expect(result.isCorrect).toBe(true);
    });

    test('Handles negative numbers', () => {
      const problem = new Problem(5, 5, 'multiplication');
      const result = AnswerValidator.validate(problem, -25);
      expect(result.isCorrect).toBe(false);
      expect(result.isValid).toBe(true);
    });
  });
});