
export const ITEMS_PER_PAGE = 10;
export const INITIAL_ITEMS = 20;
export const MOCK_DELAY_MS = 1200;
export const ITEM_HEIGHT = 100; // 固定高度便于计算
export const BUFFER_COUNT = 3; // 视口外缓冲数量
export const SENTINEL_HEIGHT = 40;

export const COLORS = [
  'bg-blue-500', 'bg-indigo-500', 'bg-violet-500', 'bg-purple-500',
  'bg-fuchsia-500', 'bg-pink-500', 'bg-rose-500', 'bg-orange-500',
  'bg-amber-500', 'bg-yellow-500', 'bg-lime-500', 'bg-green-500',
  'bg-emerald-500', 'bg-teal-500', 'bg-cyan-500', 'bg-sky-500',
];

export const getRandomColor = (index: number) => COLORS[index % COLORS.length];
