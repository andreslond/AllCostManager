const CalculationService = require('../../../src/services/calculationService');

describe('CalculationService', () => {
  describe('calculateRecipeCost', () => {
    it('should calculate total cost correctly', () => {
      const lines = [
        { line_total_cost: 10.5 },
        { line_total_cost: 5.25 },
        { line_total_cost: 2.0 }
      ];
      const result = CalculationService.calculateRecipeCost(lines);
      expect(result).toBe(17.75);
    });

    it('should handle empty lines', () => {
      const result = CalculationService.calculateRecipeCost([]);
      expect(result).toBe(0);
    });
  });

  describe('calculateMargin', () => {
    it('should calculate margin correctly', () => {
      const result = CalculationService.calculateMargin(100, 70);
      expect(result).toBe(30);
    });
  });

  describe('calculateCostPercentage', () => {
    it('should calculate cost percentage correctly', () => {
      const result = CalculationService.calculateCostPercentage(25, 100);
      expect(result).toBe(25);
    });

    it('should handle zero sale price', () => {
      const result = CalculationService.calculateCostPercentage(25, 0);
      expect(result).toBe(0);
    });
  });
});