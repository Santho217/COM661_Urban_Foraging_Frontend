
import { Component, signal } from '@angular/core';

// ==========================================
// HARVEST CALCULATOR RESULT
// ==========================================

interface HarvestResult {
  harvestedGrams: number;
  scenarioLimitGrams: number;
  portions: number;
  remainingGrams: number;
  gramsPerPortion: number;
  percentageUsed: number;
  exceedsLimit: boolean;
}

// ==========================================
// HARVEST CALCULATOR COMPONENT
// ==========================================

@Component({
  selector: 'app-harvest-calculator',
  standalone: true,
  imports: [],
  templateUrl: './harvest-calculator.html',
  styleUrl: './harvest-calculator.css'
})
export class HarvestCalculator {

  // Demonstration inputs

  harvestedWeight = signal('250');

  scenarioLimit = signal('1000');

  numberOfPortions = signal('5');

  // Result and error messages

  result = signal<HarvestResult | null>(null);

  error = signal('');

  // ========================================
  // UPDATE INPUTS
  // ========================================

  updateHarvestedWeight(value: string): void {
    this.harvestedWeight.set(value);
    this.clearResult();
  }

  updateScenarioLimit(value: string): void {
    this.scenarioLimit.set(value);
    this.clearResult();
  }

  updateNumberOfPortions(value: string): void {
    this.numberOfPortions.set(value);
    this.clearResult();
  }

  // ========================================
  // CALCULATE DEMONSTRATION HARVEST
  // ========================================

  calculateHarvest(event?: Event): void {

    event?.preventDefault();

    this.error.set('');
    this.result.set(null);

    const harvested = Number(
      this.harvestedWeight()
    );

    const limit = Number(
      this.scenarioLimit()
    );

    const portions = Number(
      this.numberOfPortions()
    );

    // Validate inputs

    if (
      !this.harvestedWeight().trim() ||
      !this.scenarioLimit().trim() ||
      !this.numberOfPortions().trim() ||
      !Number.isFinite(harvested) ||
      !Number.isFinite(limit) ||
      !Number.isFinite(portions) ||
      harvested < 0 ||
      limit <= 0 ||
      !Number.isInteger(portions) ||
      portions <= 0
    ) {

      this.error.set(
        'Enter valid quantities and at least one portion.'
      );

      return;

    }

    // Calculate remaining demonstration allowance

    const remaining = Math.max(
      0,
      limit - harvested
    );

    // Calculate quantity per portion

    const perPortion = harvested / portions;

    // Calculate percentage of fictional limit used

    const percentage = (
      harvested / limit
    ) * 100;

    // Check against user-defined fictional limit

    const exceedsLimit = harvested > limit;

    // Store results

    this.result.set({

      harvestedGrams: harvested,

      scenarioLimitGrams: limit,

      portions: portions,

      remainingGrams: Math.round(
        remaining * 10
      ) / 10,

      gramsPerPortion: Math.round(
        perPortion * 10
      ) / 10,

      percentageUsed: Math.round(
        percentage * 10
      ) / 10,

      exceedsLimit: exceedsLimit

    });

  }

  // ========================================
  // CLEAR PREVIOUS RESULTS
  // ========================================

  clearResult(): void {

    this.result.set(null);

    this.error.set('');

  }

  // ========================================
  // RESET CALCULATOR
  // ========================================

  resetCalculator(): void {

    this.harvestedWeight.set('250');

    this.scenarioLimit.set('1000');

    this.numberOfPortions.set('5');

    this.result.set(null);

    this.error.set('');

  }

}
