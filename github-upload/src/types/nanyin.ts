// 1. 导出类型定义
export type NodeType = 'person' | 'instrument' | 'song' | 'theory';

export interface NanyinNode {
  id: string;
  name: string;
  type: NodeType;
  val: number;
  description: string;
}

// 2. 核心导出：nanyinData
export const nanyinData = {
  nodes: [
    { id: 'n1', name: '南音琵琶', type: 'instrument', val: 25, description: '横抱演奏，南音领奏乐器' },
    { id: 'n2', name: '洞箫', type: 'instrument', val: 18, description: '十目九节，声音幽雅' },
    { id: 'n3', name: '拍板', type: 'instrument', val: 15, description: '控制节奏的核心' },
    { id: 'n4', name: '孟昶', type: 'person', val: 20, description: '南音祖师爷' },
    { id: 'n5', name: '《梅花操》', type: 'song', val: 18, description: '四大名谱之一' },
    { id: 'n6', name: '工乂譜', type: 'theory', val: 22, description: '独特的汉字记谱法' }
  ] as NanyinNode[],
  links: [
    { source: 'n4', target: 'n1', relation: '传说改良' },
    { source: 'n1', target: 'n5', relation: '演奏' },
    { source: 'n6', target: 'n5', relation: '记录' }
  ]
};

// 3. 导出乐谱数据
export const sampleScore = [
  { char: '思', isPai: true }, { char: '工', isLiao: true }, { char: '六', isLiao: true },
  { char: '工', isPai: true }, { char: '乂', isLiao: true }, { char: '一', isLiao: true },
  { char: '离', isPai: true }, { char: '上', isLiao: true }, { char: '工', isLiao: true }
];