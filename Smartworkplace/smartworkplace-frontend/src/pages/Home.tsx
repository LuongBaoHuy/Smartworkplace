import { useState, useEffect } from 'react';
import {
  Layout,
  Row,
  Col,
  Card,
  Statistic,
  List,
  Button,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Tag,
  Space,
  notification,
  Badge,
  Drawer,
  Typography,
  Progress,
} from 'antd';
import {
  PlusOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  BulbOutlined,
  SoundOutlined,
  UserOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { Task, Alert, WorkspaceStats } from '@/types';
import { taskApi, statsApi, alertApi } from '@/services/api';
import signalRService from '@/services/signalrService';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

dayjs.locale('vi');

const Home = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<WorkspaceStats | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAlertDrawerOpen, setIsAlertDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  // Load dữ liệu ban đầu
  useEffect(() => {
    fetchTasks();
    fetchStats();
    fetchAlerts();
  }, []);

  // Lắng nghe cảnh báo từ SignalR
  useEffect(() => {
    signalRService.onSensorAlert((alert: Alert) => {
      setAlerts((prev) => [alert, ...prev]);
      
      notification.warning({
        message: 'Cảnh báo môi trường!',
        description: alert.message,
        placement: 'topRight',
        duration: 5,
        icon: <WarningOutlined style={{ color: '#ff4d4f' }} />,
      });

      // Tự động tạo task nghỉ ngơi nếu cảnh báo nghiêm trọng
      if (alert.type === 'danger') {
        createRestTask(alert);
      }
    });
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await taskApi.getAll();
      setTasks(response.data);
    } catch (error) {
      notification.error({
        message: 'Lỗi tải dữ liệu',
        description: 'Không thể tải danh sách công việc',
      });
    }
  };

  const fetchStats = async () => {
    try {
      const response = await statsApi.getWorkspaceStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchAlerts = async () => {
    try {
      const response = await alertApi.getRecent(10);
      setAlerts(response.data);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  const createRestTask = async (alert: Alert) => {
    try {
      await taskApi.create({
        title: `⚠️ Nghỉ ngơi - ${alert.sensorType}`,
        description: `Hệ thống phát hiện: ${alert.message}. Hãy nghỉ ngơi 10-15 phút!`,
        status: 'pending',
        priority: 'high',
        dueDate: dayjs().add(15, 'minute').toISOString(),
      });
      fetchTasks();
    } catch (error) {
      console.error('Error creating rest task:', error);
    }
  };

  const handleCreateTask = async (values: any) => {
    setLoading(true);
    try {
      await taskApi.create({
        ...values,
        dueDate: values.dueDate?.toISOString(),
      });
      notification.success({
        message: 'Thành công',
        description: 'Đã thêm công việc mới',
      });
      form.resetFields();
      setIsModalOpen(false);
      fetchTasks();
      fetchStats();
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: 'Không thể thêm công việc',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, status: Task['status']) => {
    try {
      await taskApi.update(taskId, { status });
      fetchTasks();
      fetchStats();
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: 'Không thể cập nhật trạng thái',
      });
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await taskApi.delete(taskId);
      notification.success({
        message: 'Đã xóa',
        description: 'Công việc đã được xóa',
      });
      fetchTasks();
      fetchStats();
    } catch (error) {
      notification.error({
        message: 'Lỗi',
        description: 'Không thể xóa công việc',
      });
    }
  };

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'in-progress':
        return <SyncOutlined spin style={{ color: '#1890ff' }} />;
      default:
        return <ClockCircleOutlined style={{ color: '#faad14' }} />;
    }
  };

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return 'red';
      case 'medium':
        return 'orange';
      default:
        return 'blue';
    }
  };

  const getAlertTypeColor = (type: Alert['type']) => {
    switch (type) {
      case 'danger':
        return 'red';
      case 'warning':
        return 'orange';
      default:
        return 'blue';
    }
  };

  const completionRate = stats
    ? Math.round((stats.completedTasks / stats.totalTasks) * 100) || 0
    : 0;

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={3} style={{ margin: 0 }}>
              🏢 Smart Workplace
            </Title>
          </Col>
          <Col>
            <Space size="large">
              <Badge count={alerts.filter(a => a.type === 'danger').length} offset={[10, 0]}>
                <Button
                  icon={<WarningOutlined />}
                  onClick={() => setIsAlertDrawerOpen(true)}
                >
                  Cảnh báo
                </Button>
              </Badge>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setIsModalOpen(true)}
              >
                Thêm công việc
              </Button>
            </Space>
          </Col>
        </Row>
      </Header>

      <Content style={{ padding: '24px' }}>
        <div className="container">
          {/* Stats Cards */}
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Tổng công việc"
                  value={stats?.totalTasks || 0}
                  prefix={<ClockCircleOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Hoàn thành"
                  value={stats?.completedTasks || 0}
                  prefix={<CheckCircleOutlined />}
                  valueStyle={{ color: '#52c41a' }}
                />
                <Progress percent={completionRate} size="small" />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Ánh sáng (Lux)"
                  value={stats?.avgLightLevel || 0}
                  prefix={<BulbOutlined />}
                  precision={1}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic
                  title="Độ ồn (dB)"
                  value={stats?.avgSoundLevel || 0}
                  prefix={<SoundOutlined />}
                  precision={1}
                />
              </Card>
            </Col>
          </Row>

          {/* Task List */}
          <Row gutter={[16, 16]}>
            <Col xs={24} lg={16}>
              <Card
                title={
                  <Space>
                    <Text strong>Danh sách công việc</Text>
                    <Tag color="blue">{tasks.length} việc</Tag>
                  </Space>
                }
              >
                <List
                  dataSource={tasks}
                  renderItem={(task) => (
                    <List.Item
                      actions={[
                        <Select
                          value={task.status}
                          onChange={(value) => handleUpdateTaskStatus(task.id, value)}
                          style={{ width: 130 }}
                        >
                          <Select.Option value="pending">Chờ xử lý</Select.Option>
                          <Select.Option value="in-progress">Đang làm</Select.Option>
                          <Select.Option value="completed">Hoàn thành</Select.Option>
                        </Select>,
                        <Button
                          danger
                          type="text"
                          onClick={() => handleDeleteTask(task.id)}
                        >
                          Xóa
                        </Button>,
                      ]}
                    >
                      <List.Item.Meta
                        avatar={getStatusIcon(task.status)}
                        title={
                          <Space>
                            <Text strong>{task.title}</Text>
                            <Tag color={getPriorityColor(task.priority)}>
                              {task.priority === 'high' ? 'Cao' : task.priority === 'medium' ? 'Trung bình' : 'Thấp'}
                            </Tag>
                          </Space>
                        }
                        description={
                          <Space direction="vertical" size="small">
                            <Text>{task.description}</Text>
                            {task.dueDate && (
                              <Text type="secondary">
                                📅 {dayjs(task.dueDate).format('DD/MM/YYYY HH:mm')}
                              </Text>
                            )}
                          </Space>
                        }
                      />
                    </List.Item>
                  )}
                />
              </Card>
            </Col>

            {/* Recent Alerts */}
            <Col xs={24} lg={8}>
              <Card
                title="Cảnh báo gần đây"
                extra={
                  <Badge count={alerts.length} showZero />
                }
              >
                <List
                  size="small"
                  dataSource={alerts.slice(0, 5)}
                  renderItem={(alert) => (
                    <List.Item>
                      <Space direction="vertical" size="small" style={{ width: '100%' }}>
                        <Space>
                          <Tag color={getAlertTypeColor(alert.type)}>
                            {alert.type === 'danger' ? 'Nguy hiểm' : alert.type === 'warning' ? 'Cảnh báo' : 'Thông tin'}
                          </Tag>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {dayjs(alert.timestamp).format('HH:mm DD/MM')}
                          </Text>
                        </Space>
                        <Text>{alert.message}</Text>
                      </Space>
                    </List.Item>
                  )}
                />
              </Card>
            </Col>
          </Row>
        </div>
      </Content>

      {/* Modal thêm task */}
      <Modal
        title="Thêm công việc mới"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={loading}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateTask}>
          <Form.Item
            name="title"
            label="Tiêu đề"
            rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}
          >
            <Input placeholder="Nhập tiêu đề công việc" />
          </Form.Item>

          <Form.Item name="description" label="Mô tả">
            <Input.TextArea rows={3} placeholder="Mô tả chi tiết..." />
          </Form.Item>

          <Form.Item
            name="priority"
            label="Độ ưu tiên"
            rules={[{ required: true }]}
            initialValue="medium"
          >
            <Select>
              <Select.Option value="low">Thấp</Select.Option>
              <Select.Option value="medium">Trung bình</Select.Option>
              <Select.Option value="high">Cao</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="dueDate" label="Hạn hoàn thành">
            <DatePicker
              showTime
              format="DD/MM/YYYY HH:mm"
              style={{ width: '100%' }}
              placeholder="Chọn thời gian"
            />
          </Form.Item>

          <Form.Item name="status" label="Trạng thái" initialValue="pending">
            <Select>
              <Select.Option value="pending">Chờ xử lý</Select.Option>
              <Select.Option value="in-progress">Đang làm</Select.Option>
              <Select.Option value="completed">Hoàn thành</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* Drawer cảnh báo */}
      <Drawer
        title="Tất cả cảnh báo"
        placement="right"
        width={400}
        onClose={() => setIsAlertDrawerOpen(false)}
        open={isAlertDrawerOpen}
      >
        <List
          dataSource={alerts}
          renderItem={(alert) => (
            <List.Item>
              <Space direction="vertical" size="small" style={{ width: '100%' }}>
                <Space>
                  <Tag color={getAlertTypeColor(alert.type)}>
                    {alert.type === 'danger' ? 'Nguy hiểm' : alert.type === 'warning' ? 'Cảnh báo' : 'Thông tin'}
                  </Tag>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {dayjs(alert.timestamp).format('HH:mm DD/MM/YYYY')}
                  </Text>
                </Space>
                <Text>{alert.message}</Text>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Giá trị: {alert.value} {alert.sensorType === 'light' ? 'Lux' : 'dB'} (Ngưỡng: {alert.threshold})
                </Text>
              </Space>
            </List.Item>
          )}
        />
      </Drawer>
    </Layout>
  );
};

export default Home;