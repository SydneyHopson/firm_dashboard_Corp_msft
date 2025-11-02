// src/components/layout/home/MyTasksCard.tsx
import React, { useMemo, useState } from "react";
import {
  Card,
  Tag,
  Space,
  Typography,
  Select,
  Button,
  Tooltip,
  Empty,
  Modal,
  Form,
  Input,
  DatePicker,
  Switch,
  message,
  Badge,
} from "antd";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  CarryOutOutlined,
  CalendarOutlined,
  PlusOutlined,
  CheckOutlined,
  StopOutlined,
  QuestionCircleOutlined,
  RightOutlined,
} from "@ant-design/icons";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";
import type { Dayjs } from "dayjs";

// ✅ Relative import; your mock file exports arrays as `as const` (readonly)
import { mockTasks as externalMockTasks } from "../../../mock/dashboarddata";

const { Text } = Typography;

/* -------------------- Types -------------------- */
export type TaskStatus =
  | "pending"
  | "open"
  | "in_progress"
  | "completed"
  | "blocked";
export type TaskPriority = "low" | "medium" | "high" | "critical";
export type Site = "FTY01" | "ATL06" | "ATL11" | "CO06" | "CO07";

export interface Task {
  id: string;
  title: string;
  site: Site;
  status: TaskStatus;
  priority: TaskPriority;
  dueAt?: string;
  assignee?: string;
  requiresApproval?: boolean;
}

/* -------------------- Visual helpers -------------------- */
const STATUS_COLORS: Record<TaskStatus, { border: string; bg: string; dot: string }> = {
  pending:    { border: "#722ed1", bg: "rgba(114,46,209,0.06)", dot: "#722ed1" },
  open:       { border: "#8c8c8c", bg: "rgba(0,0,0,0.02)",       dot: "#8c8c8c" },
  in_progress:{ border: "#1677ff", bg: "rgba(22,119,255,0.06)",  dot: "#1677ff" },
  completed:  { border: "#52c41a", bg: "rgba(82,196,26,0.06)",   dot: "#52c41a" },
  blocked:    { border: "#fa541c", bg: "rgba(250,84,28,0.06)",   dot: "#fa541c" },
};

const formatDue = (dueAt?: string) =>
  dueAt
    ? new Date(dueAt).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "No due date";

const dueBadge = (dueAt?: string) => {
  if (!dueAt) return null;
  const now = Date.now();
  const diffH = Math.round((new Date(dueAt).getTime() - now) / (60 * 60 * 1000));
  if (diffH < 0) return <Tag color="red">Overdue</Tag>;
  if (diffH <= 6) return <Tag color="orange">Due Soon</Tag>;
  return <Tag color="blue">Scheduled</Tag>;
};

const priorityTag = (p: TaskPriority) => {
  const map: Record<TaskPriority, { color: string; label: string }> = {
    low: { color: "default",  label: "Low" },
    medium: { color: "blue",  label: "Medium" },
    high: { color: "red",     label: "High" },
    critical: { color: "magenta", label: "Critical" },
  };
  const { color, label } = map[p];
  return <Tag color={color}>{label}</Tag>;
};

const statusIcon = (s: TaskStatus) => {
  switch (s) {
    case "completed":
      return <CheckCircleOutlined style={{ color: STATUS_COLORS.completed.dot }} />;
    case "in_progress":
      return <RightOutlined className="mtc-pulse" style={{ color: STATUS_COLORS.in_progress.dot }} />;
    case "blocked":
      return <ExclamationCircleOutlined className="mtc-pulse" style={{ color: STATUS_COLORS.blocked.dot }} />;
    case "pending":
      return <QuestionCircleOutlined className="mtc-blink" style={{ color: STATUS_COLORS.pending.dot }} />;
    default:
      return <ClockCircleOutlined style={{ color: STATUS_COLORS.open.dot }} />;
  }
};

/* -------------------- Kanban Columns -------------------- */
// Blocked at the far right
type ColumnKey = "pending" | "open" | "in_progress" | "completed" | "blocked";

const columnMeta: Record<ColumnKey, { title: string; color: string }> = {
  pending:     { title: "Awaiting Approval", color: STATUS_COLORS.pending.dot },
  open:        { title: "Open",              color: STATUS_COLORS.open.dot },
  in_progress: { title: "In Progress",       color: STATUS_COLORS.in_progress.dot },
  completed:   { title: "Completed",         color: STATUS_COLORS.completed.dot },
  blocked:     { title: "Blocked",           color: STATUS_COLORS.blocked.dot },
};

const COLUMN_ORDER: ColumnKey[] = ["pending", "open", "in_progress", "completed", "blocked"];

function groupByStatus(tasks: ReadonlyArray<Task>) {
  const map: Record<ColumnKey, Task[]> = {
    pending: [], open: [], in_progress: [], completed: [], blocked: [],
  };
  for (const t of tasks) map[t.status].push(t);
  return map;
}

