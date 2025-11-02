// src/pages/tasks/index.tsx
import React, { useMemo, useState } from "react";
import {
  Badge,
  Button,
  Calendar,
  Card,
  Col,
  DatePicker,
  Divider,
  Empty,
  Form,
  Grid,
  Input,
  List,
  Modal,
  Popover,
  Row,
  Segmented,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Tooltip,
  Typography,
  Avatar,
  Progress,
  theme,
} from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import {
  CalendarOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  FlagOutlined,
  LoadingOutlined,
  PlusOutlined,
  ScheduleOutlined,
  MenuOutlined,
  TableOutlined,
  CalendarOutlined as CalendarIcon,
  QuestionCircleOutlined,
  RightOutlined,
  CheckOutlined,
  StopOutlined,
} from "@ant-design/icons";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";

// ✅ Use your dashboard data (readonly array)
import { mockTasks as externalMockTasks } from "../../mock/dashboarddata";

const { Text, Title } = Typography;
const { RangePicker } = DatePicker;
const { useBreakpoint } = Grid;

/* ======================= Types ======================= */
type SiteCode = "ATL06" | "ATL11" | "ATL21" | "CCO06" | "FTY01";
type TaskStatus =
  | "pending"
  | "open"
  | "in_progress"
  | "done"
  | "blocked"
  | "backlog";
type TaskPriority = "critical" | "high" | "normal" | "low";

interface Person {
  id: string;
  name: string;
  avatar?: string;
}

