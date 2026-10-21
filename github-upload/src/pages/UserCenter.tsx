import React, { useState, useEffect } from 'react';
import { useAuthStore, getRoleDisplayName, UserRole } from '../stores/useAuthStore';
import { ResearcherApplication } from '../components/ui/ResearcherApplication';
import { LogOut, Award, FileText, CheckCircle, Clock, Star, BookOpen } from 'lucide-react';

interface UserCenterProps {
  lang?: 'zh' | 'en';
}

export const UserCenter: React.FC<UserCenterProps> = ({ lang = 'zh' }) => {
  const { user, logout, isAuthenticated, getApplications, getAllApplications, reviewApplication } = useAuthStore();
  const [showResearcherApplication, setShowResearcherApplication] = useState(false);
  const [applications, setApplications] = useState<any[]>([]);
  const [allApplications, setAllApplications] = useState<any[]>([]);
  const [reviewingApplication, setReviewingApplication] = useState<any>(null);
  const [reviewMessage, setReviewMessage] = useState('');

  // 模拟用户数据
  const defaultUser = {
    id: 'guest-123',
    email: 'guest@example.com',
    username: lang === 'zh' ? '访客用户' : 'Guest User',
    role: 'guest',
    profile: {
      joinDate: new Date().toISOString(),
      level: '1',
      learningTime: 0,
      collectedSongs: 0,
      masteredScores: 0
    }
  };

  // 确保用户对象结构正确，特别是研究员用户
  const currentUser = {
    ...(user || defaultUser),
    username: user?.username || '游客',
    profile: user?.profile || {
      joinDate: new Date().toISOString(),
      level: '1',
      learningTime: 0,
      collectedSongs: 0,
      masteredScores: 0
    }
  };

  // 获取申请记录
  useEffect(() => {
    if (isAuthenticated) {
      loadApplications();
      // 如果是管理员，加载所有申请
      if (user?.role === 'admin') {
        loadAllApplications();
      }
    }
  }, [isAuthenticated, user?.role]);

  const loadApplications = async () => {
    try {
      const apps = await getApplications();
      setApplications(apps);
    } catch (error) {
      console.error('Failed to load applications:', error);
    }
  };

  const loadAllApplications = async () => {
    try {
      const apps = await getAllApplications();
      setAllApplications(apps);
    } catch (error) {
      console.error('Failed to load all applications:', error);
    }
  };

  const handleReviewApplication = async (id: string, status: 'approved' | 'rejected') => {
    try {
      const success = await reviewApplication(id, status, reviewMessage);
      if (success) {
        alert(lang === 'zh' ? '审核成功' : 'Review successful');
        loadAllApplications();
        setReviewingApplication(null);
        setReviewMessage('');
      } else {
        alert(lang === 'zh' ? '审核失败' : 'Review failed');
      }
    } catch (error) {
      console.error('Failed to review application:', error);
      alert(lang === 'zh' ? '审核失败' : 'Review failed');
    }
  };

  // 统计数据
  const stats = [
    {
      icon: <Clock size={24} />,
      label: lang === 'zh' ? '学习时长' : 'Learning Time',
      value: `${currentUser.profile.learningTime} ${lang === 'zh' ? '分钟' : 'minutes'}`
    },
    {
      icon: <Star size={24} />,
      label: lang === 'zh' ? '收藏曲目' : 'Collected Songs',
      value: currentUser.profile.collectedSongs.toString()
    },
    {
      icon: <BookOpen size={24} />,
      label: lang === 'zh' ? '掌握工乂谱' : 'Mastered Scores',
      value: currentUser.profile.masteredScores.toString()
    }
  ];

  return (
    <div style={{
      width: '100%',
      height: '100%',
      padding: '40px',
      backgroundColor: '#F5F2E8',
      overflow: 'auto'
    }}>
      {/* 个人信息卡片 */}
      <div style={{
        backgroundColor: '#fff',
        borderRadius: '16px',
        padding: '30px',
        marginBottom: '30px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
        border: '1px solid #ddd'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              backgroundColor: '#B71C1C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFD700',
              fontSize: '40px',
              fontWeight: 'bold',
              border: '3px solid #FFD700'
            }}>
              {currentUser.username.charAt(0)}
            </div>
            <div>
              <h2 style={{ margin: '0 0 10px 0', fontSize: '24px', color: '#333' }}>
                {currentUser.username}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                <div style={{
                  backgroundColor: '#E3F2FD',
                  color: '#1976D2',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}>
                  <Award size={16} />
                  {getRoleDisplayName(currentUser.role as UserRole)}
                </div>
                <div style={{ color: '#666', fontSize: '14px' }}>
                  {lang === 'zh' ? '注册于' : 'Joined on'}: {new Date(currentUser.profile.joinDate).toLocaleDateString()}
                </div>
              </div>
              <div style={{ color: '#666', fontSize: '14px' }}>
                {currentUser.email}
              </div>
            </div>
          </div>
          {isAuthenticated && (
            <button
              onClick={logout}
              style={{
                backgroundColor: 'transparent',
                border: '1px solid #B71C1C',
                color: '#B71C1C',
                padding: '10px 20px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#B71C1C';
                e.currentTarget.style.color = '#FFD700';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#B71C1C';
              }}
            >
              <LogOut size={16} />
              {lang === 'zh' ? '退出登录' : 'Logout'}
            </button>
          )}
        </div>
      </div>

      {/* 统计数据 */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        {stats.map((stat, index) => (
          <div key={index} style={{
            backgroundColor: '#fff',
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 5px 15px rgba(0,0,0,0.05)',
            border: '1px solid #ddd',
            display: 'flex',
            alignItems: 'center',
            gap: '15px'
          }}>
            <div style={{
              width: '50px',
              height: '50px',
              borderRadius: '10px',
              backgroundColor: '#B71C1C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFD700'
            }}>
              {stat.icon}
            </div>
            <div>
              <div style={{ color: '#666', fontSize: '14px', marginBottom: '5px' }}>
                {stat.label}
              </div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#333' }}>
                {stat.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 研究员认证申请 */}
      <div style={{
        backgroundColor: '#fff',
        borderRadius: '16px',
        padding: '30px',
        marginBottom: '30px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
        border: '1px solid #ddd'
      }}>
        <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', color: '#333', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Award size={20} color="#B71C1C" />
          {lang === 'zh' ? '研究员认证' : 'Researcher Certification'}
        </h3>

        {currentUser.role === 'researcher' ? (
          <div style={{
            backgroundColor: 'rgba(76,175,80,0.1)',
            color: '#4CAF50',
            padding: '20px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '15px'
          }}>
            <CheckCircle size={32} />
            <div>
              <h4 style={{ margin: '0 0 5px 0', fontSize: '16px', fontWeight: 'bold' }}>
                {lang === 'zh' ? '已认证为研究员' : 'Already certified as Researcher'}
              </h4>
              <p style={{ margin: 0, fontSize: '14px' }}>
                {lang === 'zh' ? '您已经拥有研究员权限，可以进行高级操作。' : 'You already have researcher permissions and can perform advanced operations.'}
              </p>
            </div>
          </div>
        ) : (
          <div>
            <p style={{ margin: '0 0 20px 0', color: '#666', lineHeight: '1.6' }}>
              {lang === 'zh' ? '成为研究员后，您将获得以下权限：' : 'After becoming a researcher, you will gain the following permissions:'}
            </p>
            <ul style={{ margin: '0 0 20px 0', paddingLeft: '20px', color: '#666' }}>
              <li style={{ marginBottom: '8px' }}>{lang === 'zh' ? '编辑知识图谱节点和关系' : 'Edit knowledge graph nodes and relationships'}</li>
              <li style={{ marginBottom: '8px' }}>{lang === 'zh' ? '上传和管理工乂谱' : 'Upload and manage scores'}</li>
              <li style={{ marginBottom: '8px' }}>{lang === 'zh' ? '参与南音文化研究项目' : 'Participate in Nanyin culture research projects'}</li>
              <li>{lang === 'zh' ? '获得更多高级功能访问权限' : 'Gain access to more advanced features'}</li>
            </ul>
            <button
              onClick={() => setShowResearcherApplication(true)}
              style={{
                backgroundColor: '#B71C1C',
                color: '#FFD700',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#9A1B1B';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#B71C1C';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <FileText size={18} />
              {lang === 'zh' ? '申请研究员认证' : 'Apply for Researcher Certification'}
            </button>
          </div>
        )}
      </div>

      {/* 申请记录 */}
      {isAuthenticated && applications.length > 0 && (
        <div style={{
          backgroundColor: '#fff',
          borderRadius: '16px',
          padding: '30px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          border: '1px solid #ddd'
        }}>
          <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', color: '#333' }}>
            {lang === 'zh' ? '申请记录' : 'Application Records'}
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #ddd' }}>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#333' }}>
                    {lang === 'zh' ? '申请类型' : 'Application Type'}
                  </th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#333' }}>
                    {lang === 'zh' ? '申请时间' : 'Application Time'}
                  </th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#333' }}>
                    {lang === 'zh' ? '状态' : 'Status'}
                  </th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#333' }}>
                    {lang === 'zh' ? '操作' : 'Action'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px', color: '#666' }}>
                      {app.type === 'researcher' ? (lang === 'zh' ? '研究员认证' : 'Researcher Certification') : (lang === 'zh' ? '管理员认证' : 'Admin Certification')}
                    </td>
                    <td style={{ padding: '12px', color: '#666' }}>
                      {new Date(app.createdAt).toLocaleString()}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        backgroundColor: app.status === 'approved' ? 'rgba(76,175,80,0.1)' : app.status === 'rejected' ? 'rgba(244,67,54,0.1)' : 'rgba(33,150,243,0.1)',
                        color: app.status === 'approved' ? '#4CAF50' : app.status === 'rejected' ? '#F44336' : '#2196F3'
                      }}>
                        {app.status === 'approved' ? (lang === 'zh' ? '已通过' : 'Approved') : app.status === 'rejected' ? (lang === 'zh' ? '已拒绝' : 'Rejected') : (lang === 'zh' ? '审核中' : 'Pending')}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>
                      {app.file && (
                        <button
                          onClick={() => window.open(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/applications/${app._id}/file`, '_blank')}
                          style={{
                            backgroundColor: 'transparent',
                            border: '1px solid #1976D2',
                            color: '#1976D2',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            transition: 'all 0.3s'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#1976D2';
                            e.currentTarget.style.color = '#fff';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.color = '#1976D2';
                          }}
                        >
                          {lang === 'zh' ? '查看附件' : 'View Attachment'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 管理员申请管理 */}
      {isAuthenticated && currentUser.role === 'admin' && (
        <div style={{
          backgroundColor: '#fff',
          borderRadius: '16px',
          padding: '30px',
          marginBottom: '30px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          border: '1px solid #ddd'
        }}>
          <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', color: '#333' }}>
            {lang === 'zh' ? '申请管理' : 'Application Management'}
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #ddd' }}>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#333' }}>
                    {lang === 'zh' ? '申请类型' : 'Application Type'}
                  </th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#333' }}>
                    {lang === 'zh' ? '申请人' : 'Applicant'}
                  </th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#333' }}>
                    {lang === 'zh' ? '申请时间' : 'Application Time'}
                  </th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#333' }}>
                    {lang === 'zh' ? '状态' : 'Status'}
                  </th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#333' }}>
                    {lang === 'zh' ? '操作' : 'Action'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {allApplications.map((app) => (
                  <tr key={app._id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px', color: '#666' }}>
                      {app.type === 'researcher' ? (lang === 'zh' ? '研究员认证' : 'Researcher Certification') : (lang === 'zh' ? '管理员认证' : 'Admin Certification')}
                    </td>
                    <td style={{ padding: '12px', color: '#666' }}>
                      {app.user?.username || app.user?.email || 'Unknown User'}
                    </td>
                    <td style={{ padding: '12px', color: '#666' }}>
                      {new Date(app.createdAt).toLocaleString()}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        backgroundColor: app.status === 'approved' ? 'rgba(76,175,80,0.1)' : app.status === 'rejected' ? 'rgba(244,67,54,0.1)' : 'rgba(33,150,243,0.1)',
                        color: app.status === 'approved' ? '#4CAF50' : app.status === 'rejected' ? '#F44336' : '#2196F3'
                      }}>
                        {app.status === 'approved' ? (lang === 'zh' ? '已通过' : 'Approved') : app.status === 'rejected' ? (lang === 'zh' ? '已拒绝' : 'Rejected') : (lang === 'zh' ? '审核中' : 'Pending')}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {app.file && (
                          <button
                            onClick={() => window.open(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/applications/${app._id}/file`, '_blank')}
                            style={{
                              backgroundColor: 'transparent',
                              border: '1px solid #1976D2',
                              color: '#1976D2',
                              padding: '6px 12px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '12px',
                              transition: 'all 0.3s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#1976D2';
                              e.currentTarget.style.color = '#fff';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                              e.currentTarget.style.color = '#1976D2';
                            }}
                          >
                            {lang === 'zh' ? '查看附件' : 'View Attachment'}
                          </button>
                        )}
                        {app.status === 'pending' && (
                          <button
                            onClick={() => setReviewingApplication(app)}
                            style={{
                              backgroundColor: 'transparent',
                              border: '1px solid #B71C1C',
                              color: '#B71C1C',
                              padding: '6px 12px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '12px',
                              transition: 'all 0.3s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#B71C1C';
                              e.currentTarget.style.color = '#FFD700';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                              e.currentTarget.style.color = '#B71C1C';
                            }}
                          >
                            {lang === 'zh' ? '审核' : 'Review'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 审核申请模态框 */}
      {reviewingApplication && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#fff',
            borderRadius: '16px',
            padding: '30px',
            width: '500px',
            maxWidth: '90%',
            boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
          }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', color: '#333' }}>
              {lang === 'zh' ? '审核申请' : 'Review Application'}
            </h3>
            <div style={{ marginBottom: '20px' }}>
              <p style={{ margin: '0 0 10px 0', color: '#666' }}>
                <strong>{lang === 'zh' ? '申请类型：' : 'Application Type: '}</strong>
                {reviewingApplication.type === 'researcher' ? (lang === 'zh' ? '研究员认证' : 'Researcher Certification') : (lang === 'zh' ? '管理员认证' : 'Admin Certification')}
              </p>
              <p style={{ margin: '0 0 10px 0', color: '#666' }}>
                <strong>{lang === 'zh' ? '申请人：' : 'Applicant: '}</strong>
                {reviewingApplication.user?.username || reviewingApplication.user?.email || 'Unknown User'}
              </p>
              <p style={{ margin: '0 0 10px 0', color: '#666' }}>
                <strong>{lang === 'zh' ? '申请时间：' : 'Application Time: '}</strong>
                {new Date(reviewingApplication.createdAt).toLocaleString()}
              </p>
              <p style={{ margin: '0 0 10px 0', color: '#666' }}>
                <strong>{lang === 'zh' ? '申请理由：' : 'Application Reason: '}</strong>
                {reviewingApplication.message}
              </p>
              {reviewingApplication.file && (
                <p style={{ margin: '0 0 10px 0', color: '#666' }}>
                  <strong>{lang === 'zh' ? '附件：' : 'Attachment: '}</strong>
                  <a
                    href={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/applications/${reviewingApplication._id}/file`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#1976D2', textDecoration: 'underline' }}
                  >
                    {lang === 'zh' ? '查看附件' : 'View Attachment'}
                  </a>
                </p>
              )}
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: '#333', fontWeight: 'bold' }}>
                {lang === 'zh' ? '审核意见：' : 'Review Comment: '}
              </label>
              <textarea
                value={reviewMessage}
                onChange={(e) => setReviewMessage(e.target.value)}
                style={{
                  width: '100%',
                  height: '100px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  padding: '12px',
                  fontSize: '14px',
                  resize: 'vertical'
                }}
                placeholder={lang === 'zh' ? '请输入审核意见' : 'Please enter review comment'}
              />
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setReviewingApplication(null);
                  setReviewMessage('');
                }}
                style={{
                  backgroundColor: 'transparent',
                  border: '1px solid #ddd',
                  color: '#666',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#B71C1C';
                  e.currentTarget.style.color = '#B71C1C';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#ddd';
                  e.currentTarget.style.color = '#666';
                }}
              >
                {lang === 'zh' ? '取消' : 'Cancel'}
              </button>
              <button
                onClick={() => handleReviewApplication(reviewingApplication._id, 'rejected')}
                style={{
                  backgroundColor: 'transparent',
                  border: '1px solid #F44336',
                  color: '#F44336',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#F44336';
                  e.currentTarget.style.color = '#fff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = '#F44336';
                }}
              >
                {lang === 'zh' ? '拒绝' : 'Reject'}
              </button>
              <button
                onClick={() => handleReviewApplication(reviewingApplication._id, 'approved')}
                style={{
                  backgroundColor: '#4CAF50',
                  color: '#fff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#388E3C';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#4CAF50';
                }}
              >
                {lang === 'zh' ? '通过' : 'Approve'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 研究员认证申请模态框 */}
      <ResearcherApplication
        isOpen={showResearcherApplication}
        onClose={() => setShowResearcherApplication(false)}
        lang={lang}
      />
    </div>
  );
};

export default UserCenter;