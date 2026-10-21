import React, { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import ForceGraph3D from 'react-force-graph-3d';
import { Search, X, RotateCcw, Info, Edit, Save, X as Close } from 'lucide-react';
import {
  loadNanyinKnowledgeGraph,
  convertToGraphData,
  searchEntities,
  getRelatedEntities,
  entityTypeConfig,
  type EntityType,
  type KnowledgeEntity
} from '../../lib/nanyinDataLoader';
import { useAuthStore, hasPermission, UserRole } from '../../stores/useAuthStore';

export const AdvancedKnowledgeGraph3D: React.FC<{ lang?: 'zh' | 'en' }> = ({ lang = 'zh' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedNode, setSelectedNode] = useState<KnowledgeEntity | null>(null);
  const [highlightNodes, setHighlightNodes] = useState<Set<string>>(new Set());
  const [showSidebar, setShowSidebar] = useState(true);
  const [activeFilters, setActiveFilters] = useState<Set<EntityType>>(new Set());
  const [isEditing, setIsEditing] = useState(false);
  const [editedEntity, setEditedEntity] = useState<KnowledgeEntity | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newEntity, setNewEntity] = useState<Partial<KnowledgeEntity>>({
    name_cn: '',
    description_cn: '',
    entity_type: 'person' as EntityType,
    properties: {}
  });

  // 添加关系相关状态
  const [isAddingRelation, setIsAddingRelation] = useState(false);
  const [newRelation, setNewRelation] = useState({
    targetEntityId: '',
    relationType: '',
    context: ''
  });
  const { user } = useAuthStore();

  // 只有研究员和管理员可以编辑知识图谱
  const canEdit = hasPermission(user, UserRole.RESEARCHER);

  // 本地状态管理
  const [localEntities, setLocalEntities] = useState<KnowledgeEntity[]>([]);
  const [localRelations, setLocalRelations] = useState<any[]>([]);

  // 加载数据
  const { entities, relations, graphData } = useMemo(() => {
    const data = loadNanyinKnowledgeGraph();
    const graph = convertToGraphData([...data.entities, ...localEntities], [...data.relations, ...localRelations]);
    return {
      entities: [...data.entities, ...localEntities],
      relations: [...data.relations, ...localRelations],
      graphData: graph
    };
  }, [localEntities, localRelations]);

  // 初始化本地状态
  useEffect(() => {
    loadNanyinKnowledgeGraph();
    setLocalEntities([]);
    setLocalRelations([]);
  }, []);

  // 更新容器大小
  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        setSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight
        });
      }
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // 节点点击处理
  const handleNodeClick = useCallback((node: KnowledgeEntity) => {
    setSelectedNode(node);

    // 获取相关节点
    const related = getRelatedEntities(node.id, entities, relations);
    const relatedIds = new Set([node.id, ...related.map(e => e.id)]);
    setHighlightNodes(relatedIds);

    // 触发全局事件
    window.dispatchEvent(new CustomEvent('node-selected', { detail: node }));
  }, [entities, relations]);

  // 搜索功能
  const handleSearch = useCallback((term: string) => {
    setSearchTerm(term);
    if (!term.trim()) {
      setHighlightNodes(new Set());
      return;
    }

    const results = searchEntities(term, entities);
    const resultIds = new Set(results.map(e => e.id));
    setHighlightNodes(resultIds);
  }, [entities]);

  // 重置视图
  const handleReset = useCallback(() => {
    setSelectedNode(null);
    setHighlightNodes(new Set());
    setSearchTerm('');
  }, []);

  // 过滤节点
  const filteredNodes = useMemo(() => {
    if (activeFilters.size === 0) return graphData.nodes;
    return graphData.nodes.filter(node => activeFilters.has(node.entity_type as EntityType));
  }, [graphData.nodes, activeFilters]);

  const filteredLinks = useMemo(() => {
    const nodeIds = new Set(filteredNodes.map(n => n.id));
    return graphData.links.filter(
      link => nodeIds.has(link.source as string) && nodeIds.has(link.target as string)
    );
  }, [filteredNodes, graphData.links]);

  // 切换过滤器
  const toggleFilter = (type: EntityType) => {
    const newFilters = new Set(activeFilters);
    if (newFilters.has(type)) {
      newFilters.delete(type);
    } else {
      newFilters.add(type);
    }
    setActiveFilters(newFilters);
  };

  // 开始编辑
  const startEditing = useCallback(() => {
    if (selectedNode && canEdit) {
      setEditedEntity({ ...selectedNode });
      setIsEditing(true);
    }
  }, [selectedNode, canEdit]);

  // 保存编辑
  const saveEdit = useCallback(async () => {
    if (editedEntity) {
      try {
        // 更新本地状态
        setLocalEntities(prev => prev.map(entity =>
          entity.id === editedEntity.id ? editedEntity : entity
        ));

        // 模拟保存成功
        alert('保存成功！');
        setIsEditing(false);
        setEditedEntity(null);
      } catch (error) {
        console.error('保存失败:', error);
        alert('保存失败，请稍后重试');
      }
    }
  }, [editedEntity]);

  // 取消编辑
  const cancelEdit = useCallback(() => {
    setIsEditing(false);
    setEditedEntity(null);
  }, []);

  // 处理编辑字段变化
  const handleEditChange = useCallback((field: string, value: string) => {
    if (editedEntity) {
      setEditedEntity(prev => {
        if (!prev) return null;

        // 处理嵌套属性
        if (field.includes('.')) {
          const [parent, child] = field.split('.');
          return {
            ...prev,
            [parent]: {
              ...(prev[parent as keyof KnowledgeEntity] as object),
              [child]: value
            }
          };
        }

        // 处理普通属性
        return {
          ...prev,
          [field]: value
        };
      });
    }
  }, [editedEntity]);

  // 处理新节点字段变化
  const handleNewEntityChange = useCallback((field: string, value: string | EntityType) => {
    setNewEntity(prev => {
      // 处理嵌套属性
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        const prevAny = prev as Record<string, any>;
        return {
          ...prev,
          [parent]: {
            ...(prevAny[parent] || {}),
            [child]: value
          }
        };
      }

      // 处理普通属性
      return {
        ...prev,
        [field]: value
      };
    });
  }, []);

  // 开始添加节点
  const startAdding = useCallback(() => {
    if (canEdit) {
      setIsAdding(true);
      setSelectedNode(null);
      setIsEditing(false);
      setNewEntity({
        name_cn: '',
        description_cn: '',
        entity_type: 'person' as EntityType,
        properties: {}
      });
    }
  }, [canEdit]);

  // 保存新节点
  const saveNewEntity = useCallback(async () => {
    if (newEntity.name_cn && newEntity.description_cn && newEntity.entity_type) {
      try {
        // 创建新节点
        const newNode: KnowledgeEntity = {
          id: `new_${Date.now()}`,
          name: newEntity.name_cn,
          name_cn: newEntity.name_cn,
          name_tw: newEntity.name_tw || '',
          entity_type: newEntity.entity_type,
          description: newEntity.description_cn,
          description_cn: newEntity.description_cn,
          description_tw: newEntity.description_tw || '',
          properties: newEntity.properties || {}
        };

        // 保存到后端
        try {
          const { knowledgeGraphAPI } = await import('../../services/api');
          await knowledgeGraphAPI.addNode({
            name: newNode.name_cn,
            type: newNode.entity_type,
            description: newNode.description_cn
          });
        } catch (error) {
          console.error('API调用失败，使用本地添加:', error);
          // API调用失败时，只添加到本地状态
        }

        // 添加到本地状态
        setLocalEntities(prev => [...prev, newNode]);

        // 模拟保存成功
        alert('添加节点成功！');
        setIsAdding(false);
        setNewEntity({
          name_cn: '',
          description_cn: '',
          entity_type: 'person' as EntityType,
          properties: {}
        });
      } catch (error) {
        console.error('保存失败:', error);
        alert('添加节点失败，请稍后重试');
      }
    } else {
      alert('请填写必要字段！');
    }
  }, [newEntity]);

  // 取消添加节点
  const cancelAdding = useCallback(() => {
    setIsAdding(false);
    setNewEntity({
      name_cn: '',
      description_cn: '',
      entity_type: 'person' as EntityType,
      properties: {}
    });
  }, []);

  // 开始添加关系
  const startAddingRelation = useCallback(() => {
    if (selectedNode && canEdit) {
      setIsAddingRelation(true);
      setNewRelation({
        targetEntityId: '',
        relationType: '',
        context: ''
      });
    }
  }, [selectedNode, canEdit]);

  // 保存关系
  const saveRelation = useCallback(async () => {
    if (selectedNode && newRelation.targetEntityId && newRelation.relationType) {
      try {
        // 创建新关系
        const relation = {
          id: `rel_${Date.now()}`,
          source_entity_id: selectedNode.id,
          target_entity_id: newRelation.targetEntityId,
          relation_type: newRelation.relationType,
          context: newRelation.context
        };

        // 保存到后端
        try {
          const { knowledgeGraphAPI } = await import('../../services/api');
          await knowledgeGraphAPI.addLink({
            source: selectedNode.id,
            target: newRelation.targetEntityId,
            type: newRelation.relationType,
            description: newRelation.context
          });
        } catch (error) {
          console.error('API调用失败，使用本地添加:', error);
          // API调用失败时，只添加到本地状态
        }

        // 添加到本地状态
        setLocalRelations(prev => [...prev, relation]);

        // 模拟保存成功
        alert('添加关系成功！');
        setIsAddingRelation(false);
        setNewRelation({
          targetEntityId: '',
          relationType: '',
          context: ''
        });
      } catch (error) {
        console.error('保存失败:', error);
        alert('添加关系失败，请稍后重试');
      }
    } else {
      alert('请填写必要字段！');
    }
  }, [selectedNode, newRelation]);

  // 取消添加关系
  const cancelAddingRelation = useCallback(() => {
    setIsAddingRelation(false);
    setNewRelation({
      targetEntityId: '',
      relationType: '',
      context: ''
    });
  }, []);

  // 节点标签
  const nodeLabel = useCallback((node: KnowledgeEntity) => {
    return `
      <div style="
        background: rgba(0,0,0,0.8); 
        color: #FFD700; 
        padding: 8px 12px; 
        border-radius: 6px; 
        font-size: 13px;
        border: 1px solid #FFD700;
        max-width: 200px;
      ">
        <strong style="font-size: 14px;">${node.name_cn}</strong><br/>
        <span style="color: #aaa; font-size: 11px;">${entityTypeConfig[node.entity_type].label}</span><br/>
        <span style="color: #ccc; font-size: 12px;">${node.description_cn.substring(0, 50)}...</span>
      </div>
    `;
  }, [lang]);

  // 节点颜色（根据高亮状态）
  const getNodeColor = useCallback((node: KnowledgeEntity) => {
    const config = entityTypeConfig[node.entity_type];
    if (highlightNodes.size === 0) return config.color;
    return highlightNodes.has(node.id) ? config.color : '#444';
  }, [highlightNodes]);

  // 获取选中节点的相关信息
  const selectedNodeRelations = useMemo(() => {
    if (!selectedNode) return [];
    return relations.filter(
      rel => rel.source_entity_id === selectedNode.id || rel.target_entity_id === selectedNode.id
    );
  }, [selectedNode, relations]);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
      {/* 3D 图谱 */}
      {size.width > 0 && (
        <ForceGraph3D
          width={size.width}
          height={size.height}
          graphData={{ nodes: filteredNodes, links: filteredLinks }}
          backgroundColor="#1a1a2e"
          nodeLabel={nodeLabel}
          nodeColor={getNodeColor}
          nodeVal={(node: KnowledgeEntity) => entityTypeConfig[node.entity_type].size}
          linkWidth={1}
          linkOpacity={0.4}
          linkColor={() => '#FFD700'}
          onNodeClick={handleNodeClick}
          enableNodeDrag={true}
          enableNavigationControls={true}
          showNavInfo={false}
          warmupTicks={150}
          cooldownTicks={100}


          linkDirectionalParticles={2}
          linkDirectionalParticleWidth={2}
        />
      )}

      {/* 顶部工具栏 */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        right: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 100
      }}>
        {/* 搜索框 */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          backgroundColor: 'rgba(0,0,0,0.7)',
          padding: '10px 15px',
          borderRadius: '25px',
          border: '1px solid #FFD700'
        }}>
          <Search size={18} color="#FFD700" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder={lang === 'zh' ? "搜索人物、乐器、曲目..." : "Search people, instruments, songs..."}
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#FFD700',
              fontSize: '14px',
              width: '200px'
            }}
          />
          {searchTerm && (
            <X
              size={16}
              color="#FFD700"
              style={{ cursor: 'pointer' }}
              onClick={() => handleSearch('')}
            />
          )}
        </div>

        {/* 控制按钮 */}
        <div style={{
          display: 'flex',
          gap: '10px'
        }}>
          {canEdit && (
            <button
              onClick={startAdding}
              style={{
                backgroundColor: 'rgba(0,0,0,0.7)',
                border: '1px solid #FFD700',
                borderRadius: '50%',
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(76,175,80,0.8)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.7)'}
              title={lang === 'zh' ? '添加节点' : 'Add Node'}
            >
              <div style={{ color: '#FFD700', fontSize: '18px', fontWeight: 'bold' }}>+</div>
            </button>
          )}
          <button
            onClick={handleReset}
            style={{
              backgroundColor: 'rgba(0,0,0,0.7)',
              border: '1px solid #FFD700',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(183,28,28,0.8)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.7)'}
          >
            <RotateCcw size={18} color="#FFD700" />
          </button>
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            style={{
              backgroundColor: 'rgba(0,0,0,0.7)',
              border: '1px solid #FFD700',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(183,28,28,0.8)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.7)'}
          >
            <Info size={18} color="#FFD700" />
          </button>
        </div>
      </div>

      {/* 左侧过滤器 */}
      <div style={{
        position: 'absolute',
        left: '20px',
        top: '80px',
        backgroundColor: 'rgba(0,0,0,0.7)',
        borderRadius: '12px',
        padding: '15px',
        border: '1px solid #FFD700',
        zIndex: 100
      }}>
        <h4 style={{ color: '#FFD700', margin: '0 0 10px 0', fontSize: '12px' }}>{lang === 'zh' ? '类型筛选' : 'Type Filter'}</h4>
        {Object.entries(entityTypeConfig).map(([type, config]) => (
          <div
            key={type}
            onClick={() => toggleFilter(type as EntityType)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 10px',
              cursor: 'pointer',
              borderRadius: '6px',
              marginBottom: '4px',
              backgroundColor: activeFilters.has(type as EntityType) ? 'rgba(183,28,28,0.5)' : 'transparent',
              transition: 'all 0.2s'
            }}
          >
            <div style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              backgroundColor: config.color
            }} />
            <span style={{ color: '#FFD700', fontSize: '12px' }}>{config.label}</span>
          </div>
        ))}
      </div>

      {/* 右侧详情面板 */}
      {showSidebar && (isAdding || selectedNode) && (
        <div style={{
          position: 'absolute',
          right: '20px',
          top: '80px',
          width: '300px',
          maxHeight: 'calc(100% - 100px)',
          backgroundColor: 'rgba(0,0,0,0.85)',
          borderRadius: '12px',
          padding: '20px',
          border: '2px solid #FFD700',
          overflowY: 'auto',
          zIndex: 100
        }}>
          {/* 关闭按钮 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '15px'
          }}>
            {isAdding ? (
              <span style={{
                backgroundColor: '#4CAF50',
                color: '#fff',
                padding: '4px 10px',
                borderRadius: '12px',
                fontSize: '11px'
              }}>
                {lang === 'zh' ? '添加节点' : 'Add Node'}
              </span>
            ) : (
              <span style={{
                backgroundColor: entityTypeConfig[selectedNode!.entity_type].color,
                color: '#fff',
                padding: '4px 10px',
                borderRadius: '12px',
                fontSize: '11px'
              }}>
                {entityTypeConfig[selectedNode!.entity_type].label}
              </span>
            )}
            <div style={{ display: 'flex', gap: '8px' }}>
              {isAdding ? (
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button
                    onClick={saveNewEntity}
                    style={{
                      backgroundColor: 'rgba(76,175,80,0.3)',
                      border: '1px solid #4CAF50',
                      borderRadius: '4px',
                      padding: '4px 8px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    <Save size={14} color="#4CAF50" />
                  </button>
                  <button
                    onClick={cancelAdding}
                    style={{
                      backgroundColor: 'rgba(244,67,54,0.3)',
                      border: '1px solid #F44336',
                      borderRadius: '4px',
                      padding: '4px 8px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    <Close size={14} color="#F44336" />
                  </button>
                </div>
              ) : isAddingRelation ? (
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button
                    onClick={saveRelation}
                    style={{
                      backgroundColor: 'rgba(76,175,80,0.3)',
                      border: '1px solid #4CAF50',
                      borderRadius: '4px',
                      padding: '4px 8px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    <Save size={14} color="#4CAF50" />
                  </button>
                  <button
                    onClick={cancelAddingRelation}
                    style={{
                      backgroundColor: 'rgba(244,67,54,0.3)',
                      border: '1px solid #F44336',
                      borderRadius: '4px',
                      padding: '4px 8px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    <Close size={14} color="#F44336" />
                  </button>
                </div>
              ) : (
                <>
                  {canEdit && !isEditing && !isAddingRelation && (
                    <>
                      <button
                        onClick={startEditing}
                        style={{
                          backgroundColor: 'rgba(255,215,0,0.2)',
                          border: '1px solid #FFD700',
                          borderRadius: '4px',
                          padding: '4px 8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer'
                        }}
                      >
                        <Edit size={14} color="#FFD700" />
                        <span style={{ color: '#FFD700', fontSize: '12px' }}>编辑</span>
                      </button>
                      <button
                        onClick={startAddingRelation}
                        style={{
                          backgroundColor: 'rgba(76,175,80,0.2)',
                          border: '1px solid #4CAF50',
                          borderRadius: '4px',
                          padding: '4px 8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer'
                        }}
                      >
                        <Edit size={14} color="#4CAF50" />
                        <span style={{ color: '#4CAF50', fontSize: '12px' }}>添加关系</span>
                      </button>
                    </>
                  )}
                  {isEditing && (
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button
                        onClick={saveEdit}
                        style={{
                          backgroundColor: 'rgba(76,175,80,0.3)',
                          border: '1px solid #4CAF50',
                          borderRadius: '4px',
                          padding: '4px 8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer'
                        }}
                      >
                        <Save size={14} color="#4CAF50" />
                      </button>
                      <button
                        onClick={cancelEdit}
                        style={{
                          backgroundColor: 'rgba(244,67,54,0.3)',
                          border: '1px solid #F44336',
                          borderRadius: '4px',
                          padding: '4px 8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer'
                        }}
                      >
                        <Close size={14} color="#F44336" />
                      </button>
                    </div>
                  )}
                </>
              )}
              <X
                size={18}
                color="#FFD700"
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  setSelectedNode(null);
                  setIsEditing(false);
                  setEditedEntity(null);
                  setIsAdding(false);
                  setIsAddingRelation(false);
                  setNewEntity({
                    name_cn: '',
                    description_cn: '',
                    entity_type: 'person' as EntityType,
                    properties: {}
                  });
                  setNewRelation({
                    targetEntityId: '',
                    relationType: '',
                    context: ''
                  });
                }}
              />
            </div>
          </div>

          {/* 添加节点模式 */}
          {isAdding ? (
            <div>
              {/* 节点类型选择 */}
              <div style={{ marginBottom: '15px' }}>
                <label style={{ color: '#FFD700', fontSize: '12px', display: 'block', marginBottom: '4px' }}>{lang === 'zh' ? '节点类型' : 'Node Type'}</label>
                <select
                  value={newEntity.entity_type}
                  onChange={(e) => handleNewEntityChange('entity_type', e.target.value as EntityType)}
                  style={{
                    width: '100%',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    border: '1px solid #FFD700',
                    borderRadius: '4px',
                    padding: '8px',
                    color: '#FFD700',
                    fontSize: '14px'
                  }}
                >
                  {Object.entries(entityTypeConfig).map(([type, config]) => (
                    <option key={type} value={type}>
                      {config.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* 名称输入 */}
              <div style={{ marginBottom: '15px' }}>
                <label style={{ color: '#FFD700', fontSize: '12px', display: 'block', marginBottom: '4px' }}>{lang === 'zh' ? '名称' : 'Name'}</label>
                <input
                  type="text"
                  value={newEntity.name_cn || ''}
                  onChange={(e) => handleNewEntityChange('name_cn', e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    border: '1px solid #FFD700',
                    borderRadius: '4px',
                    padding: '8px',
                    color: '#FFD700',
                    fontSize: '14px'
                  }}
                  placeholder={lang === 'zh' ? '请输入节点名称' : 'Enter node name'}
                />
              </div>

              {/* 描述输入 */}
              <div style={{ marginBottom: '15px' }}>
                <label style={{ color: '#FFD700', fontSize: '12px', display: 'block', marginBottom: '4px' }}>{lang === 'zh' ? '描述' : 'Description'}</label>
                <textarea
                  value={newEntity.description_cn || ''}
                  onChange={(e) => handleNewEntityChange('description_cn', e.target.value)}
                  style={{
                    width: '100%',
                    height: '100px',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    border: '1px solid #FFD700',
                    borderRadius: '4px',
                    padding: '8px',
                    color: '#ccc',
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                  placeholder={lang === 'zh' ? '请输入节点描述' : 'Enter node description'}
                />
              </div>

              {/* 属性输入 */}
              <div style={{ marginBottom: '15px' }}>
                <h4 style={{ color: '#FFD700', fontSize: '13px', marginBottom: '8px' }}>{lang === 'zh' ? '属性' : 'Properties'}</h4>
                <div style={{
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  border: '1px dashed #FFD700',
                  borderRadius: '4px',
                  padding: '10px',
                  textAlign: 'center'
                }}>
                  <span style={{ color: '#888', fontSize: '12px' }}>
                    {lang === 'zh' ? '添加节点后可编辑属性' : 'Edit properties after adding node'}
                  </span>
                </div>
              </div>
            </div>
          ) : isAddingRelation ? (
            <div>
              <h4 style={{ color: '#4CAF50', margin: '0 0 15px 0', fontSize: '16px' }}>{lang === 'zh' ? '添加关系' : 'Add Relation'}</h4>

              {/* 目标节点选择 */}
              <div style={{ marginBottom: '15px' }}>
                <label style={{ color: '#FFD700', fontSize: '12px', display: 'block', marginBottom: '4px' }}>{lang === 'zh' ? '目标节点' : 'Target Node'}</label>
                <select
                  value={newRelation.targetEntityId}
                  onChange={(e) => setNewRelation(prev => ({ ...prev, targetEntityId: e.target.value }))}
                  style={{
                    width: '100%',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    border: '1px solid #FFD700',
                    borderRadius: '4px',
                    padding: '8px',
                    color: '#FFD700',
                    fontSize: '14px'
                  }}
                >
                  <option value="">{lang === 'zh' ? '选择目标节点' : 'Select target node'}</option>
                  {entities.filter(entity => entity.id !== selectedNode?.id).map(entity => (
                    <option key={entity.id} value={entity.id}>
                      {entity.name_cn} ({entityTypeConfig[entity.entity_type].label})
                    </option>
                  ))}
                </select>
              </div>

              {/* 关系类型 */}
              <div style={{ marginBottom: '15px' }}>
                <label style={{ color: '#FFD700', fontSize: '12px', display: 'block', marginBottom: '4px' }}>{lang === 'zh' ? '关系类型' : 'Relation Type'}</label>
                <input
                  type="text"
                  value={newRelation.relationType}
                  onChange={(e) => setNewRelation(prev => ({ ...prev, relationType: e.target.value }))}
                  style={{
                    width: '100%',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    border: '1px solid #FFD700',
                    borderRadius: '4px',
                    padding: '8px',
                    color: '#FFD700',
                    fontSize: '14px'
                  }}
                  placeholder={lang === 'zh' ? '例如：演奏' : 'e.g., plays'}
                />
              </div>

              {/* 关系上下文 */}
              <div style={{ marginBottom: '15px' }}>
                <label style={{ color: '#FFD700', fontSize: '12px', display: 'block', marginBottom: '4px' }}>{lang === 'zh' ? '关系描述' : 'Relation Context'}</label>
                <textarea
                  value={newRelation.context}
                  onChange={(e) => setNewRelation(prev => ({ ...prev, context: e.target.value }))}
                  style={{
                    width: '100%',
                    height: '80px',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    border: '1px solid #FFD700',
                    borderRadius: '4px',
                    padding: '8px',
                    color: '#ccc',
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                  placeholder={lang === 'zh' ? '描述关系的具体内容' : 'Describe the relation context'}
                />
              </div>
            </div>
          ) : isEditing && editedEntity ? (
            <div>
              {/* 标题编辑 */}
              <div style={{ marginBottom: '15px' }}>
                <label style={{ color: '#FFD700', fontSize: '12px', display: 'block', marginBottom: '4px' }}>名称</label>
                <input
                  type="text"
                  value={editedEntity.name_cn}
                  onChange={(e) => handleEditChange('name_cn', e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    border: '1px solid #FFD700',
                    borderRadius: '4px',
                    padding: '8px',
                    color: '#FFD700',
                    fontSize: '14px'
                  }}
                />
              </div>

              {/* 描述编辑 */}
              <div style={{ marginBottom: '15px' }}>
                <label style={{ color: '#FFD700', fontSize: '12px', display: 'block', marginBottom: '4px' }}>描述</label>
                <textarea
                  value={editedEntity.description_cn}
                  onChange={(e) => handleEditChange('description_cn', e.target.value)}
                  style={{
                    width: '100%',
                    height: '100px',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    border: '1px solid #FFD700',
                    borderRadius: '4px',
                    padding: '8px',
                    color: '#ccc',
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                />
              </div>

              {/* 属性编辑 */}
              {Object.keys(editedEntity.properties).length > 0 && (
                <div style={{ marginBottom: '15px' }}>
                  <h4 style={{ color: '#FFD700', fontSize: '13px', marginBottom: '8px' }}>{lang === 'zh' ? '详细信息' : 'Details'}</h4>
                  {Object.entries(editedEntity.properties).map(([key, value]) => (
                    <div key={key} style={{ marginBottom: '8px' }}>
                      <label style={{ color: '#888', fontSize: '12px', display: 'block', marginBottom: '4px' }}>{key}</label>
                      <input
                        type="text"
                        value={String(value)}
                        onChange={(e) => handleEditChange(`properties.${key}`, e.target.value)}
                        style={{
                          width: '100%',
                          backgroundColor: 'rgba(255,255,255,0.1)',
                          border: '1px solid #333',
                          borderRadius: '4px',
                          padding: '6px',
                          color: '#FFD700',
                          fontSize: '12px'
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : selectedNode ? (
            <>
              {/* 标题 */}
              <h2 style={{
                color: '#FFD700',
                margin: '0 0 10px 0',
                fontSize: '22px'
              }}>
                {selectedNode.name_cn}
              </h2>

              {/* 描述 */}
              <p style={{
                color: '#ccc',
                fontSize: '14px',
                lineHeight: '1.6',
                marginBottom: '15px'
              }}>
                {selectedNode.description_cn}
              </p>

              {/* 属性 */}
              {Object.keys(selectedNode.properties).length > 0 && (
                <div style={{ marginBottom: '15px' }}>
                  <h4 style={{ color: '#FFD700', fontSize: '13px', marginBottom: '8px' }}>{lang === 'zh' ? '详细信息' : 'Details'}</h4>
                  {Object.entries(selectedNode.properties).map(([key, value]) => (
                    <div key={key} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '6px 0',
                      borderBottom: '1px solid #333'
                    }}>
                      <span style={{ color: '#888', fontSize: '12px' }}>{key}</span>
                      <span style={{ color: '#FFD700', fontSize: '12px' }}>{String(value)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* 相关关系 */}
              {selectedNodeRelations.length > 0 && (
                <div>
                  <h4 style={{ color: '#FFD700', fontSize: '13px', marginBottom: '8px' }}>
                    {lang === 'zh' ? '相关关系' : 'Related Relations'} ({selectedNodeRelations.length})
                  </h4>
                  {selectedNodeRelations.map((rel, idx) => {
                    const isSource = rel.source_entity_id === selectedNode.id;
                    const otherId = isSource ? rel.target_entity_id : rel.source_entity_id;
                    const otherEntity = entities.find(e => e.id === otherId);
                    return (
                      <div key={idx} style={{
                        padding: '8px',
                        backgroundColor: 'rgba(255,215,0,0.1)',
                        borderRadius: '6px',
                        marginBottom: '6px'
                      }}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: '12px'
                        }}>
                          <span style={{ color: '#888' }}>
                            {isSource ? '→' : '←'}
                          </span>
                          <span style={{ color: '#FFD700' }}>{rel.relation_type}</span>
                          <span style={{ color: '#fff' }}>{otherEntity?.name_cn}</span>
                        </div>
                        <div style={{ color: '#666', fontSize: '11px', marginTop: '4px' }}>
                          {rel.context}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : null}
        </div>
      )}

      {/* 底部统计 */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '20px',
        backgroundColor: 'rgba(0,0,0,0.7)',
        borderRadius: '8px',
        padding: '10px 15px',
        border: '1px solid #FFD700',
        zIndex: 100
      }}>
        <div style={{ color: '#FFD700', fontSize: '12px' }}>
          {lang === 'zh' ? '节点: ' : 'Nodes: '}{filteredNodes.length} | {lang === 'zh' ? '关系: ' : 'Relations: '}{filteredLinks.length}
        </div>
      </div>
    </div>
  );
};

export default AdvancedKnowledgeGraph3D;