interface TaskItem {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  site: SiteCode;
  assignee?: Person;
  dueDate?: string; // ISO
  requiresApproval?: boolean;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

/* ===== External dashboarddata shapes (readonly) ===== */
type ExternalStatus =
  | "open"
  | "in_progress"
  | "blocked"
  | "pending"
  | "completed"
  | "backlog";
type ExternalPriority = "low" | "medium" | "high" | "critical";
type ExternalSite = "FTY01" | "ATL06" | "ATL11" | "CO06" | "CO07";

interface ExternalTask {
  id?: string;
  title?: string;
  description?: string;
  status: ExternalStatus;
  priority: ExternalPriority;
  assignee?: string; // string in your mock file
  site: ExternalSite;
  dueAt?: string; // "YYYY-MM-DD"
  requiresApproval?: boolean;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
}

/* ================= Visual helpers ================= */
const STATUS_ORDER: TaskStatus[] = [
  "pending",
  "open",
  "in_progress",
  "done",
  "blocked",
  "backlog",
];

const STATUS_LABEL: Record<TaskStatus, string> = {
  pending: "Awaiting Approval",
  open: "Open",
  in_progress: "In Progress",
  done: "Completed",
  blocked: "Blocked",
  backlog: "Backlog",
};

const STATUS_COLOR: Record<TaskStatus, string> = {
  pending: "purple",
  open: "blue",
  in_progress: "processing",
  done: "success",
  blocked: "error",
  backlog: "default",
};

// Column header accent colors (dot)
const COLUMN_ACCENT: Record<TaskStatus, string> = {
  pending: "#722ED1",
  open: "#1677FF",
  in_progress: "#1677FF",
  done: "#52C41A",
  blocked: "#FA541C",
  backlog: "#8C8C8C",
};

const PRIORITY_COLOR: Record<TaskPriority, string> = {
  critical: "magenta",
  high: "volcano",
  normal: "geekblue",
  low: "green",
};

const STRIPE_COLOR = "rgba(22,119,255,0.35)";

const isOverdue = (t: TaskItem) =>
  !!t.dueDate && dayjs(t.dueDate).isBefore(dayjs(), "day") && t.status !== "done";
const isDueToday = (t: TaskItem) =>
  !!t.dueDate && dayjs(t.dueDate).isSame(dayjs(), "day");
const inLast30Days = (d?: string) =>
  !!d && dayjs(d).isAfter(dayjs().subtract(30, "day"), "day");

const priorityIcon = (p: TaskPriority) =>
  p === "critical" ? (
    <ExclamationCircleOutlined />
  ) : p === "high" ? (
    <FlagOutlined />
  ) : p === "normal" ? (
    <ScheduleOutlined />
  ) : (
    <CheckCircleOutlined />
  );

const statusMotionIcon = (status: TaskStatus) => {
  switch (status) {
    case "in_progress":
      return <RightOutlined className="mtc-pulse" style={{ color: "#1677ff" }} />;
    case "blocked":
      return (
        <ExclamationCircleOutlined className="mtc-pulse" style={{ color: "#fa541c" }} />
      );
    case "pending":
      return (
        <QuestionCircleOutlined className="mtc-blink" style={{ color: "#722ED1" }} />
      );
    case "open":
      return <RightOutlined style={{ color: "#1677ff" }} />;
    case "backlog":
      return <QuestionCircleOutlined style={{ color: "#8c8c8c" }} />;
    case "done":
    default:
      return <CheckCircleOutlined style={{ color: "#52c41a" }} />;
  }
};

/* ========== Normalize external -> internal ========== */
function mapExternalToTasks(
  items: ReadonlyArray<ExternalTask>
): TaskItem[] {
  const nameToPerson = (name?: string): Person | undefined =>
    name ? { id: name.toLowerCase().replace(/\s+/g, "-"), name } : undefined;

  const statusMap: Record<ExternalStatus, TaskStatus> = {
    pending: "pending",
    open: "open",
    in_progress: "in_progress",
    completed: "done",
    blocked: "blocked",
    backlog: "backlog",
  };

  return (items ?? []).map((t) => ({
    id: t.id ?? `t-${Math.random().toString(36).slice(2, 8)}`,
    title: t.title ?? "Untitled",
    description: t.description ?? undefined,
    status: statusMap[t.status],
    priority:
      (t.priority === "critical" && "critical") ||
      (t.priority === "high" && "high") ||
      (t.priority === "medium" && "normal") ||
      (t.priority === "low" && "low") ||
      "normal",
    site: (t.site as SiteCode) ?? "FTY01",
    assignee: nameToPerson(t.assignee),
    dueDate: t.dueAt ? new Date(t.dueAt).toISOString() : undefined,
    requiresApproval: t.status === "pending" || !!t.requiresApproval,
    tags: t.tags ?? [],
    createdAt: t.createdAt ?? new Date().toISOString(),
    updatedAt: t.updatedAt ?? new Date().toISOString(),
  }));
}

/* ======================= Page ======================= */
type ViewMode = "kanban" | "list" | "calendar";

export default function TasksIndexPage() {
  const screens = useBreakpoint();
  const {
    token: { colorBorderSecondary },
  } = theme.useToken();

  // Seed from readonly dashboard data
  const [tasks, setTasks] = useState<TaskItem[]>(
    () => mapExternalToTasks(externalMockTasks)
  );

  // UI filters
  const [view, setView] = useState<ViewMode>("kanban");
  const [q, setQ] = useState<string>("");
  const [site, setSite] = useState<SiteCode | "all">("all");
  const [status, setStatus] = useState<TaskStatus | "all">("all");
  const [priority, setPriority] = useState<TaskPriority | "all">("all");
  const [assignee, setAssignee] = useState<string | "all">("all");
  const [range, setRange] = useState<[Dayjs, Dayjs] | null>(null);

  // Drawer (optional create/edit)
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<TaskItem | null>(null);
  const [form] = Form.useForm<TaskItem>();

  // Filtered
  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (q) {
        const s = q.toLowerCase();
        const hay = `${t.title} ${t.description ?? ""} ${(t.tags ?? []).join(
          " "
        )} ${t.site} ${t.priority} ${t.status}`.toLowerCase();
        if (!hay.includes(s)) return false;
      }
      if (site !== "all" && t.site !== site) return false;
      if (status !== "all" && t.status !== status) return false;
      if (priority !== "all" && t.priority !== priority) return false;
      if (assignee !== "all" && t.assignee?.name !== assignee) return false;
      if (range) {
        const d = t.dueDate ? dayjs(t.dueDate) : null;
        if (!d || d.isBefore(range[0], "day") || d.isAfter(range[1], "day"))
          return false;
      }
      return true;
    });
  }, [tasks, q, site, status, priority, assignee, range]);

  // KPIs
  const kpi = useMemo(() => {
    const dueToday = filtered.filter(isDueToday).length;
    const overdue = filtered.filter(isOverdue).length;
    const inProgress = filtered.filter((t) => t.status === "in_progress").length;
    const completed30 = filtered.filter(
      (t) => t.status === "done" && inLast30Days(t.updatedAt)
    ).length;
    return { dueToday, overdue, inProgress, completed30, total: filtered.length };
  }, [filtered]);

  // Approve / Reject
  const approveTask = (taskId: string) =>
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              requiresApproval: false,
              status: "open",
              updatedAt: new Date().toISOString(),
            }
          : t
      )
    );

  const rejectTask = (taskId: string) =>
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

  // Drag & drop (lock "pending")
  const onDragEnd = (result: DropResult) => {
    const { source, destination } = result;
    if (!destination) return;

    const src = source.droppableId as TaskStatus;
    const dest = destination.droppableId as TaskStatus;
    if (src === "pending") return; // lock Awaiting Approval
    if (src === dest && source.index === destination.index) return;

    const colItems = filtered.filter((t) => t.status === src);
    const dragged = colItems[source.index];
    if (!dragged) return;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === dragged.id
          ? { ...t, status: dest, updatedAt: new Date().toISOString() }
          : t
      )
    );
  };

  /* ================= Header controls ================= */
  const filters = (
    <div style={{ width: screens.xs ? 260 : 420 }}>
      <Space direction="vertical" style={{ width: "100%" }} size="middle">
        <Space wrap style={{ width: "100%" }}>
          <Select<SiteCode | "all">
            style={{ minWidth: 140 }}
            value={site}
            onChange={setSite}
            options={[
              { label: "All Sites", value: "all" },
              { label: "ATL06", value: "ATL06" },
              { label: "ATL11", value: "ATL11" },
              { label: "ATL21", value: "ATL21" },
              { label: "CCO06", value: "CCO06" },
              { label: "FTY01", value: "FTY01" },
            ]}
          />
          <Select<TaskStatus | "all">
            style={{ minWidth: 160 }}
            value={status}
            onChange={setStatus}
            options={[
              { label: "All Status", value: "all" },
              ...STATUS_ORDER.map((s) => ({ label: STATUS_LABEL[s], value: s })),
            ]}
          />
          <Select<TaskPriority | "all">
            style={{ minWidth: 150 }}
            value={priority}
            onChange={setPriority}
            options={[
              { label: "All Priority", value: "all" },
              { label: "Critical", value: "critical" },
              { label: "High", value: "high" },
              { label: "Normal", value: "normal" },
              { label: "Low", value: "low" },
            ]}
          />
          <Select<string | "all">
            style={{ minWidth: 180 }}
            value={assignee}
            onChange={setAssignee}
            options={[
              { label: "All Assignees", value: "all" },
              { label: "Sydney Hopson", value: "Sydney Hopson" },
              { label: "Rosa Martinez", value: "Rosa Martinez" },
              { label: "Eric Merritt", value: "Eric Merritt" },
              { label: "Malcolm Byrd", value: "Malcolm Byrd" },
            ]}
          />
        </Space>
        <RangePicker onChange={(vals) => setRange(vals as [Dayjs, Dayjs] | null)} />
      </Space>
    </div>
  );

  /* ================= KPI strip ================= */
  const KPI = (
    <Row gutter={[16, 16]}>
      <Col xs={12} md={6}>
        <Card size="small">
          <Space align="baseline">
            <Statistic title="Due Today" value={kpi.dueToday} />
            <Badge color="blue" />
          </Space>
          <Progress
            percent={Math.round((kpi.dueToday / Math.max(kpi.total, 1)) * 100)}
            showInfo={false}
            style={{ marginTop: 8 }}
          />
        </Card>
      </Col>
      <Col xs={12} md={6}>
        <Card size="small">
          <Space align="baseline">
            <Statistic
              title="Overdue"
              value={kpi.overdue}
              valueStyle={{ color: "#fa541c" }}
            />
            <Badge color="volcano" />
          </Space>
          <Progress
            percent={Math.round((kpi.overdue / Math.max(kpi.total, 1)) * 100)}
            showInfo={false}
            strokeColor="#fa8c16"
            style={{ marginTop: 8 }}
          />
        </Card>
      </Col>
      <Col xs={12} md={6}>
        <Card size="small">
          <Space align="baseline">
            <Statistic
              title="In Progress"
              value={kpi.inProgress}
              valueStyle={{ color: "#1677ff" }}
            />
            <Badge color="geekblue" />
          </Space>
          <Progress
            percent={Math.round((kpi.inProgress / Math.max(kpi.total, 1)) * 100)}
            showInfo={false}
            strokeColor="#1677ff"
            style={{ marginTop: 8 }}
          />
        </Card>
      </Col>
      <Col xs={12} md={6}>
        <Card size="small">
          <Space align="baseline">
            <Statistic
              title="Completed (30d)"
              value={kpi.completed30}
              valueStyle={{ color: "#52c41a" }}
            />
            <Badge color="green" />
          </Space>
          <Progress
            percent={Math.round(
              (kpi.completed30 / Math.max(kpi.total, 1)) * 100
            )}
            showInfo={false}
            strokeColor="#52c41a"
            style={{ marginTop: 8 }}
          />
        </Card>
      </Col>
    </Row>
  );

  const CompactStats = (
    <Card size="small" bordered={false} styles={{ body: { padding: 12 } }}>
      <Space size={24} wrap>
        <Space>
          <Text strong>Due Today</Text>
          <Text>{kpi.dueToday}</Text>
        </Space>
        <Space>
          <Text strong>Overdue</Text>
          <Text>{kpi.overdue}</Text>
        </Space>
        <Space>
          <Text strong>In Progress</Text>
          <Text>{kpi.inProgress}</Text>
        </Space>
        <Space>
          <Text strong>Completed (30d)</Text>
          <Text>{kpi.completed30}</Text>
        </Space>
      </Space>
    </Card>
  );

  /* ================= Kanban ================= */
  const renderKanban = () => (
    <Card size="small" style={{ marginTop: 8 }} bordered={false}>
      <style>{`
        @keyframes mtcPulse { 0% { transform: scale(1) } 50% { transform: scale(1.18) } 100% { transform: scale(1) } }
        @keyframes mtcBlink { 0%, 85% { opacity: 1 } 92%, 100% { opacity: .25 } }
        @keyframes mtcSlide { from { background-position: 0 0 } to { background-position: 40px 0 } }
        .mtc-pulse { animation: mtcPulse 1.6s ease-in-out infinite; transform-origin: center; }
        .mtc-blink { animation: mtcBlink 2.4s ease-in-out infinite; }
        .mtc-strip { height: 4px; border-radius: 4px;
          background-image: repeating-linear-gradient(90deg, ${STRIPE_COLOR} 0, ${STRIPE_COLOR} 12px, rgba(22,119,255,0.08) 12px, rgba(22,119,255,0.08) 24px);
          background-size: 40px 4px; animation: mtcSlide 1.1s linear infinite;
        }
      `}</style>

      <div
        style={{
          width: "100%",
          overflowX: "auto",
          overflowY: "hidden",
          paddingBottom: 12,
          minHeight: "calc(100vh - 280px)",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 16,
            minWidth: STATUS_ORDER.length * 380 + 16 * (STATUS_ORDER.length - 1),
            paddingBottom: 8,
          }}
        >
          <DragDropContext onDragEnd={onDragEnd}>
            {STATUS_ORDER.map((st) => {
              const items = filtered.filter((t) => t.status === st);
              const accent = COLUMN_ACCENT[st];

              return (
                <Card
                  key={st}
                  size="small"
                  style={{
                    flex: "0 0 380px",
                    minHeight: "calc(100vh - 320px)",
                    border: "1px solid rgba(0,0,0,0.06)",
                    borderRadius: 14,
                  }}
                  title={
                    <Space>
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 10,
                          display: "inline-block",
                          background: accent,
                        }}
                      />
                      <Text strong>{STATUS_LABEL[st]}</Text>
                      <Tag color={STATUS_COLOR[st]}>{items.length}</Tag>
                    </Space>
                  }
                  bodyStyle={{
                    padding: 10,
                    background:
                      st === "pending"
                        ? "linear-gradient(180deg, rgba(114,46,209,0.06), rgba(114,46,209,0.02))"
                        : st === "open"
                        ? "linear-gradient(180deg, rgba(22,119,255,0.04), rgba(22,119,255,0.02))"
                        : st === "in_progress"
                        ? "linear-gradient(180deg, rgba(22,119,255,0.06), rgba(22,119,255,0.02))"
                        : st === "blocked"
                        ? "linear-gradient(180deg, rgba(250,84,28,0.06), rgba(250,84,28,0.02))"
                        : st === "done"
                        ? "linear-gradient(180deg, rgba(82,196,26,0.06), rgba(82,196,26,0.02))"
                        : "linear-gradient(180deg, rgba(0,0,0,0.02), rgba(0,0,0,0.01))",
                    borderRadius: 12,
                  }}
                >
                  <Droppable droppableId={st}>
                    {(provided) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        style={{ display: "grid", gap: 10, minHeight: 280 }}
                      >
                        {items.length === 0 ? (
                          <Empty
                            image={Empty.PRESENTED_IMAGE_SIMPLE}
                            description="No tasks"
                          />
                        ) : (
                          items.map((t, index) => {
                            const leftColor =
                              t.status === "in_progress"
                                ? "#1677ff"
                                : t.status === "blocked"
                                ? "#fa541c"
                                : t.status === "done"
                                ? "#52c41a"
                                : t.status === "pending"
                                ? "#722ED1"
                                : t.status === "open"
                                ? "#1677ff"
                                : "#8c8c8c";

                            const core = (
                              <div
                                style={{
                                  border: `1px solid ${colorBorderSecondary}`,
                                  borderLeft: `6px solid ${leftColor}`,
                                  borderRadius: 12,
                                  background: "#fff",
                                  boxShadow:
                                    "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.03)",
                                  padding: 14,
                                  position: "relative",
                                }}
                              >
                                {t.status === "in_progress" && (
                                  <div className="mtc-strip" />
                                )}

                                <List.Item
                                  style={{
                                    border: "none",
                                    marginBottom: 0,
                                    background: "transparent",
                                    padding: 0,
                                  }}
                                >
                                  <List.Item.Meta
                                    avatar={
                                      <Avatar style={{ background: "rgba(0,0,0,0.04)" }}>
                                        {statusMotionIcon(t.status)}
                                      </Avatar>
                                    }
                                    title={
                                      <Space wrap>
                                        <Text strong>{t.title}</Text>
                                        <Tag
                                          color={PRIORITY_COLOR[t.priority]}
                                          icon={priorityIcon(t.priority)}
                                        >
                                          {t.priority.toUpperCase()}
                                        </Tag>
                                        <Tag>{t.site}</Tag>
                                        {t.requiresApproval && (
                                          <Tag color="purple">Needs Approval</Tag>
                                        )}
                                        {isOverdue(t) && (
                                          <Tag color="volcano">Overdue</Tag>
                                        )}
                                        {isDueToday(t) && (
                                          <Tag color="blue">Due Today</Tag>
                                        )}
                                      </Space>
                                    }
                                    description={
                                      <Space direction="vertical" size={6}>
                                        {t.description && (
                                          <Text type="secondary">{t.description}</Text>
                                        )}
                                        <Space size={8} wrap>
                                          {t.assignee && (
                                            <Tooltip title={t.assignee.name}>
                                              <Avatar size="small">
                                                {t.assignee.name[0]}
                                              </Avatar>
                                            </Tooltip>
                                          )}
                                          {t.dueDate && (
                                            <Space size={4}>
                                              <CalendarOutlined />
                                              <Text
                                                type="secondary"
                                                style={{ fontSize: 12 }}
                                              >
                                                {dayjs(t.dueDate).format(
                                                  "MMM D, YYYY"
                                                )}
                                              </Text>
                                            </Space>
                                          )}
                                          {(t.tags ?? []).map((tg) => (
                                            <Tag key={tg} bordered={false}>
                                              {tg}
                                            </Tag>
                                          ))}
                                        </Space>

                                        {/* Approve/Reject only in Awaiting Approval */}
                                        {t.status === "pending" && (
                                          <Space>
                                            <Button
                                              size="small"
                                              type="primary"
                                              icon={<CheckOutlined />}
                                              onClick={() => approveTask(t.id)}
                                            >
                                              Approve
                                            </Button>
                                            <Button
                                              size="small"
                                              danger
                                              icon={<StopOutlined />}
                                              onClick={() => rejectTask(t.id)}
                                            >
                                              Reject
                                            </Button>
                                          </Space>
                                        )}
                                      </Space>
                                    }
                                  />
                                </List.Item>
                              </div>
                            );

                            const wrapped =
                              t.status === "blocked" ? (
                                <Badge.Ribbon text="Blocked" color="red">
                                  {core}
                                </Badge.Ribbon>
                              ) : t.status === "pending" ? (
                                <Badge.Ribbon
                                  text="Awaiting Approval"
                                  color="purple"
                                >
                                  {core}
                                </Badge.Ribbon>
                              ) : (
                                core
                              );

                            return (
                              <Draggable
                                key={t.id}
                                draggableId={t.id}
                                index={index}
                                isDragDisabled={t.status === "pending"}
                              >
                                {(prov) => (
                                  <div
                                    ref={prov.innerRef}
                                    {...prov.draggableProps}
                                    {...prov.dragHandleProps}
                                  >
                                    {wrapped}
                                  </div>
                                )}
                              </Draggable>
                            );
                          })
                        )}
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
    </Card>
  );

  /* =============== List / Calendar =============== */
  const columns = [
    {
      title: "Task",
      dataIndex: "title",
      key: "title",
      render: (_: string, t: TaskItem) => (
        <Space direction="vertical" size={0}>
          <Space wrap>
            <Text strong>{t.title}</Text>
            <Tag
              color={PRIORITY_COLOR[t.priority]}
              icon={priorityIcon(t.priority)}
            >
              {t.priority.toUpperCase()}
            </Tag>
            <Tag color={STATUS_COLOR[t.status]}>{STATUS_LABEL[t.status]}</Tag>
            <Tag>{t.site}</Tag>
            {t.requiresApproval && <Tag color="purple">Needs Approval</Tag>}
            {isOverdue(t) && <Tag color="volcano">Overdue</Tag>}
            {isDueToday(t) && <Tag color="blue">Due Today</Tag>}
          </Space>
          {t.description && <Text type="secondary">{t.description}</Text>}
        </Space>
      ),
    },
    {
      title: "Assignee",
      key: "assignee",
      width: 180,
      render: (_: unknown, t: TaskItem) =>
        t.assignee ? (
          <Space>
            <Avatar size="small">{t.assignee.name[0]}</Avatar>
            <Text>{t.assignee.name}</Text>
          </Space>
        ) : (
          <Text type="secondary">—</Text>
        ),
    },
    {
      title: "Due",
      dataIndex: "dueDate",
      key: "due",
      width: 160,
      render: (d?: string) => (d ? dayjs(d).format("MMM D, YYYY") : "—"),
      sorter: (a: TaskItem, b: TaskItem) => {
        const ad = a.dueDate ? dayjs(a.dueDate).valueOf() : 0;
        const bd = b.dueDate ? dayjs(b.dueDate).valueOf() : 0;
        return ad - bd;
      },
    },
  ];

  const renderList = () => (
    <Card size="small" style={{ marginTop: 8 }}>
      <Table<TaskItem>
        rowKey="id"
        dataSource={filtered}
        columns={columns}
        pagination={{ pageSize: 8, showSizeChanger: false }}
      />
    </Card>
  );

  const dateMap = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((t) => {
      if (t.dueDate) {
        const key = dayjs(t.dueDate).format("YYYY-MM-DD");
        map.set(key, (map.get(key) ?? 0) + 1);
      }
    });
    return map;
  }, [filtered]);

  const renderCalendar = () => (
    <Card size="small" style={{ marginTop: 8 }}>
      <Calendar
        fullscreen
        cellRender={(current) => {
          const key = current.format("YYYY-MM-DD");
          const count = dateMap.get(key) ?? 0;
          if (!count) return <div style={{ height: 60 }} />;
          return (
            <div style={{ textAlign: "right" }}>
              <Badge count={count} />
            </div>
          );
        }}
      />
    </Card>
  );

  /* ================= Page shell ================= */
  const drawerTitle = editing ? "Edit Task" : "New Task";
  const openNew = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      status: "backlog",
      priority: "normal",
      site: "FTY01",
      dueDate: dayjs().add(1, "day").toISOString(),
      requiresApproval: true,
    } as unknown as TaskItem);
    setDrawerOpen(true);
  };

  return (
    <Space direction="vertical" style={{ width: "100%" }} size="middle">
      {/* Header */}
      <Card
        bordered={false}
        styles={{ body: { paddingBottom: 0 } }}
        title={<Title level={3} style={{ margin: 0 }}>Tasks</Title>}
        extra={
          <Space wrap>
            <Input.Search
              placeholder="Search tasks…"
              allowClear
              onSearch={setQ}
              onChange={(e) => setQ(e.target.value)}
              style={{ width: screens.xs ? 200 : 280 }}
            />
            <Popover trigger="click" content={filters} placement="bottomRight">
              <Button>Filters</Button>
            </Popover>
            <Segmented<ViewMode>
              value={view}
              onChange={(v: ViewMode) => setView(v)}
              options={[
                { label: <Space><MenuOutlined /> Kanban</Space>, value: "kanban" },
                { label: <Space><TableOutlined /> List</Space>, value: "list" },
                { label: <Space><CalendarIcon /> Calendar</Space>, value: "calendar" },
              ]}
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={openNew}>
              New Task
            </Button>
          </Space>
        }
      />

      {/* KPIs */}
      {KPI}
      {CompactStats}

      {/* Views */}
      {view === "kanban" && renderKanban()}
      {view === "list" && renderList()}
      {view === "calendar" && renderCalendar()}

      {/* Optional: create/edit modal (kept for convenience) */}
      <Modal
        title={drawerTitle}
        open={drawerOpen}
        onCancel={() => setDrawerOpen(false)}
        onOk={async () => {
          const values = await form.validateFields();
          const payload: TaskItem = {
            ...(editing ?? {
              id: `t${Math.random().toString(36).slice(2, 8)}`,
              createdAt: new Date().toISOString(),
            }),
            ...values,
            assignee: values.assignee
              ? { id: values.assignee, name: values.assignee }
              : undefined,
            dueDate: values.dueDate
              ? typeof values.dueDate === "string"
                ? values.dueDate
                : values.dueDate
              : undefined,
            requiresApproval: !!(values as unknown as { requiresApproval?: boolean })
              .requiresApproval,
            updatedAt: new Date().toISOString(),
          };

          setTasks((prev) => {
            const i = prev.findIndex((x) => x.id === payload.id);
            if (i >= 0) {
              const draft = [...prev];
              draft[i] = payload;
              return draft;
            }
            return [payload, ...prev];
          });
          setDrawerOpen(false);
        }}
        okText="Save"
        destroyOnClose
      >
        <Form<TaskItem> form={form} layout="vertical" preserve={false}>
          <Form.Item
            label="Title"
            name="title"
            rules={[{ required: true, message: "Please enter a task title" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item label="Description" name="description">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item label="Status" name="status" initialValue="backlog">
                <Select<TaskStatus>
                  options={STATUS_ORDER.map((s) => ({
                    label: STATUS_LABEL[s],
                    value: s,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Priority" name="priority" initialValue="normal">
                <Select<TaskPriority>
                  options={[
                    { label: "Critical", value: "critical" },
                    { label: "High", value: "high" },
                    { label: "Normal", value: "normal" },
                    { label: "Low", value: "low" },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item label="Site" name="site" initialValue="FTY01">
                <Select<SiteCode>
                  options={[
                    { label: "ATL06", value: "ATL06" },
                    { label: "ATL11", value: "ATL11" },
                    { label: "ATL21", value: "ATL21" },
                    { label: "CCO06", value: "CCO06" },
                    { label: "FTY01", value: "FTY01" },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Assignee" name="assignee">
                <Select<string>
                  allowClear
                  options={[
                    { label: "Sydney Hopson", value: "Sydney Hopson" },
                    { label: "Rosa Martinez", value: "Rosa Martinez" },
                    { label: "Eric Merritt", value: "Eric Merritt" },
                    { label: "Malcolm Byrd", value: "Malcolm Byrd" },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Due Date" name="dueDate">
            <DatePicker
              style={{ width: "100%" }}
              value={
                (form.getFieldValue("dueDate") &&
                  dayjs(form.getFieldValue("dueDate"))) ||
                undefined
              }
              onChange={(d) =>
                form.setFieldsValue({
                  dueDate: d ? d.toISOString() : undefined,
                } as unknown as TaskItem)
              }
            />
          </Form.Item>

          <Form.Item label="Tags" name="tags">
            <Select<string[]>
              mode="tags"
              tokenSeparators={[","]}
              placeholder="Add tags"
            />
          </Form.Item>

          <Form.Item
            label="Require approval before work"
            name="requiresApproval"
            initialValue={true}
          >
            <Select
              options={[
                { value: true, label: "Yes (Awaiting Approval)" },
                { value: false, label: "No" },
              ]}
            />
          </Form.Item>
        </Form>
        <Divider />
        <Space>
          <LoadingOutlined />
          <Text type="secondary">
            Changes are local (mock). Hook to your API when ready.
          </Text>
        </Space>
      </Modal>
    </Space>
  );
}
