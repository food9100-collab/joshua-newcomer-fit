export type GroupName = "Shine" | "Anointing";

export interface QuestionOption {
  text: string;
  group: GroupName;
}

export interface QuestionItem {
  id: number;
  prompt: string;
  left: QuestionOption;
  right: QuestionOption;
}

export const questions: QuestionItem[] = [
  {
    id: 1,
    prompt: "처음 모임에서 내 모습은?",
    left: { text: "처음엔 관찰하다 익숙해지면 깊게 친해진다", group: "Anointing" },
    right: { text: "먼저 말 걸며 빠르게 친해진다", group: "Shine" }
  },
  {
    id: 2,
    prompt: "공동체 리듬은 어떤 편이 더 맞나?",
    left: { text: "활동/이벤트가 많을수록 좋다", group: "Shine" },
    right: { text: "루틴이 있을수록 좋다", group: "Anointing" }
  },
  {
    id: 3,
    prompt: "에너지 충전 방식은?",
    left: { text: "혼자 정리하는 시간이 있어야 회복된다", group: "Anointing" },
    right: { text: "사람들과 함께 있을 때 에너지가 차오른다", group: "Shine" }
  },
  {
    id: 4,
    prompt: "공동체에서 더 중요하게 느끼는 가치는?",
    left: { text: "친구 같은 분위기", group: "Shine" },
    right: { text: "집중/질서/깊이", group: "Anointing" }
  },
  {
    id: 5,
    prompt: "일정 성향은?",
    left: { text: "계획된 일정이 마음이 편하다", group: "Anointing" },
    right: { text: "즉흥 제안이 오면 일단 가보고 싶다", group: "Shine" }
  },
  {
    id: 6,
    prompt: "내가 더 잘 맞는 역할은?",
    left: { text: "새로 온 사람 적응을 돕는 역할", group: "Shine" },
    right: { text: "뒤에서 받쳐주는 역할", group: "Anointing" }
  },
  {
    id: 7,
    prompt: "대화 스타일은?",
    left: { text: "말수는 적어도 한마디를 신중하게 한다", group: "Anointing" },
    right: { text: "리액션/분위기 만들기를 즐긴다", group: "Shine" }
  },
  {
    id: 8,
    prompt: "모임이 지속되는 기준은?",
    left: { text: "의미가 있어야 계속 붙는다", group: "Anointing" },
    right: { text: "재밌어야 계속 붙는다", group: "Shine" }
  },
  {
    id: 9,
    prompt: "친밀감은 어떤 형태가 자연스러운가?",
    left: { text: "넓게 두루 친해지는 편", group: "Shine" },
    right: { text: "소수와 깊게 친해지는 편", group: "Anointing" }
  },
  {
    id: 10,
    prompt: "의견 표현은?",
    left: { text: "정리한 뒤 말하는 편", group: "Anointing" },
    right: { text: "의견을 바로 말하는 편", group: "Shine" }
  },
  {
    id: 11,
    prompt: "내 신앙이 더 살아나는 시간은?",
    left: { text: "예배/말씀/기도", group: "Anointing" },
    right: { text: "교제/활동", group: "Shine" }
  },
  {
    id: 12,
    prompt: "만남의 선호는?",
    left: { text: "가벼운 만남을 자주", group: "Shine" },
    right: { text: "깊은 만남을 덜 자주", group: "Anointing" }
  },
  {
    id: 13,
    prompt: "섬김의 형태는?",
    left: { text: "무대가 아니어도 중요한 역할(세팅/중보 등)이 끌린다", group: "Anointing" },
    right: { text: "앞자리(발표/인도 등)도 부담이 적다", group: "Shine" }
  },
  {
    id: 14,
    prompt: "선호하는 방식은?",
    left: { text: "검증된 방식으로 꾸준히", group: "Anointing" },
    right: { text: "새로운 시도/변화", group: "Shine" }
  },
  {
    id: 15,
    prompt: "주중 리듬은?",
    left: { text: "주중에 모임이 여러 번 있어도 괜찮다", group: "Shine" },
    right: { text: "주중엔 에너지를 아껴야 주일이 산다", group: "Anointing" }
  },
  {
    id: 16,
    prompt: "내게 더 큰 힘이 되는 시간은?",
    left: { text: "조용히 하나님께 집중하는 시간", group: "Anointing" },
    right: { text: "사람들과 웃고 떠드는 시간", group: "Shine" }
  },
  {
    id: 17,
    prompt: "일을 시작할 때 나는?",
    left: { text: "준비되면 하자", group: "Anointing" },
    right: { text: "일단 해보자", group: "Shine" }
  },
  {
    id: 18,
    prompt: "공동체에서 내가 더 되고 싶은 모습은?",
    left: { text: "예배를 세우는 사람", group: "Anointing" },
    right: { text: "분위기 메이커", group: "Shine" }
  },
  {
    id: 19,
    prompt: "1년 목표에 더 가까운 쪽은?",
    left: { text: "관계 확장", group: "Shine" },
    right: { text: "영적 습관/섬김", group: "Anointing" }
  },
  {
    id: 20,
    prompt: "지금 더 끌리는 흐름은?",
    left: { text: "예배/섬김에 더 가까이", group: "Anointing" },
    right: { text: "활발한 팀에서 적응하며 즐기기", group: "Shine" }
  }
];

export const tieBreakerQuestion: QuestionItem = {
  id: 21,
  prompt: "지금 내가 더 원하는 공동체 리듬은?",
  left: { text: "활발한 교제/적응/관계 확장", group: "Shine" },
  right: { text: "예배/섬김/깊이/영적 루틴", group: "Anointing" }
};
