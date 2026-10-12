export type CraftSceneId = 'site' | 'timber' | 'care';

export interface CraftScene {
  id: CraftSceneId;
  label: string;
  english: string;
  title: string;
  lead: string;
  detail: string;
  observation: string;
  source: string;
  href: string;
}

// The process is an editorial reading of documented Daemokjang practice,
// not a universal construction sequence for every Korean house.
export const CRAFT_SCENES: readonly CraftScene[] = [
  {
    id: 'site', label: '터를 읽다', english: 'Read the place',
    title: '집보다 먼저, 그 자리를 보았다.',
    lead: '어디에, 누구를 위해, 얼마나 크게 지을 것인가. 대목장은 터와 쓰임을 함께 살피며 집의 크기와 배치를 구상했습니다.',
    detail: '하회와 양동의 마을도 산과 강, 들판을 떼어놓고 읽을 수 없습니다. 집을 세우는 판단은 한 채의 외형에서 끝나지 않고 주변 풍경과 이어졌습니다.',
    observation: '집은 땅 위에 얹힌 물건이 아니라, 그 자리에 대한 오래된 대답이었습니다.',
    source: 'UNESCO · 대목장',
    href: 'https://ich.unesco.org/en/RL/daemokjang-traditional-wooden-architecture-00461',
  },
  {
    id: 'timber', label: '나무를 살피다', english: 'Know the timber',
    title: '곧게 깎기 전에, 나무를 골랐다.',
    lead: '좋은 재료를 고르고, 자르고, 다듬고, 서로 맞물리게 하는 일. 대목장의 기술에는 나무의 결을 보고 자리를 정하는 미감이 함께 있었습니다.',
    detail: '결구는 나무 부재를 맞춰 구조를 세우는 전통 목조 기술의 핵심입니다. “쇠못이 절대 없었다”는 말보다, 어떤 부분을 어떻게 연결했는지 살피는 편이 정확합니다.',
    observation: '재료를 억지로 같게 만들기보다, 저마다의 성질을 읽어 제자리를 찾았습니다.',
    source: 'UNESCO · 대목장',
    href: 'https://ich.unesco.org/en/RL/daemokjang-traditional-wooden-architecture-00461',
  },
  {
    id: 'care', label: '이어 돌보다', english: 'Care across time',
    title: '완공은 끝이 아니라, 시작이었다.',
    lead: '대목장의 일은 새 집을 짓는 데 그치지 않았습니다. 오래된 건물을 고치고, 다시 세우며 기술을 다음 세대에 전했습니다.',
    detail: '전통 목조건축의 기량은 오랜 현장 경험과 배움을 거쳐 전승됩니다. 우리가 보는 한옥에는 처음 지은 사람뿐 아니라 오랫동안 손질한 사람들의 시간도 남습니다.',
    observation: '오래 가는 집은 한 번 잘 짓는 집이 아니라, 계속 돌보는 사람들이 있는 집입니다.',
    source: 'Korea.net · 장인 인터뷰',
    href: 'https://www.korea.net/NewsFocus/People/view?articleId=183349&lang=en',
  },
];