/* -------------------- Component -------------------- */
export default function MyTasksCard(props: { tasks?: ReadonlyArray<Task>; initialSite?: Site | "All" }) {
  // Accept readonly input, then make a mutable copy for state:
  const incomingTasks: ReadonlyArray<Task> = props.tasks ?? externalMockTasks;
  const initialSite: Site | "All" = props.initialSite ?? "All";

  const [site, setSite] = useState<Site | "All">(initialSite);
  const [items, setItems] = useState<Task[]>(
    () => incomingTasks.map(t => ({ ...t })) // <- clone to mutable objects
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm<{
    title: string;
    site: Site;
    priority: TaskPriority;
    dueAt?: Dayjs;
    requiresApproval: boolean;
  }>();

  const visibleTasks = useMemo(
    () => items.filter(t => (site === "All" ? true : t.site === site)),
    [items, site]
  );
  const columns = useMemo(() => groupByStatus(visibleTasks), [visibleTasks]);

  const onDragEnd = (result: DropResult) => {
    const { source, destination } = result;
    if (!destination) return;
    const src = source.droppableId as ColumnKey;
    const dest = destination.droppableId as ColumnKey;
    if (src === "pending") return; // lock pending until approved

    const draggedId = columns[src][source.index]?.id;
    if (!draggedId) return;

    setItems(prev => prev.map(t => (t.id === draggedId ? { ...t, status: dest } : t)));
  };

  const approveTask = (id: string) =>
    setItems(prev => prev.map(t => (t.id === id ? { ...t, status: "open", requiresApproval: false } : t)));

  const rejectTask = (id: string) => {
    setItems(prev => prev.filter(t => t.id !== id));
    message.info("Task removed.");
  };

  const openModal = () => {
    form.setFieldsValue({
      title: "",
      site: site === "All" ? "FTY01" : (site as Site),
      priority: "medium",
      requiresApproval: true,
    });
    setIsModalOpen(true);
  };

  const handleCreate = async () => {
    try {
      const values = await form.validateFields();
      const id = `T-${Math.floor(1000 + Math.random() * 9000)}`;
      const newTask: Task = {
        id,
        title: values.title.trim(),
        site: values.site,
        priority: values.priority,
        dueAt: values.dueAt?.toDate().toISOString(),
        status: values.requiresApproval ? "pending" : "open",
        requiresApproval: values.requiresApproval,
      };
      setItems(prev => [newTask, ...prev]);
      setIsModalOpen(false);
      message.success(values.requiresApproval ? "Task added to Awaiting Approval" : "Task added to Open");
    } catch {
      /* validation canceled or failed — intentionally ignore for clean UX */
    }
  };

  return (
    <Card
      style={{ width: "100%" }}
      bodyStyle={{ padding: 16 }}
      title={
        <Space align="center">
          <CarryOutOutlined />
          <Text style={{ marginLeft: 8 }}>My Tasks</Text>
        </Space>
      }
      extra={
        <Space>
          <Select
            size="small"
            value={site}
            onChange={v => setSite(v)}
            options={["All", "FTY01", "ATL06", "ATL11", "CO06", "CO07"].map(s => ({ value: s, label: s }))}
            style={{ width: 120 }}
          />
          <Tooltip title="Add Task">
            <Button size="small" icon={<PlusOutlined />} onClick={openModal} />
          </Tooltip>
        </Space>
      }
    >
      {/* Scoped animations */}
      <style>{`
        @keyframes mtcPulse { 0% { transform: scale(1); } 50% { transform: scale(1.18);} 100% { transform: scale(1);} }
        @keyframes mtcBlink { 0%, 85% { opacity: 1; } 92%, 100% { opacity: 0.25; } }
        @keyframes mtcSlide { from { background-position: 0 0; } to { background-position: 40px 0; } }
        .mtc-pulse { animation: mtcPulse 1.6s ease-in-out infinite; transform-origin: center; }
        .mtc-blink { animation: mtcBlink 2.4s ease-in-out infinite; }
        .mtc-strip { height: 4px; border-radius: 4px;
          background-image: repeating-linear-gradient(90deg, rgba(22,119,255,0.35) 0, rgba(22,119,255,0.35) 12px, rgba(22,119,255,0.08) 12px, rgba(22,119,255,0.08) 24px);
          background-size: 40px 4px; animation: mtcSlide 1.1s linear infinite;
        }
      `}</style>

      {visibleTasks.length === 0 ? (
        <Empty description="No tasks" />
      ) : (
        <div style={{ width: "100%", overflowX: "auto", paddingBottom: 12 }}>
          <div
            style={{
              display: "flex",
              gap: 12,
              minWidth: COLUMN_ORDER.length * 260 + 12 * (COLUMN_ORDER.length - 1),
            }}
          >
            <DragDropContext onDragEnd={onDragEnd}>
              {COLUMN_ORDER.map((colKey) => {
                const col = columnMeta[colKey];
                const list = columns[colKey];

                return (
                  <Card
                    key={colKey}
                    size="small"
                    style={{ flex: "0 0 260px", minHeight: 340, border: "1px solid rgba(0,0,0,0.05)" }}
                    title={
                      <Space>
                        <span style={{ width: 8, height: 8, borderRadius: 8, background: col.color }} />
                        <Text strong>{col.title}</Text>
                        <Tag>{list.length}</Tag>
                      </Space>
                    }
                    bodyStyle={{ padding: 8 }}
                  >
                    <Droppable droppableId={colKey}>
                      {(provided) => (
                        <div ref={provided.innerRef} {...provided.droppableProps} style={{ display: "grid", gap: 8, minHeight: 260 }}>
                          {list.map((t, i) => {
                            const colors = STATUS_COLORS[t.status];
                            const isPending = t.status === "pending";
                            const isInProgress = t.status === "in_progress";
                            const isBlocked = t.status === "blocked";

                            const cardInner = (
                              <div
                                style={{
                                  position: "relative",
                                  border: "1px solid rgba(5,5,5,0.06)",
                                  borderLeft: `4px solid ${colors.border}`,
                                  borderRadius: 8,
                                  padding: 12,
                                  background: colors.bg,
                                  boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                                }}
                              >
                                {isInProgress && <div className="mtc-strip" />}

                                <Space direction="vertical" size={6} style={{ width: "100%", marginTop: isInProgress ? 6 : 0 }}>
                                  <Space align="start" wrap>
                                    {statusIcon(t.status)}
                                    <Text strong>{t.title}</Text>
                                  </Space>

                                  <Space wrap size={8}>
                                    {priorityTag(t.priority)}
                                    <Tag>{t.site}</Tag>
                                    {dueBadge(t.dueAt)}
                                    {isInProgress && <Tag color="blue">In Transit</Tag>}
                                    {isPending && <Tag color="purple">Needs Approval</Tag>}
                                  </Space>

                                  <Space size={12} wrap>
                                    <CalendarOutlined />
                                    <Text type="secondary">{formatDue(t.dueAt)}</Text>
                                    {t.assignee && <Text type="secondary">• {t.assignee}</Text>}
                                    <Text type="secondary">• {t.id}</Text>
                                  </Space>

                                  {isPending && (
                                    <Space>
                                      <Button size="small" type="primary" icon={<CheckOutlined />} onClick={() => approveTask(t.id)}>
                                        Approve
                                      </Button>
                                      <Button size="small" danger icon={<StopOutlined />} onClick={() => rejectTask(t.id)}>
                                        Reject
                                      </Button>
                                    </Space>
                                  )}
                                </Space>
                              </div>
                            );

                            const maybeWrapped = isPending ? (
                              <Badge.Ribbon text="Awaiting Approval" color="purple">
                                {cardInner}
                              </Badge.Ribbon>
                            ) : isBlocked ? (
                              <Badge.Ribbon text="Blocked" color="red">
                                {cardInner}
                              </Badge.Ribbon>
                            ) : (
                              cardInner
                            );

                            return (
                              <Draggable key={t.id} draggableId={t.id} index={i} isDragDisabled={isPending}>
                                {(prov) => (
                                  <div ref={prov.innerRef} {...prov.draggableProps} {...prov.dragHandleProps}>
                                    {maybeWrapped}
                                  </div>
                                )}
                              </Draggable>
                            );
                          })}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </Card>
                );
              })}
            </DragDropContext>
          </div>
        </div>
      )}

      {/* New Task Modal */}
      <Modal
        title="New Task"
        open={isModalOpen}
        onOk={handleCreate}
        onCancel={() => setIsModalOpen(false)}
        okText="Create"
      >
        <Form form={form} layout="vertical">
          <Form.Item label="Title" name="title" rules={[{ required: true, message: "Enter a title" }]}>
            <Input placeholder="e.g., Count LC-LC OM4 inventory" />
          </Form.Item>
          <Form.Item label="Site" name="site" rules={[{ required: true }]}>
            <Select options={["FTY01", "ATL06", "ATL11", "CO06", "CO07"].map(s => ({ value: s, label: s }))} />
          </Form.Item>
          <Form.Item label="Priority" name="priority" initialValue="medium">
            <Select
              options={[
                { value: "low", label: "Low" },
                { value: "medium", label: "Medium" },
                { value: "high", label: "High" },
                { value: "critical", label: "Critical" },
              ]}
            />
          </Form.Item>
          <Form.Item label="Due Date/Time" name="dueAt">
            <DatePicker showTime style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item
            label="Require approval before work"
            name="requiresApproval"
            valuePropName="checked"
            initialValue={true}
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
