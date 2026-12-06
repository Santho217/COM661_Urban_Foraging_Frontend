import { HarvestCalculator } from './harvest-calculator';

describe('Harvest Calculator', () => {
  let calculator: HarvestCalculator;

  beforeEach(() => {
    calculator = new HarvestCalculator();
  });

  it('calculates the example quantities', () => {
    calculator.calculateHarvest();

    const result = calculator.result();

    expect(result).not.toBeNull();
    expect(result?.remainingGrams).toBe(750);
    expect(result?.gramsPerPortion).toBe(50);
    expect(result?.percentageUsed).toBe(25);
    expect(result?.exceedsLimit).toBe(false);
  });

  it('warns when the fictional limit is exceeded', () => {
    calculator.updateHarvestedWeight('1200');
    calculator.calculateHarvest();

    expect(calculator.result()?.exceedsLimit).toBe(true);
    expect(calculator.result()?.remainingGrams).toBe(0);
  });

  it('rejects invalid portions', () => {
    calculator.updateNumberOfPortions('0');
    calculator.calculateHarvest();

    expect(calculator.result()).toBeNull();
    expect(calculator.error()).toContain('valid quantities');
  });

  it('resets the inputs and result', () => {
    calculator.updateHarvestedWeight('900');
    calculator.calculateHarvest();
    calculator.resetCalculator();

    expect(calculator.harvestedWeight()).toBe('250');
    expect(calculator.scenarioLimit()).toBe('1000');
    expect(calculator.numberOfPortions()).toBe('5');
    expect(calculator.result()).toBeNull();
  });
});