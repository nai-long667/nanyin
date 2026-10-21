import nanyinData from '../data/nanyinData.json';

// 实体类型定义
export type EntityType = 'person' | 'instrument' | 'song' | 'event' | 'place' | 'organization' | 'history' | 'notation';

// 知识实体接口
export interface KnowledgeEntity {
  id: string;
  name: string;
  name_cn: string;
  name_tw: string;
  entity_type: EntityType;
  description: string;
  description_cn: string;
  description_tw: string;
  properties: Record<string, string | number | boolean | undefined>;
}

// 知识关系接口
export interface KnowledgeRelation {
  id: string;
  source_entity_id: string;
  target_entity_id: string;
  relation_type: string;
  confidence: number;
  context: string;
}

// 图谱数据接口
export interface GraphData {
  entities: KnowledgeEntity[];
  relations: KnowledgeRelation[];
}

// 节点颜色配置
export const entityTypeConfig: Record<EntityType, { color: string; size: number; label: string }> = {
  history: { color: '#B71C1C', size: 25, label: '历史' },
  person: { color: '#FFD700', size: 15, label: '人物' },
  instrument: { color: '#4CAF50', size: 12, label: '乐器' },
  song: { color: '#2196F3', size: 14, label: '曲目' },
  event: { color: '#FF9800', size: 13, label: '事件' },
  place: { color: '#9C27B0', size: 12, label: '地点' },
  organization: { color: '#00BCD4', size: 12, label: '组织' },
  notation: { color: '#795548', size: 11, label: '记谱' }
};

// ID计数器
const entityIdCounter: Record<string, number> = {};

/**
 * 生成实体ID - 工厂模式
 */
export function generateEntityId(type: EntityType): string {
  const counter = (entityIdCounter[type] || 0) + 1;
  entityIdCounter[type] = counter;
  return `${type}_${counter}`;
}

/**
 * 加载南音知识图谱数据
 */
export function loadNanyinKnowledgeGraph(): GraphData {
  return {
    entities: nanyinData.entities as KnowledgeEntity[],
    relations: nanyinData.relations as KnowledgeRelation[]
  };
}

/**
 * 根据ID获取实体
 */
export function getEntityById(id: string, entities: KnowledgeEntity[]): KnowledgeEntity | undefined {
  return entities.find(entity => entity.id === id);
}

/**
 * 根据类型获取实体
 */
export function getEntitiesByType(type: EntityType, entities: KnowledgeEntity[]): KnowledgeEntity[] {
  return entities.filter(entity => entity.entity_type === type);
}

/**
 * 搜索实体
 */
export function searchEntities(query: string, entities: KnowledgeEntity[]): KnowledgeEntity[] {
  const lowerQuery = query.toLowerCase();
  return entities.filter(entity => 
    entity.name.toLowerCase().includes(lowerQuery) ||
    entity.name_cn.toLowerCase().includes(lowerQuery) ||
    entity.description.toLowerCase().includes(lowerQuery) ||
    entity.description_cn.toLowerCase().includes(lowerQuery)
  );
}

/**
 * 获取实体的相关关系
 */
export function getEntityRelations(entityId: string, relations: KnowledgeRelation[]): KnowledgeRelation[] {
  return relations.filter(
    rel => rel.source_entity_id === entityId || rel.target_entity_id === entityId
  );
}

/**
 * 获取与实体相关的所有实体
 */
export function getRelatedEntities(
  entityId: string, 
  entities: KnowledgeEntity[], 
  relations: KnowledgeRelation[]
): KnowledgeEntity[] {
  const entityRelations = getEntityRelations(entityId, relations);
  const relatedIds = entityRelations.map(rel => 
    rel.source_entity_id === entityId ? rel.target_entity_id : rel.source_entity_id
  );
  return entities.filter(entity => relatedIds.includes(entity.id));
}

/**
 * 转换为3D图谱数据格式
 */
export function convertToGraphData(entities: KnowledgeEntity[], relations: KnowledgeRelation[]) {
  return { 
    nodes: entities, 
    links: relations.map(rel => ({
      source: rel.source_entity_id,
      target: rel.target_entity_id,
      relationType: rel.relation_type,
      confidence: rel.confidence,
      context: rel.context
    }))
  };
}

/**
 * 获取实体类型统计
 */
export function getEntityTypeStats(entities: KnowledgeEntity[]) {
  const stats: Record<string, number> = {};
  entities.forEach(entity => {
    stats[entity.entity_type] = (stats[entity.entity_type] || 0) + 1;
  });
  return stats;
}

// 导出默认数据
export default nanyinData;
