import type { EndingDef, EndingId, ImprintDef, ImprintId } from '../types/game';

/** 팬게임 고지. 타이틀과 엔딩 화면에 표시합니다. */
export const FAN_GAME_NOTICE =
  '비상업적 팬게임입니다. 일상 속 사건과 시기, 대사와 편지는 창작이며, 에버랜드 및 실제 인물의 공식 입장과 무관합니다.';

export const IMPRINTS: Readonly<Record<ImprintId, ImprintDef>> = {
  imp_diary: {
    id: 'imp_diary',
    name: '197g의 포육일기',
    icon: '📔',
    description: '손바닥보다 작던 날부터 하루도 빠짐없이 적어 내려간 성장 기록.',
    giftLine: '첫 장에 "197g"이라고 적힌 포육일기의 사본을 케이지 곁 서류 가방에 넣었다.',
  },
  imp_first_step: {
    id: 'imp_first_step',
    name: '할부지 손잡은 첫걸음',
    icon: '🐾',
    description: '뒤뚱거리면서도 끝까지 놓지 않았던 손. 그날의 작은 발자국.',
    giftLine: '첫돌에 할부지 손을 잡고 걷던 날의 발자국 사진을 케이지에서 잘 보이는 곳에 붙였다.',
  },
  imp_glasses: {
    id: 'imp_glasses',
    name: '대나무 안경',
    icon: '👓',
    description: '할부지가 대나무를 깎아 만든 세상에 하나뿐인 안경.',
    giftLine: '손때 묻은 대나무 안경을 깨끗이 닦아 케이지 한쪽에 놓았다.',
  },
  imp_flower: {
    id: 'imp_flower',
    name: '유채꽃 화관',
    icon: '🌼',
    description: '노란 봄을 엮어 머리에 얹어 준 날의 향기.',
    giftLine: '봄 향기가 남은 유채꽃 화관을 케이지 손잡이에 살며시 걸었다.',
  },
  imp_hug: {
    id: 'imp_hug',
    name: '엄마와의 마지막 포옹',
    icon: '🤍',
    description: '홀로서기를 앞두고 아이바오의 품에 오래 안겨 있던 시간.',
    giftLine: '아이바오의 냄새가 밴 대나무 잎을 케이지 바닥에 폭신하게 깔았다.',
  },
  imp_brave: {
    id: 'imp_brave',
    name: '씩씩한 홀로서기',
    icon: '🎋',
    description: '엄마에게 인사를 건네고 혼자 걸어 들어간 방사장의 첫 아침.',
    giftLine: '혼자 처음 부러뜨렸던 굵은 대나무 한 토막을 케이지 안에 넣었다.',
  },
};

