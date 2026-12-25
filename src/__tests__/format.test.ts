import { formatINR } from '../lib/format';

describe('formatINR', () => {
  it('formats 123456.78 with Indian grouping and Rs symbol', () => {
    expect(formatINR(123456.78)).toBe('Rs 1,23,456.78');
  });

  it('handles zero amount', () => {
    expect(formatINR(0)).toBe('Rs 0.00');
  });

  it('formats decimals with exactly two fractional digits', () => {
    expect(formatINR(99.5)).toBe('Rs 99.50');
  });
});
