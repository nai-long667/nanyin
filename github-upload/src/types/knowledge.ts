// 南音实体类型
export type NodeType = 'person' | 'instrument' | 'song' | 'theory';

export interface NanyinNode {
  id: string;
  name: string;
  type: NodeType;
  description: string;
  val: number; // 节点大小
}

export interface NanyinLink {
  source: string;
  target: string;
  relation: string;
}

// 模拟 PRD 要求的真实南音数据
export const nanyinData = {
  nodes: [
    { id: 'n1', name: '南音琵琶', type: 'instrument', val: 20, description: '横抱演奏，南音领奏乐器' },
    { id: 'n2', name: '洞箫', type: 'instrument', val: 15, description: '十目九节，声音幽雅' },
    { id: 'n3', name: '拍板', type: 'instrument', val: 12, description: '控制节奏的核心乐器' },
    { id: 'n4', name: '孟昶', type: 'person', val: 18, description: '南音祖师爷，后蜀后主' },
    { id: 'n5', name: '《梅花操》', type: 'song', val: 15, description: '南音四大名谱之一' },
    { id: 'n6', name: '工乂谱', type: 'theory', val: 20, description: '独特的汉字记谱法' },
  ] as NanyinNode[],
  links: [
    { source: 'n4', target: 'n1', relation: '传说改良' },
    { source: 'n1', target: 'n5', relation: '演奏' },
    { source: 'n2', target: 'n5', relation: '伴奏' },
    { source: 'n6', target: 'n5', relation: '记录' },
    { source: 'n3', target: 'n1', relation: '合奏' },
  ] as NanyinLink[]
};