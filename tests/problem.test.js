/**
 * Problem Generation Tests (TC-1.x)
 * Tests for Requirements 1.1, 1.2, 1.3, 1.4, 1.5
 */

const { Problem, ProblemGenerator } = require('../src/Problem');

describe('Problem Generation (TC-1.x)', () => {
  let generator;

  beforeEach(() => {
    generator = new ProblemGenerator({
      multiplication: { maxOperand1: 10, maxOperand2: 10 },
      division: { maxDividend: 100, maxDivisor: 10 }
    });
  });

  // TC-1.1: Multiplication Problem Generation
  describe('TC-1.1: Multiplication Problem Generation', () => {
    test('TC-1.1.1: Verify multiplication problems are generated', () => {
      const problem = generator.generateMultiplication();
      expect(problem).toBeDefined();
      expect(problem.operation).toBe('multiplication');
      expect(problem.toString()).toMatch(/\d+ × \d+ = \?/);
    });

    test('TC-1.1.2: Verify factors are randomly selected', () => {
      const problems = [];
      for (let i = 0; i < 20; i++) {
        problems.push(generator.generateMultiplication());
      }
      // Check that not all problems are identical
      const uniqueProblems = new Set(problems.map(p => `${p.operand1}x${p.operand2}`));
      expect(uniqueProblems.size).toBeGreaterThan(1);
    });

    test('TC-1.1.3: Verify multiplication symbol displayed', () => {
      const problem = generator.generateMultiplication();
      expect(problem.toString()).toContain('×');
    });
  });

  // TC-1.2: Division Problem Generation
  describe('TC-1.2: Division Problem Generation', () => {
    test('TC-1.2.1: Verify division problems are generated', () => {
      const problem = generator.generateDivision();
      expect(problem).toBeDefined();
      expect(problem.operation).toBe('division');
      expect(problem.toString()).toMatch(/\d+ ÷ \d+ = \?/);
    });

    test('TC-1.2.2: Verify dividends and divisors are random', () => {
      const problems = [];
      for (let i = 0; i < 20; i++) {
        problems.push(generator.generateDivision());
      }
      const uniqueProblems = new Set(problems.map(p => `${p.operand1}/${p.operand2}`));
      expect(uniqueProblems.size).toBeGreaterThan(1);
    });

    test('TC-1.2.3: Verify division symbol displayed', () => {
      const problem = generator.generateDivision();
      expect(problem.toString()).toContain('÷');
    });
  });

  // TC-1.3: Whole Number Quotients
  describe('TC-1.3: Whole Number Quotients', () => {
    test('TC-1.3.1: Verify quotient is whole number', () => {
      const problem = generator.generateDivision();
      const quotient = problem.operand1 / problem.operand2;
      expect(Number.isInteger(quotient)).toBe(true);
    });

    test('TC-1.3.2: Verify 100 division problems have whole quotients', () => {
      for (let i = 0; i < 100; i++) {
        const problem = generator.generateDivision();
        const quotient = problem.operand1 / problem.operand2;
        expect(Number.isInteger(quotient)).toBe(true);
      }
    });

    test('TC-1.3.3: Edge case - Small divisor', () => {
      const smallDivisorGenerator = new ProblemGenerator({
        multiplication: { maxOperand1: 10, maxOperand2: 10 },
        division: { maxDividend: 20, maxDivisor: 2 }
      });
      for (let i = 0; i < 20; i++) {
        const problem = smallDivisorGenerator.generateDivision();
        const quotient = problem.operand1 / problem.operand2;
        expect(Number.isInteger(quotient)).toBe(true);
      }
    });
  });

  // TC-1.4: Respect Maximum Value Settings
  describe('TC-1.4: Respect Maximum Value Settings', () => {
    test('TC-1.4.1: Verify multiplication respects max operand 1', () => {
      const customGenerator = new ProblemGenerator({
        multiplication: { maxOperand1: 5, maxOperand2: 10 },
        division: { maxDividend: 100, maxDivisor: 10 }
      });
      for (let i = 0; i < 20; i++) {
        const problem = customGenerator.generateMultiplication();
        expect(problem.operand1).toBeLessThanOrEqual(5);
        expect(problem.operand1).toBeGreaterThanOrEqual(1);
      }
    });

    test('TC-1.4.2: Verify multiplication respects max operand 2', () => {
      const customGenerator = new ProblemGenerator({
        multiplication: { maxOperand1: 20, maxOperand2: 10 },
        division: { maxDividend: 100, maxDivisor: 10 }
      });
      for (let i = 0; i < 20; i++) {
        const problem = customGenerator.generateMultiplication();
        expect(problem.operand2).toBeLessThanOrEqual(10);
        expect(problem.operand2).toBeGreaterThanOrEqual(1);
      }
    });

    test('TC-1.4.3: Verify division respects max dividend', () => {
      const customGenerator = new ProblemGenerator({
        multiplication: { maxOperand1: 10, maxOperand2: 10 },
        division: { maxDividend: 50, maxDivisor: 10 }
      });
      for (let i = 0; i < 20; i++) {
        const problem = customGenerator.generateDivision();
        expect(problem.operand1).toBeLessThanOrEqual(50);
      }
    });

    test('TC-1.4.4: Verify division respects max divisor', () => {
      const customGenerator = new ProblemGenerator({
        multiplication: { maxOperand1: 10, maxOperand2: 10 },
        division: { maxDividend: 100, maxDivisor: 5 }
      });
      for (let i = 0; i < 20; i++) {
        const problem = customGenerator.generateDivision();
        expect(problem.operand2).toBeLessThanOrEqual(5);
        expect(problem.operand2).toBeGreaterThanOrEqual(1);
      }
    });

    test('TC-1.4.5: Edge case - Minimum settings', () => {
      const minGenerator = new ProblemGenerator({
        multiplication: { maxOperand1: 1, maxOperand2: 1 },
        division: { maxDividend: 1, maxDivisor: 1 }
      });
      const multProblem = minGenerator.generateMultiplication();
      expect(multProblem.operand1).toBe(1);
      expect(multProblem.operand2).toBe(1);
      expect(multProblem.answer).toBe(1);
    });
  });

  // TC-1.5: Clear Readable Format
  describe('TC-1.5: Clear Readable Format', () => {
    test('TC-1.5.1: Verify problem toString format', () => {
      const problem = new Problem(5, 6, 'multiplication');
      expect(problem.toString()).toBe('5 × 6 = ?');
    });

    test('TC-1.5.2: Verify division toString format', () => {
      const problem = new Problem(20, 4, 'division');
      expect(problem.toString()).toBe('20 ÷ 4 = ?');
    });

    test('TC-1.5.3: Verify problem type classification', () => {
      const problem1 = new Problem(5, 6, 'multiplication');
      expect(problem1.problemType).toBe('mult_1digit_1digit');
      
      const problem2 = new Problem(12, 5, 'multiplication');
      expect(problem2.problemType).toBe('mult_2digit_1digit');
      
      const problem3 = new Problem(50, 5, 'division');
      expect(problem3.problemType).toBe('div_2digit_1digit');
    });
  });

  // Problem class direct tests
  describe('Problem Class', () => {
    test('Multiplication answer calculation', () => {
      const problem = new Problem(7, 8, 'multiplication');
      expect(problem.answer).toBe(56);
    });

    test('Division answer calculation', () => {
      const problem = new Problem(42, 6, 'division');
      expect(problem.answer).toBe(7);
    });

    test('Problem has timestamp', () => {
      const before = Date.now();
      const problem = new Problem(5, 5, 'multiplication');
      const after = Date.now();
      expect(problem.timestamp).toBeGreaterThanOrEqual(before);
      expect(problem.timestamp).toBeLessThanOrEqual(after);
    });
  });
});