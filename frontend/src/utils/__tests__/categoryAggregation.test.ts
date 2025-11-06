import { aggregateByCategory, AggregatedCategory } from '../categoryAggregation';
import { Asset } from '../../types';

describe('aggregateByCategory', () => {
  describe('Base metrics calculation', () => {
    it('should aggregate assets with all hasRichMetrics: false (only base metrics)', () => {
      const assets: Asset[] = [
        {
          id: '1',
          text: 'Asset 1',
          category: 'Discount',
          impressions: 1000,
          opportunities: 5000,
          efficiency: 20,
          hasRichMetrics: false
        },
        {
          id: '2',
          text: 'Asset 2',
          category: 'Discount',
          impressions: 2000,
          opportunities: 6000,
          efficiency: 33.33,
          hasRichMetrics: false
        },
        {
          id: '3',
          text: 'Asset 3',
          category: 'Premium',
          impressions: 500,
          opportunities: 1000,
          efficiency: 50,
          hasRichMetrics: false
        }
      ];

      const result = aggregateByCategory(assets);

      expect(result).toHaveLength(2);

      const discount = result.find(c => c.category === 'Discount')!;
      expect(discount.assetCount).toBe(2);
      expect(discount.impressions).toBe(3000);
      expect(discount.opportunities).toBe(11000);
      expect(discount.efficiency).toBeCloseTo(26.665, 2);
      expect(discount.richMetricsCount).toBe(0);
      expect(discount.clicks).toBeNull();
      expect(discount.conversions).toBeNull();
      expect(discount.ctr).toBeNull();
      expect(discount.cvr).toBeNull();
      expect(discount.cpc).toBeNull();
      expect(discount.cpa).toBeNull();
      expect(discount.revenue).toBeNull();
      expect(discount.spend).toBeNull();
      expect(discount.roas).toBeNull();

      const premium = result.find(c => c.category === 'Premium')!;
      expect(premium.assetCount).toBe(1);
      expect(premium.impressions).toBe(500);
      expect(premium.opportunities).toBe(1000);
      expect(premium.efficiency).toBe(50);
      expect(premium.richMetricsCount).toBe(0);
    });

    it('should handle empty category (0 assets)', () => {
      const assets: Asset[] = [];

      const result = aggregateByCategory(assets);

      expect(result).toHaveLength(0);
    });

    it('should handle single asset category', () => {
      const assets: Asset[] = [
        {
          id: '1',
          text: 'Asset 1',
          category: 'Discount',
          impressions: 1000,
          opportunities: 5000,
          efficiency: 20,
          hasRichMetrics: false
        }
      ];

      const result = aggregateByCategory(assets);

      expect(result).toHaveLength(1);
      expect(result[0].assetCount).toBe(1);
      expect(result[0].impressions).toBe(1000);
      expect(result[0].opportunities).toBe(5000);
      expect(result[0].efficiency).toBe(20);
    });
  });

  describe('Rich metrics calculation', () => {
    it('should aggregate assets with all hasRichMetrics: true (all metrics)', () => {
      const assets: Asset[] = [
        {
          id: '1',
          text: 'Asset 1',
          category: 'Discount',
          impressions: 1000,
          opportunities: 5000,
          efficiency: 20,
          hasRichMetrics: true,
          clicks: 100,
          conversions: 10,
          ctr: 10,
          cvr: 10,
          cpc: 2.5,
          cpa: 25,
          revenue: 500,
          spend: 250,
          roas: 2
        },
        {
          id: '2',
          text: 'Asset 2',
          category: 'Discount',
          impressions: 2000,
          opportunities: 6000,
          efficiency: 33.33,
          hasRichMetrics: true,
          clicks: 200,
          conversions: 20,
          ctr: 10,
          cvr: 10,
          cpc: 3,
          cpa: 30,
          revenue: 1000,
          spend: 600,
          roas: 1.67
        }
      ];

      const result = aggregateByCategory(assets);

      expect(result).toHaveLength(1);

      const discount = result[0];
      expect(discount.category).toBe('Discount');
      expect(discount.assetCount).toBe(2);
      expect(discount.richMetricsCount).toBe(2);

      // Summed metrics
      expect(discount.clicks).toBe(300);
      expect(discount.conversions).toBe(30);
      expect(discount.revenue).toBe(1500);
      expect(discount.spend).toBe(850);

      // Averaged metrics
      expect(discount.ctr).toBe(10);
      expect(discount.cvr).toBe(10);
      expect(discount.cpc).toBe(2.75);
      expect(discount.cpa).toBe(27.5);
      expect(discount.roas).toBeCloseTo(1.835, 2);
    });

    it('should handle mixed hasRichMetrics (some true, some false)', () => {
      const assets: Asset[] = [
        {
          id: '1',
          text: 'Asset 1',
          category: 'Discount',
          impressions: 1000,
          opportunities: 5000,
          efficiency: 20,
          hasRichMetrics: true,
          clicks: 100,
          conversions: 10,
          ctr: 10,
          cvr: 10,
          cpc: 2.5,
          cpa: 25,
          revenue: 500,
          spend: 250,
          roas: 2
        },
        {
          id: '2',
          text: 'Asset 2',
          category: 'Discount',
          impressions: 2000,
          opportunities: 6000,
          efficiency: 33.33,
          hasRichMetrics: false
        },
        {
          id: '3',
          text: 'Asset 3',
          category: 'Discount',
          impressions: 1500,
          opportunities: 4000,
          efficiency: 37.5,
          hasRichMetrics: true,
          clicks: 150,
          conversions: 15,
          ctr: 10,
          cvr: 10,
          cpc: 3,
          cpa: 30,
          revenue: 750,
          spend: 450,
          roas: 1.67
        }
      ];

      const result = aggregateByCategory(assets);

      expect(result).toHaveLength(1);

      const discount = result[0];
      expect(discount.assetCount).toBe(3);
      expect(discount.richMetricsCount).toBe(2);

      // Base metrics include all assets
      expect(discount.impressions).toBe(4500);
      expect(discount.opportunities).toBe(15000);
      expect(discount.efficiency).toBeCloseTo(30.277, 2);

      // Rich metrics only from assets with hasRichMetrics: true
      expect(discount.clicks).toBe(250);
      expect(discount.conversions).toBe(25);
      expect(discount.revenue).toBe(1250);
      expect(discount.spend).toBe(700);
      expect(discount.ctr).toBe(10);
      expect(discount.cvr).toBe(10);
      expect(discount.cpc).toBe(2.75);
      expect(discount.cpa).toBe(27.5);
      expect(discount.roas).toBeCloseTo(1.835, 2);
    });

    it('should handle null values in rich metrics (exclude from averages)', () => {
      const assets: Asset[] = [
        {
          id: '1',
          text: 'Asset 1',
          category: 'Discount',
          impressions: 1000,
          opportunities: 5000,
          efficiency: 20,
          hasRichMetrics: true,
          clicks: 100,
          conversions: 10,
          ctr: 10,
          cvr: null, // null value
          cpc: 2.5,
          cpa: null, // null value
          revenue: 500,
          spend: 250,
          roas: 2
        },
        {
          id: '2',
          text: 'Asset 2',
          category: 'Discount',
          impressions: 2000,
          opportunities: 6000,
          efficiency: 33.33,
          hasRichMetrics: true,
          clicks: 200,
          conversions: 20,
          ctr: 10,
          cvr: 10,
          cpc: 3,
          cpa: 30,
          revenue: 1000,
          spend: 600,
          roas: null // null value
        }
      ];

      const result = aggregateByCategory(assets);

      expect(result).toHaveLength(1);

      const discount = result[0];
      expect(discount.richMetricsCount).toBe(2);

      // Summed metrics treat null as 0
      expect(discount.clicks).toBe(300);
      expect(discount.conversions).toBe(30);
      expect(discount.revenue).toBe(1500);
      expect(discount.spend).toBe(850);

      // Averaged metrics exclude nulls
      expect(discount.ctr).toBe(10); // Average of [10, 10]
      expect(discount.cvr).toBe(10); // Average of [10] (excludes null)
      expect(discount.cpc).toBe(2.75); // Average of [2.5, 3]
      expect(discount.cpa).toBe(30); // Average of [30] (excludes null)
      expect(discount.roas).toBe(2); // Average of [2] (excludes null)
    });

    it('should handle all null values in averaged rich metrics', () => {
      const assets: Asset[] = [
        {
          id: '1',
          text: 'Asset 1',
          category: 'Discount',
          impressions: 1000,
          opportunities: 5000,
          efficiency: 20,
          hasRichMetrics: true,
          clicks: 100,
          conversions: 10,
          ctr: null,
          cvr: null,
          cpc: null,
          cpa: null,
          revenue: 500,
          spend: 250,
          roas: null
        }
      ];

      const result = aggregateByCategory(assets);

      expect(result).toHaveLength(1);

      const discount = result[0];
      expect(discount.richMetricsCount).toBe(1);

      // Summed metrics
      expect(discount.clicks).toBe(100);
      expect(discount.conversions).toBe(10);
      expect(discount.revenue).toBe(500);
      expect(discount.spend).toBe(250);

      // Averaged metrics are all null (no valid values)
      expect(discount.ctr).toBeNull();
      expect(discount.cvr).toBeNull();
      expect(discount.cpc).toBeNull();
      expect(discount.cpa).toBeNull();
      expect(discount.roas).toBeNull();
    });
  });

  describe('Multiple categories', () => {
    it('should aggregate multiple categories correctly', () => {
      const assets: Asset[] = [
        {
          id: '1',
          text: 'Asset 1',
          category: 'Discount',
          impressions: 1000,
          opportunities: 5000,
          efficiency: 20,
          hasRichMetrics: true,
          clicks: 100,
          conversions: 10,
          ctr: 10,
          cvr: 10,
          cpc: 2.5,
          cpa: 25,
          revenue: 500,
          spend: 250,
          roas: 2
        },
        {
          id: '2',
          text: 'Asset 2',
          category: 'Premium',
          impressions: 2000,
          opportunities: 6000,
          efficiency: 33.33,
          hasRichMetrics: false
        },
        {
          id: '3',
          text: 'Asset 3',
          category: 'Seasonal',
          impressions: 1500,
          opportunities: 4000,
          efficiency: 37.5,
          hasRichMetrics: true,
          clicks: 150,
          conversions: 15,
          ctr: 10,
          cvr: 10,
          cpc: 3,
          cpa: 30,
          revenue: 750,
          spend: 450,
          roas: 1.67
        }
      ];

      const result = aggregateByCategory(assets);

      expect(result).toHaveLength(3);
      expect(result.map(c => c.category).sort()).toEqual(['Discount', 'Premium', 'Seasonal']);

      const discount = result.find(c => c.category === 'Discount')!;
      expect(discount.assetCount).toBe(1);
      expect(discount.richMetricsCount).toBe(1);

      const premium = result.find(c => c.category === 'Premium')!;
      expect(premium.assetCount).toBe(1);
      expect(premium.richMetricsCount).toBe(0);
      expect(premium.clicks).toBeNull();

      const seasonal = result.find(c => c.category === 'Seasonal')!;
      expect(seasonal.assetCount).toBe(1);
      expect(seasonal.richMetricsCount).toBe(1);
    });
  });

  describe('Edge cases', () => {
    it('should handle zero values in summed metrics', () => {
      const assets: Asset[] = [
        {
          id: '1',
          text: 'Asset 1',
          category: 'Discount',
          impressions: 1000,
          opportunities: 5000,
          efficiency: 20,
          hasRichMetrics: true,
          clicks: 0,
          conversions: 0,
          ctr: 0,
          cvr: 0,
          cpc: 0,
          cpa: 0,
          revenue: 0,
          spend: 0,
          roas: 0
        }
      ];

      const result = aggregateByCategory(assets);

      expect(result).toHaveLength(1);

      const discount = result[0];
      expect(discount.clicks).toBe(0);
      expect(discount.conversions).toBe(0);
      expect(discount.revenue).toBe(0);
      expect(discount.spend).toBe(0);
      expect(discount.ctr).toBe(0);
      expect(discount.cvr).toBe(0);
      expect(discount.cpc).toBe(0);
      expect(discount.cpa).toBe(0);
      expect(discount.roas).toBe(0);
    });

    it('should handle assets with undefined rich metrics fields', () => {
      const assets: Asset[] = [
        {
          id: '1',
          text: 'Asset 1',
          category: 'Discount',
          impressions: 1000,
          opportunities: 5000,
          efficiency: 20,
          hasRichMetrics: true,
          clicks: 100,
          conversions: 10
          // Other rich metrics are undefined
        }
      ];

      const result = aggregateByCategory(assets);

      expect(result).toHaveLength(1);

      const discount = result[0];
      expect(discount.clicks).toBe(100);
      expect(discount.conversions).toBe(10);
      expect(discount.revenue).toBe(0); // undefined treated as 0 in sum
      expect(discount.spend).toBe(0);
      expect(discount.ctr).toBeNull(); // No valid values
      expect(discount.cvr).toBeNull();
      expect(discount.cpc).toBeNull();
      expect(discount.cpa).toBeNull();
      expect(discount.roas).toBeNull();
    });
  });
});
