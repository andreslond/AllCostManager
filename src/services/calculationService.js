class CalculationService {
  static calculateRecipeCost(lines) {
    return lines.reduce((total, line) => total + parseFloat(line.line_total_cost || 0), 0);
  }
  static calculateMargin(salePrice, cost) {
    return parseFloat(salePrice) - cost;
  }
  static calculateCostPercentage(cost, salePrice) {
    return cost > 0 ? (cost / parseFloat(salePrice)) * 100 : 0;
  }
}
module.exports = CalculationService;