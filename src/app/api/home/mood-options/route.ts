import { NextResponse } from 'next/server';

export async function GET() {
  const MOOD_OPTIONS = [
    {
      id: 'quiet',
      label: '조용한 산책',
      iconName: 'Cloud',
      query: '사람이 붐비지 않고 고즈넉하게 한옥 골목을 산책할 수 있는 여정',
    },
    {
      id: 'market',
      label: '정겨운 시장',
      iconName: 'ShoppingBag',
      query: '한옥의 정취와 활기찬 전통시장을 함께 둘러보는 여정',
    },
    {
      id: 'story',
      label: '이야기와 해설',
      iconName: 'Headphones',
      query: '역사와 문화 해설을 들으며 걷기 좋은 유적·한옥 여정',
    },
    {
      id: 'rain',
      label: '비 오는 날',
      iconName: 'CloudRain',
      query: '처마 밑 빗소리를 들으며 쉬어가기 좋은 고택과 한옥 카페 여정',
    },
    {
      id: 'nature',
      label: '자연 속 한옥',
      iconName: 'Leaf',
      query: '숲과 정원이 어우러져 고즈넉하게 머물기 좋은 한옥 숙소 여정',
    },
  ];

  return NextResponse.json({ moods: MOOD_OPTIONS });
}
