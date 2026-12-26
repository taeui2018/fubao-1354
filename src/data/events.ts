import type { GameEvent } from '../types/game';

/*
 * 일반 20개 + 마일스톤 4개 + 에필로그 3개, 턴 순서대로 정렬되어 있습니다.
 * 날짜가 적힌 사건(탄생, 이름 발표, 첫돌, 쌍둥이 탄생, 마지막 공개일, 검역, 출발)은 보도된 실제 기록을 따르고,
 * 그 사이의 일상과 모든 대사는 창작입니다.
 */
export const EVENTS: readonly GameEvent[] = [
  // -------------------------------------------------------------------------
  // Act 1. 탄생과 기적
  // -------------------------------------------------------------------------
  {
    turn: 1,
    kind: 'normal',
    title: '197g의 기적',
    dateLabel: '2020년 7월',
    description:
      '7월 20일, 판다월드에 작은 울음소리가 울려 퍼졌다. 몸길이 16.5cm, 몸무게 197g. 아이바오가 아기를 조심스레 품에 안는다.',
    imageKey: 't01_birth',
    expression: 'sleepy',
    choices: [
      {
        id: 'A',
        label: '아이바오가 잠시 쉴 수 있게 아기를 돌본다',
        effects: { health: 3 },
        reaction: '음냐… 여기도 따뜻해요.',
      },
      {
        id: 'B',
        label: '작은 울음소리에 가만히 귀 기울인다',
        effects: { bond: 3 },
        reaction: '삐익! 제 목소리 들려요?',
      },
    ],
  },
  {
    turn: 2,
    kind: 'normal',
    title: '까만 조끼를 입었어요',
    dateLabel: '2020년 9월',
    description:
      '분홍빛이던 몸에 까만 무늬가 또렷해졌다. 이제 누가 봐도 판다다. 한쪽에서는 아기 판다의 이름을 정하는 투표가 한창이다.',
    imageKey: 't02_pattern',
    expression: 'curious',
    choices: [
      {
        id: 'A',
        label: '눈을 맞추며 천천히 인사한다',
        effects: { bond: 3, condition: -5 },
        reaction: '아, 할부지는 이렇게 생겼구나! …하암, 졸려요.',
      },
      {
        id: 'B',
        label: '스스로 몸을 뒤집을 때까지 기다린다',
        effects: { independence: 3, condition: -5 },
        reaction: '영차… 됐다! 세상이 똑바로 보여요!',
      },
    ],
  },
  {
    turn: 3,
    kind: 'normal',
    title: '행복을 주는 보물',
    dateLabel: '2020년 11월',
    description:
      '생후 100일 무렵 5.8kg이던 아기 판다는 지금도 쑥쑥 자라는 중이다. 약 5만 명이 함께 고른 이름이 발표됐다. 푸바오(福寶), 행복을 주는 보물.',
    imageKey: 't03_name',
    expression: 'happy',
    choices: [
      {
        id: 'A',
        label: '낮잠도 미루고 "푸바오!" 하고 자꾸 불러 본다',
        effects: { bond: 3, health: -3 },
        reaction: '푸바오? 그거 저예요?',
      },
      {
        id: 'B',
        label: '100일 기념 건강검진을 꼼꼼히 한다',
        effects: { health: 3, bond: -3 },
        reaction: '차가운 청진기는 싫어요! …그래도 저 많이 컸죠?',
      },
    ],
  },
  {
    turn: 4,
    kind: 'normal',
    title: '처음 만난 세상',
    dateLabel: '2021년 1월',
    description:
      '푸바오가 처음으로 관람객을 만나는 날. 유리창 너머로 반짝이는 눈들이 가득하다. 푸바오는 엄마 뒤에 숨어 고개만 빼꼼 내민다.',
    imageKey: 't04_debut',
    expression: 'curious',
    choices: [
      {
        id: 'A',
        label: '엄마 곁에서 천천히 적응하게 한다',
        effects: { bond: 2, condition: 5, independence: -3 },
        reaction: '엄마 뒤에 있으면 하나도 안 무서워요.',
      },
      {
        id: 'B',
        label: '한 걸음 나아가 보도록 응원한다',
        effects: { independence: 4, condition: -10 },
        reaction: '안녕하세요… 저는 푸바오예요!',
      },
    ],
  },
  {
    turn: 5,
    kind: 'normal',
    title: '할부지 다리는 내 거',
    dateLabel: '2021년 4월',
    description:
      '방사장 청소를 하던 할부지 강바오의 다리에 묵직한 무언가가 매달렸다. 떼어 놓으면 다시, 떼어 놓으면 또다시. 청소가 도무지 끝나지 않는다.',
    imageKey: 't05_leg_hug',
    expression: 'playful',
    choices: [
      {
        id: 'A',
        label: '매달린 채로 천천히 걸어 준다',
        effects: { bond: 4, independence: -4 },
        reaction: '할부지 다리 버스, 출발!',
      },
      {
        id: 'B',
        label: '통나무 놀잇감으로 관심을 돌린다',
        effects: { independence: 3, bond: -4 },
        reaction: '어? 이것도 재밌겠는데요?',
      },
    ],
  },
  {
    turn: 6,
    kind: 'milestone',
    title: '푸바오의 첫돌',
    dateLabel: '2021년 7월 20일',
    description:
      '첫 번째 생일. 온라인으로 열린 돌잔치에 당근, 대나무, 사과, 워토우가 차려졌다. 197g이던 아기는 어느새 40kg 안팎으로 자랐다. 오늘을 어떻게 기억할까?',
    imageKey: 't06_first_birthday',
    expression: 'happy',
    choices: [
      {
        id: 'A',
        label: '첫날부터 적어 온 포육일기를 펼쳐 본다',
        effects: { health: 2 },
        reaction: '이 작은 글씨가 전부 제 이야기예요?',
        imprint: 'imp_diary',
        imprintMissLine:
          '몇 장 넘기기도 전에 푸바오가 앞발을 내밀었다. 일기는 덮어 두고, 오늘은 그 손을 잡고 한 살의 첫걸음을 걷기로 했다.',
      },
      {
        id: 'B',
        label: '손을 내밀어 한 살의 첫걸음을 함께 걷는다',
        effects: { bond: 2 },
        reaction: '손 놓으면 안 돼요, 할부지!',
        imprint: 'imp_first_step',
      },
    ],
    imprintRule: '고르기 전 건강이 55 이상이면 포육일기를 새길 수 있어요.',
  },

  // -------------------------------------------------------------------------
  // Act 2. 장난꾸러기 뚠빵이
  // -------------------------------------------------------------------------
  {
    turn: 7,
    kind: 'normal',
    title: '아삭, 대나무의 맛',
    dateLabel: '2021년 9월',
    description:
      '아직은 엄마 젖이 더 좋은 푸바오가 아이바오를 따라 대나무를 입에 물었다. 씹는 건지 노는 건지, 잎이 사방으로 흩날린다.',
    imageKey: 't07_bamboo',
    expression: 'curious',
    choices: [
      {
        id: 'A',
        label: '부드러운 잎만 골라서 건넨다',
        effects: { health: 3, independence: -4 },
        reaction: '이거 맛있어요! 또 주세요!',
      },
      {
        id: 'B',
        label: '엄마를 보며 스스로 배우게 둔다',
        effects: { independence: 3, health: -5 },
        reaction: '엄마처럼 이렇게 잡고… 아삭!',
      },
    ],
  },
  {
    turn: 8,
    kind: 'normal',
    title: '나무 위의 뚠빵이',
    dateLabel: '2021년 11월',
    description:
      '퇴근 시간이 지났는데 푸바오가 나무 꼭대기에서 내려올 생각을 하지 않는다. 아래에서는 송바오가 애타게 이름을 부른다.',
    imageKey: 't08_treetop',
    expression: 'playful',
    choices: [
      {
        id: 'A',
        label: '당근을 흔들며 살살 달랜다',
        effects: { bond: 3, independence: -5 },
        reaction: '당근이다! 지금 내려가요!',
      },
      {
        id: 'B',
        label: '스스로 내려올 때까지 기다린다',
        effects: { independence: 4, bond: -5 },
        reaction: '봤죠? 혼자서 내려왔어요!',
      },
    ],
  },
  {
    turn: 9,
    kind: 'normal',
    title: '워토우 굽는 냄새',
    dateLabel: '2021년 12월',
    description:
      '고소한 냄새가 퍼지자 푸바오가 문 앞에 자리를 잡고 앉았다. 영양을 담아 만든 판다용 빵, 워토우가 나오는 날이다.',
    imageKey: 't09_wotou',
    expression: 'happy',
    choices: [
      {
        id: 'A',
        label: '갓 만든 워토우를 넉넉히 준다',
        effects: { health: 3, independence: -5 },
        reaction: '한 개만 더요. 진짜 마지막!',
      },
      {
        id: 'B',
        label: '곳곳에 숨겨 보물찾기를 한다',
        effects: { condition: 8, health: -5 },
        reaction: '킁킁, 여기 있다! 하나 찾았어요!',
      },
    ],
  },
  {
    turn: 10,
    kind: 'normal',
    title: '하얀 눈, 까만 귀',
    dateLabel: '2022년 1월',
    description:
      '밤새 내린 눈이 방사장을 덮었다. 푸바오는 한 발 디뎌 보더니 그대로 데굴데굴 굴러 내려간다. 하얀 눈밭에 까만 귀만 쏙 남았다.',
    imageKey: 't10_snow',
    expression: 'playful',
    choices: [
      {
        id: 'A',
        label: '커다란 눈사람을 함께 만든다',
        effects: { bond: 4, health: -6 },
        reaction: '눈사람 머리는 제가 먹어도 돼요?',
      },
      {
        id: 'B',
        label: '혼자서 마음껏 구르며 놀게 둔다',
        effects: { condition: 8, bond: -4 },
        reaction: '한 번 더! 한 번만 더 구를래요!',
      },
    ],
  },
  {
    turn: 11,
    kind: 'normal',
    title: '방사장의 말썽꾸러기',
    dateLabel: '2022년 3월',
    description:
      '강바오가 정성껏 심은 어린 나무가 하루 만에 뽑혀 있다. 범인은 흙 묻은 앞발을 뒤로 숨긴 채 아무것도 모른다는 얼굴이다.',
    imageKey: 't11_gardener',
    expression: 'playful',
    choices: [
      {
        id: 'A',
        label: '웃으며 다시 심는 모습을 보여 준다',
        effects: { bond: 3, independence: -6 },
        reaction: '할부지, 저도 도와줄게요! …어, 또 뽑혔다.',
      },
      {
        id: 'B',
        label: '마음껏 파헤칠 놀이터를 따로 만든다',
        effects: { independence: 3, bond: -6 },
        reaction: '여기는 전부 제 땅이에요!',
      },
    ],
  },
  {
    turn: 12,
    kind: 'milestone',
    title: '할부지의 대나무 공방',
    dateLabel: '2022년 4월',
    description:
      '봄볕이 드는 오후, 강바오가 푸바오에게 줄 선물을 만든다. 한쪽에는 매끈하게 깎은 대나무가, 다른 쪽에는 노란 유채꽃이 놓여 있다.',
    imageKey: 't12_gift',
    expression: 'happy',
    choices: [
      {
        id: 'A',
        label: '대나무를 깎아 안경을 만들어 본다',
        effects: { bond: 3 },
        reaction: '할부지가 만든 건 다 좋아요!',
        imprint: 'imp_glasses',
        imprintMissLine:
          '안경다리가 자꾸만 부러졌다. 대신 곁에 있던 유채꽃을 엮어 머리에 얹어 주니 푸바오가 활짝 웃는다.',
      },
      {
        id: 'B',
        label: '유채꽃을 엮어 화관을 만든다',
        effects: { condition: 10 },
        reaction: '봄 냄새가 나요. 저 예뻐요?',
        imprint: 'imp_flower',
      },
    ],
    imprintRule: '고르기 전 애착이 50 이상이면 대나무 안경을 새길 수 있어요.',
  },

  // -------------------------------------------------------------------------
  // Act 3. 홀로서기
  // -------------------------------------------------------------------------
  {
    turn: 13,
    kind: 'normal',
    title: '두 번째 생일',
    dateLabel: '2022년 7월',
    description:
      '두 살이 된 푸바오. 이제 엄마와 나란히 앉으면 누가 누군지 헷갈릴 만큼 자랐다. 아이바오가 푸바오를 바라보는 눈빛이 조금 달라졌다.',
    imageKey: 't13_second_birthday',
    expression: 'happy',
    choices: [
      {
        id: 'A',
        label: '엄마와 나눠 먹을 케이크를 준비한다',
        effects: { bond: 3, independence: -6 },
        reaction: '엄마 한 입, 저는 세 입!',
      },
      {
        id: 'B',
        label: '혼자 쓸 수 있는 새 평상을 선물한다',
        effects: { independence: 3, bond: -6 },
        reaction: '이 자리는 이제 푸바오 전용이에요!',
      },
    ],
  },
  {
    turn: 14,
    kind: 'normal',
    title: '엄마의 낮은 목소리',
    dateLabel: '2022년 9월',
    description:
      '품에 파고드는 푸바오를 아이바오가 처음으로 밀어냈다. 판다는 혼자 살아가는 동물이다. 엄마는 가장 어려운 수업을 시작했다.',
    imageKey: 't14_push_away',
    expression: 'sad',
    choices: [
      {
        id: 'A',
        label: '시무룩한 푸바오 곁을 지킨다',
        effects: { bond: 4, independence: -7 },
        reaction: '할부지는… 어디 안 갈 거죠?',
      },
      {
        id: 'B',
        label: '엄마의 수업을 조용히 지켜본다',
        effects: { independence: 4, bond: -7 },
        reaction: '엄마가 왜 그러는지, 조금은 알 것 같아요.',
      },
    ],
  },
  {
    turn: 15,
    kind: 'normal',
    title: '혼자 자는 첫날 밤',
    dateLabel: '2022년 10월',
    description:
      '오늘부터 푸바오의 방에는 푸바오뿐이다. 익숙한 숨소리가 들리지 않는 밤, 푸바오가 문 쪽을 자꾸만 바라본다.',
    imageKey: 't15_alone_night',
    expression: 'sad',
    choices: [
      {
        id: 'A',
        label: '엄마 냄새가 밴 대나무를 넣어 준다',
        effects: { condition: 8, independence: -6 },
        reaction: '킁킁… 엄마다. 이제 잘 수 있어요.',
      },
      {
        id: 'B',
        label: '멀리서 지켜보며 믿고 기다린다',
        effects: { independence: 4, condition: -15 },
        reaction: '아침이다! 저 혼자 잤어요!',
      },
    ],
  },
  {
    turn: 16,
    kind: 'normal',
    title: '팔짱 데이트',
    dateLabel: '2022년 12월',
    description:
      '평상에 앉은 강바오 옆으로 푸바오가 다가와 슬쩍 팔을 건다. 말없이 나란히 앉아 있는 둘의 뒷모습이 꼭 오래된 친구 같다.',
    imageKey: 't16_arm_link',
    expression: 'calm',
    choices: [
      {
        id: 'A',
        label: '팔을 내어 준 채 한참을 함께 쉰다',
        effects: { bond: 4, independence: -7 },
        reaction: '이 팔, 오늘은 못 빼요.',
      },
      {
        id: 'B',
        label: '새 대나무를 건네고 슬며시 일어선다',
        effects: { health: 3, bond: -6 },
        reaction: '알았어요. 내일 또 와요!',
      },
    ],
  },
  {
    turn: 17,
    kind: 'normal',
    title: '사춘기 판다',
    dateLabel: '2023년 2월',
    description:
      '불러도 돌아보지 않고, 좋아하던 대나무도 본체만체한다. 그러다 간식 소리에는 귀가 쫑긋. 푸바오에게도 사춘기가 온 모양이다.',
    imageKey: 't17_teenager',
    expression: 'calm',
    choices: [
      {
        id: 'A',
        label: '입맛에 맞는 대나무를 새로 찾아 준다',
        effects: { health: 3, independence: -6 },
        reaction: '흥… 이건 좀 맛있네요.',
      },
      {
        id: 'B',
        label: '혼자만의 시간을 존중해 준다',
        effects: { independence: 3, health: -7 },
        reaction: '고마워요. 밥은… 이따가 먹을게요.',
      },
    ],
  },
  {
    turn: 18,
    kind: 'milestone',
    title: '홀로 맞는 봄',
    dateLabel: '2023년 봄',
    description:
      '독립 훈련의 마지막 날. 아이바오와 푸바오가 서로를 바라본다. 이 문이 닫히면 둘은 각자의 숲에서 각자의 봄을 맞는다.',
    imageKey: 't18_independence',
    expression: 'brave',
    choices: [
      {
        id: 'A',
        label: '둘만의 시간을 조금 더 준다',
        effects: { bond: 3 },
        reaction: '엄마, 저 잘 지낼게요.',
        imprint: 'imp_hug',
        imprintMissLine:
          '조금 더 안겨 있으라고 기다려 주었는데, 먼저 발을 뗀 쪽은 푸바오였다. 엄마에게 인사를 건네고 씩씩하게 문을 나선다.',
      },
      {
        id: 'B',
        label: '새 방사장으로 가는 문을 연다',
        effects: { independence: 3 },
        reaction: '엄마, 문이 열렸어요. 저… 다녀올게요!',
        imprint: 'imp_brave',
        imprintMissLine:
          '문은 열렸지만 푸바오는 선뜻 나서지 못했다. 엄마 품으로 돌아가 한참을 안겨 있다가, 그제야 걸음을 옮겼다.',
      },
    ],
    imprintRule: '고르기 전 애착과 자립심 중 어느 쪽이 큰지에 따라 새겨지는 추억이 달라요.',
  },

  // -------------------------------------------------------------------------
  // Act 4. 마지막 사계절
  // -------------------------------------------------------------------------
  {
    turn: 19,
    kind: 'normal',
    title: '언니가 된 푸바오',
    dateLabel: '2023년 7월',
    description:
      '7월 7일, 아이바오가 쌍둥이 동생을 낳았다. 훗날 루이바오와 후이바오라는 이름을 얻게 될 아기들이다. 그리고 며칠 뒤, 푸바오는 한국에서의 세 번째 생일을 맞았다.',
    imageKey: 't19_big_sister',
    expression: 'happy',
    choices: [
      {
        id: 'A',
        label: '밥때도 잊고 동생들 소식을 들려준다',
        effects: { bond: 3, health: -7 },
        reaction: '동생이 둘이나요? 저보다 작아요?',
      },
      {
        id: 'B',
        label: '생일 케이크를 넣어 주고 동생들을 보러 간다',
        effects: { health: 3, bond: -6 },
        reaction: '세 살 입맛에 딱 맞아요! …할부지는 어디 갔지?',
      },
    ],
  },
  {
    turn: 20,
    kind: 'normal',
    title: '대나무 아이스크림',
    dateLabel: '2023년 9월',
    description:
      '늦더위에 푸바오가 바닥에 납작하게 녹아 있다. 송바오가 시원한 대나무 아이스크림을 들고 나타나자 귀부터 쫑긋 세운다.',
    imageKey: 't20_ice',
    expression: 'playful',
    choices: [
      {
        id: 'A',
        label: '나란히 앉아 아이스크림을 실컷 나눠 먹는다',
        effects: { bond: 3, health: -7 },
        reaction: '할부지도 한 입… 아, 다 먹었다. 배가 살살 아파요.',
      },
      {
        id: 'B',
        label: '얼음 속 간식을 스스로 꺼내게 한다',
        effects: { independence: 3, bond: -6 },
        reaction: '깨물고, 굴리고… 나왔다!',
      },
    ],
  },
  {
    turn: 21,
    kind: 'normal',
    title: '낙엽 침대',
    dateLabel: '2023년 11월',
    description:
      '노랗고 붉은 낙엽이 방사장에 소복이 쌓였다. 푸바오가 그 위에 벌렁 드러눕는다. 유리창 밖에서는 긴 줄을 선 사람들이 숨죽여 웃는다.',
    imageKey: 't21_autumn',
    expression: 'sleepy',
    choices: [
      {
        id: 'A',
        label: '낙엽을 더 모아 폭신하게 덮어 준다',
        effects: { condition: 8, independence: -6 },
        reaction: '바스락바스락, 가을 이불이에요.',
      },
      {
        id: 'B',
        label: '겨울을 앞두고 하나하나 손으로 먹여 준다',
        effects: { health: 3, independence: -6 },
        reaction: '가을은 원래 찌는 계절이래요!',
      },
    ],
  },
  {
    turn: 22,
    kind: 'normal',
    title: '함께하는 마지막 겨울',
    dateLabel: '2024년 1월',
    description:
      '푸바오가 4월 초 중국으로 떠난다는 소식이 전해졌다. 아무것도 모르는 푸바오는 올해도 눈밭을 신나게 굴러 내려온다.',
    imageKey: 't22_last_winter',
    expression: 'playful',
    choices: [
      {
        id: 'A',
        label: '아무 말 없이 눈을 함께 맞는다',
        effects: { bond: 4, health: -7 },
        reaction: '할부지, 왜 자꾸 저만 봐요?',
      },
      {
        id: 'B',
        label: '새로운 곳에서 필요한 것들을 혼자 익히게 한다',
        effects: { independence: 4, bond: -7 },
        reaction: '이것도 할 줄 알아요. 걱정 마세요!',
      },
    ],
  },
  {
    turn: 23,
    kind: 'normal',
    title: '유채꽃을 심는 마음',
    dateLabel: '2024년 2월',
    description:
      '아직 바람이 찬데 강바오가 유채꽃을 돌본다. 푸바오가 떠나기 전에 노란 봄을 한 번 더 보여 주고 싶어서다.',
    imageKey: 't23_canola',
    expression: 'curious',
    choices: [
      {
        id: 'A',
        label: '푸바오를 곁에 꼭 붙여 두고 꽃을 돌본다',
        effects: { bond: 3, independence: -6 },
        reaction: '할부지 옆이 제일 좋은 자리예요.',
      },
      {
        id: 'B',
        label: '긴 여행을 위해 혼자 뛰놀며 체력을 기르게 한다',
        effects: { health: 3, bond: -6 },
        reaction: '튼튼 판다, 준비 완료!',
      },
    ],
  },
  {
    turn: 24,
    kind: 'milestone',
    title: '마지막 출근길',
    dateLabel: '2024년 3월 3일',
    description:
      '관람객을 만나는 마지막 날. 이른 아침부터 끝이 보이지 않는 줄이 늘어섰다. 강바오가 활짝 핀 유채꽃을 안고 푸바오에게 다가간다.',
    imageKey: 't24_last_day',
    expression: 'calm',
    choices: [
      {
        id: 'A',
        label: '유채꽃을 푸바오 품에 안겨 준다',
        effects: { bond: 3 },
        reaction: '올해 봄은 유난히 노랗네요.',
      },
      {
        id: 'B',
        label: '관람객에게 손 흔드는 푸바오를 지켜본다',
        effects: { independence: 3 },
        reaction: '다들 왜 울어요? 저는 오늘도 좋은데요.',
      },
    ],
  },

  // -------------------------------------------------------------------------
  // Act 5. 검역 에필로그
  // -------------------------------------------------------------------------
  {
    turn: 25,
    kind: 'epilogue',
    title: 'D-30, 상자와 친해지기',
    dateLabel: '2024년 3월 4일',
    description:
      '조용한 내실에서 검역이 시작됐다. 방 한쪽에 놓인 커다란 케이지는 오래전 엄마 아이바오가 한국에 올 때 타고 온 것이다.',
    imageKey: 't25_crate',
    expression: 'curious',
    choices: [
      {
        id: 'A',
        label: '케이지 안에 간식을 두고 놀이로 만든다',
        effects: { health: 2, independence: -5 },
        reaction: '여기 들어가면 맛있는 게 나오네요?',
      },
      {
        id: 'B',
        label: '스스로 들어갈 때까지 기다린다',
        effects: { independence: 3, health: -6 },
        reaction: '고민하느라 밥도 못 먹었네. 그래도 들어왔어요!',
      },
    ],
    imprintLines: {
      imp_diary: '포육일기 옆에 새 공책을 폈다. 첫 줄에 "검역 첫날, 케이지를 오래 바라봄"이라고 적었다.',
      imp_first_step: '케이지 앞에서 손을 내밀자 푸바오가 앞발을 가만히 얹었다. 할부지 손을 잡고 걷던 첫돌의 그날처럼.',
      imp_glasses: '케이지 앞에 대나무 안경을 놓아두자 푸바오가 반가운 듯 코를 들이밀었다.',
      imp_flower: '유채꽃 화관을 케이지에 걸어 두니 낯선 상자가 조금은 봄 같아졌다.',
      imp_hug: '케이지에 코를 대고 한참 냄새를 맡던 푸바오의 표정이 스르르 풀렸다. 엄마 품에 안겨 있던 그때처럼.',
      imp_brave: '푸바오는 낯선 케이지를 한 바퀴 천천히 둘러보았다. 겁먹은 기색은 없다. 역시 홀로서기를 해낸 판다답다.',
    },
  },
  {
    turn: 26,
    kind: 'epilogue',
    title: 'D-15, 마지막 교감',
    dateLabel: '2024년 3월 19일',
    description:
      '떠날 날까지 이제 보름 남았다. 창밖에는 봄비가 내리고, 푸바오는 평소처럼 등을 내밀며 긁어 달라고 한다.',
    imageKey: 't26_bond',
    expression: 'calm',
    choices: [
      {
        id: 'A',
        label: '등을 오래오래 긁어 준다',
        effects: { bond: 3, independence: -4 },
        reaction: '거기요, 거기. 할부지가 제일 잘 알아요.',
      },
      {
        id: 'B',
        label: '좋아하는 대나무를 넣어 주고 조용히 자리를 비킨다',
        effects: { health: 3, bond: -4 },
        reaction: '전부 제 거예요? 할부지는 벌써 가요?',
      },
    ],
    imprintLines: {
      imp_diary: '낡은 포육일기를 넘기다 손이 멈췄다. "오늘 처음으로 나를 알아본 것 같다."',
      imp_first_step: '푸바오가 앞발을 손 위에 가만히 포갰다. 이제는 할부지 손보다 훨씬 큰 발이다.',
      imp_glasses: '대나무 안경을 꺼내 보이자 푸바오가 고개를 쑥 내민다. 제 것인 줄 단번에 알아본 모양이다.',
      imp_flower: '바싹 마른 화관에서 아직 봄 냄새가 난다. 푸바오가 코를 묻고 눈을 감았다.',
      imp_hug: '벽 너머로 아이바오의 소리가 들리자 푸바오가 귀를 세우고 오래 그쪽을 바라봤다.',
      imp_brave: '"혼자서도 잘할 거지?" 묻자 푸바오가 대나무를 우적 씹었다. 그보다 든든한 대답은 없었다.',
    },
  },
  {
    turn: 27,
    kind: 'epilogue',
    title: 'D-1, 안녕이라는 말 대신',
    dateLabel: '2024년 4월 2일',
    description:
      '한국에서의 마지막 밤이다. 날이 밝으면 태어난 지 1,354일째, 푸바오가 먼 길을 떠난다. 할부지는 이동 케이지를 한 번 더 살피고 푸바오 곁에 앉았다.',
    imageKey: 't27_farewell',
    expression: 'brave',
    choices: [
      {
        id: 'A',
        label: '"할부지가 끝까지 같이 갈게" 하고 속삭인다',
        effects: { bond: 2 },
        reaction: '그럼 하나도 안 무서워요.',
      },
      {
        id: 'B',
        label: '"가서도 씩씩하게 지내렴" 하고 웃어 보인다',
        effects: { independence: 2 },
        reaction: '다녀올게요! 저 푸바오잖아요.',
      },
    ],
    imprintLines: {
      imp_diary: '포육일기의 마지막 장에 한 줄을 적었다. "1,354일, 매일 고마웠다."',
      imp_first_step: '작은 손을 잡고 시작한 길. 이제 그 손을 놓아줄 시간이다.',
      imp_glasses: '대나무 안경 너머로 보았던 세상보다 더 넓은 숲이 푸바오를 기다린다.',
      imp_flower: '노란 꽃잎 하나가 케이지 위로 내려앉았다. 봄이 함께 가겠다는 듯이.',
      imp_hug: '아이바오가 있는 쪽에서 바람이 불어왔다. 푸바오가 고개를 들어 깊이 숨을 들이마셨다.',
      imp_brave: '푸바오는 스스로 케이지에 들어가 앉았다. 준비가 덜 된 건 언제나 사람들이다.',
    },
  },
];

export function getEventForTurn(turn: number): GameEvent {
  const event = EVENTS[turn - 1];
  if (!event || event.turn !== turn) {
    throw new RangeError(`이벤트가 없는 턴입니다: ${turn}`);
  }
  return event;
}