export const ENDINGS: Readonly<Record<EndingId, EndingDef>> = {
  title_perfect: {
    id: 'title_perfect',
    hint: '건강·애착·자립심을 모두 아주 높게',
    title: '행복을 주는 보물, 완벽한 푸바오',
    icon: '👑',
    imageKey: 'ending_perfect',
    expression: 'happy',
    letter: [
      '푸바오에게.',
      '건강하게 자라 주었고, 마음껏 사랑해 주었고, 혼자서도 씩씩하게 서 주었구나.',
      '할부지는 그중 하나만이라도 바랐는데, 너는 전부를 선물해 줬어.',
      '네 이름처럼 너는 많은 사람에게 행복을 주는 보물이었단다.',
      '이제 그 행복을 네가 받을 차례야. 어디에 있든 너는 우리의 영원한 아기 판다란다.',
    ].join('\n'),
  },
  title_grandpa: {
    id: 'title_grandpa',
    hint: '애착이 아주 높고 자립심보다 클 때',
    title: '영원한 할부지 껌딱지',
    icon: '🫶',
    imageKey: 'ending_grandpa',
    expression: 'happy',
    letter: [
      '우리 껌딱지 푸바오에게.',
      '장화를 붙잡고 놓아주지 않던 너 때문에 할부지는 퇴근이 늘 늦었지.',
      '그런데 있잖아, 사실은 할부지도 가기 싫었단다.',
      '이제 팔짱을 껴 줄 수는 없지만, 네가 기대던 팔의 온기는 여기 그대로 남아 있어.',
      '보고 싶을 때는 바람 냄새를 맡아 보렴. 할부지도 같은 하늘을 보고 있을게.',
    ].join('\n'),
  },
  title_brave: {
    id: 'title_brave',
    hint: '자립심이 아주 높고 애착에 뒤지지 않을 때',
    title: '씩씩한 독립 대장 푸바오',
    icon: '🏔️',
    imageKey: 'ending_brave',
    expression: 'brave',
    letter: [
      '독립 대장 푸바오에게.',
      '제일 높은 나무에 올라가 아래를 내려다보던 의기양양한 얼굴이 생각난다.',
      '넘어져도 툭툭 털고 일어나는 너를 보며, 걱정은 할부지 몫이라는 걸 알았어.',
      '새로운 숲이 조금 낯설어도 너는 금방 네 자리를 찾아낼 거야.',
      '뒤돌아보지 않아도 괜찮아. 씩씩하게 걸어가렴, 우리 대장.',
    ].join('\n'),
  },
  title_healthy: {
    id: 'title_healthy',
    hint: '애착과 자립심보다 건강이 돋보일 때',
    title: '먹방 천재 뚠빵이',
    icon: '🎍',
    imageKey: 'ending_healthy',
    expression: 'playful',
    letter: [
      '우리 뚠빵이 푸바오에게.',
      '197g이던 네가 이렇게 묵직하고 튼튼한 판다가 되다니, 할부지는 저울을 볼 때마다 웃음이 났단다.',
      '맛있게 먹는 네 소리는 세상에서 가장 듣기 좋은 소리였어.',
      '그곳의 대나무도 분명 맛있을 거야. 처음엔 조금 낯설어도 한 입만 먹어 보렴.',
      '잘 먹고, 잘 자고, 오래오래 건강해야 한다. 그거면 충분해.',
    ].join('\n'),
  },
  title_gentle: {
    id: 'title_gentle',
    hint: '애착과 자립심이 넘치지 않고 나란할 때',
    title: '다정한 봄날의 판다',
    icon: '🌸',
    imageKey: 'ending_gentle',
    expression: 'calm',
    letter: [
      '다정한 푸바오에게.',
      '곁에 있을 때는 따뜻하게 기대 주고, 혼자일 때는 조용히 제 시간을 보낼 줄 아는 너였지.',
      '유채꽃 앞에 가만히 앉아 있던 네 모습이 할부지에게는 봄 그 자체였단다.',
      '네가 떠나도 봄은 다시 올 거고, 그때마다 우리는 너를 떠올릴 거야.',
      '새로운 곳에서도 네 다정함을 알아보는 좋은 인연을 만나렴.',
    ].join('\n'),
  },
  title_default: {
    id: 'title_default',
    hint: '어느 하나 두드러지지 않아도',
    title: '사랑받고 자란 우리의 아기 판다',
    icon: '🐼',
    imageKey: 'ending_default',
    expression: 'calm',
    letter: [
      '우리 아기 판다 푸바오에게.',
      '특별히 무엇을 잘하지 않아도 괜찮았어. 너는 그냥 너라서 사랑받았단다.',
      '울던 날도, 떼쓰던 날도, 하루 종일 자던 날도 할부지에게는 모두 소중한 기록이야.',
      '우리에게 와서 1,354일을 함께해 줘서 고맙다.',
      '네가 어떤 모습으로 살아가든, 여기에는 언제나 네 편이 있다는 걸 잊지 마.',
    ].join('\n'),
  },
};

/** 도감에 표시하는 순서 (판정 우선순위와 같음) */
export const ENDING_ORDER: readonly EndingId[] = [
  'title_perfect',
  'title_grandpa',
  'title_brave',
  'title_healthy',
  'title_gentle',
  'title_default',
];
