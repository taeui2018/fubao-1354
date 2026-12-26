import type { Act, ConditionTier, Expression, StatDelta, StatKey } from '../types/game';

export const STAT_LABEL: Readonly<Record<StatKey, string>> = {
  health: '건강',
  bond: '애착',
  independence: '자립심',
  condition: '컨디션',
};

export const CONDITION_LABEL: Readonly<Record<ConditionTier, string>> = {
  best: '최상',
  normal: '보통',
  poor: '난조',
};

export const ACT_TITLE: Readonly<Record<Act, string>> = {
  1: '탄생과 기적',
  2: '장난꾸러기 뚠빵이',
  3: '홀로서기',
  4: '마지막 사계절',
  5: '안녕, 푸바오',
};

export const EXPRESSION_LABEL: Readonly<Record<Expression, string>> = {
  happy: '행복해요',
  calm: '평온해요',
  sleepy: '졸려요',
  curious: '궁금해요',
  playful: '신나요',
  sad: '시무룩해요',
  brave: '씩씩해요',
};

export function formatSigned(value: number): string {
  return value > 0 ? `+${value}` : `${value}`;
}

export function deltaEntries(delta: StatDelta): [StatKey, number][] {
  return (Object.keys(STAT_LABEL) as StatKey[]).flatMap((key) => {
    const value = delta[key];
    return value ? [[key, value] as [StatKey, number]] : [];
  });
}

/** 받침에 맞춰 '로/으로'를 붙입니다. 받침이 없거나 ㄹ이면 '로'입니다. (7월로, 봄으로) */
export function withDirection(word: string): string {
  const finalConsonant = (word.charCodeAt(word.length - 1) - 0xac00) % 28;
  return finalConsonant === 0 || finalConsonant === 8 ? `${word}로` : `${word}으로`;
}
