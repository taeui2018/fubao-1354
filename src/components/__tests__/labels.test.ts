import { describe, expect, it } from 'vitest';
import { EVENTS } from '../../data/events';
import { deltaEntries, formatSigned, withDirection } from '../labels';

describe('표시 문구', () => {
  it.each([
    ['2021년 7월', '2021년 7월로'],
    ['2024년 4월 3일', '2024년 4월 3일로'],
    ['2022년 봄', '2022년 봄으로'],
    ['바다', '바다로'],
  ])('%s → %s', (word, expected) => {
    expect(withDirection(word)).toBe(expected);
  });

  it('모든 날짜 문구는 한글로 끝나서 조사를 붙일 수 있다', () => {
    for (const { dateLabel } of EVENTS) expect(dateLabel).toMatch(/[가-힣]$/);
  });

  it('변화량은 0을 빼고 부호와 함께 표시한다', () => {
    expect(deltaEntries({ condition: -5, health: 6, bond: 0 })).toEqual([
      ['health', 6],
      ['condition', -5],
    ]);
    expect([formatSigned(6), formatSigned(-5)]).toEqual(['+6', '-5']);
  });
});
