import React, { useMemo, useState } from "react";
import {
  Row,
  Col,
  Card,
  Segmented,
  Select,
  Tag,
  Badge as AntBadge,
  Space,
  Typography,
  Tooltip,
  Drawer,
  Descriptions,
  Divider,
  Empty,
  List,
} from "antd";
import {
  InfoCircleOutlined,
  TruckOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import { format, parseISO, startOfDay, isSameDay } from "date-fns";

// FullCalendar
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";

// ✅ Types: most from core, DateClickArg from interaction
import type { EventInput, EventClickArg, EventContentArg } from "@fullcalendar/core";
import type { DateClickArg } from "@fullcalendar/interaction";

import { mockDeliveries as externalDeliveries } from "@/mock/dashboarddata";

const { Text, Title } = Typography;

/* ================= Types / helpers ================= */
type Site =
  | "FTY01"
  | "FTY02"
  | "ATL06"
  | "ATL07"
  | "ATL11"
  | "CO06"
  | "CO07"
  | "CCO06"
  | "CCO07";

type CanonStatus = "RECEIVED" | "PENDING" | "DELAYED" | "IN_TRANSIT";

type DeliveryRaw = {
  id: string;
  po: string;
  site: Site;
  status: string; // messy from mocks
  carrier: string;
  weight: string;
  eta: string; // "YYYY-MM-DD HH:mm"
};

type Delivery = Omit<DeliveryRaw, "status"> & { status: CanonStatus };

const SITES: Site[] = [
  "FTY01",
  "FTY02",
  "ATL06",
  "ATL07",
  "ATL11",
  "CO06",
  "CO07",
  "CCO06",
  "CCO07",
];

const STATUS_ORDER: CanonStatus[] = ["RECEIVED", "PENDING", "IN_TRANSIT", "DELAYED"]; // severity ↑ at end

const STATUS_META: Record<
  CanonStatus,
  {
    label: string;
    colorHex: string; // for FullCalendar bg/border
    antdColor: string; // for Tag
    dotBg: string; // for little dot chips
  }
> = {
  RECEIVED: {
    label: "Received",
    colorHex: "#10b981", // emerald-500
    antdColor: "green",
    dotBg: "linear-gradient(180deg, #34d399, #059669)",
  },
  PENDING: {
    label: "Pending",
    colorHex: "#f59e0b", // amber-500
    antdColor: "orange",
    dotBg: "linear-gradient(180deg, #fbbf24, #d97706)",
  },
  IN_TRANSIT: {
    label: "In Transit",
    colorHex: "#0ea5e9", // sky-500
    antdColor: "geekblue",
    dotBg: "linear-gradient(180deg, #38bdf8, #0284c7)",
  },
  DELAYED: {
    label: "Delayed",
    colorHex: "#f43f5e", // rose-500
    antdColor: "red",
    dotBg: "linear-gradient(180deg, #fb7185, #e11d48)",
  },
};

function toDateOnly(isoLike: string) {
  return startOfDay(parseISO(isoLike.replace(" ", "T")));
}

function normalizeStatus(s: string): CanonStatus {
  const key = s?.trim().toUpperCase().replace(/\s+/g, "_");
  if (key === "RECEIVED" || key === "PENDING" || key === "DELAYED" || key === "IN_TRANSIT") {
    return key;
  }
  if (key === "INTRANSIT" || key === "IN-TRANSIT" || key === "TRANSIT") return "IN_TRANSIT";
  if (key === "ARRIVED" || key === "RECV") return "RECEIVED";
  if (key === "DELAY" || key === "HOLD") return "DELAYED";
  return "PENDING";
}

/* ================= Component ================= */
type ViewMode = "month" | "week" | "list";

export default function DeliveriesPage() {
  // Normalize incoming data
  const deliveries: Delivery[] = useMemo(() => {
    const raws = externalDeliveries as unknown as DeliveryRaw[];
    return raws.map((d) => ({ ...d, status: normalizeStatus(d.status) }));
  }, []);

  // UI state
  const [view, setView] = useState<ViewMode>("month");
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [siteFilter, setSiteFilter] = useState<Site[]>([...SITES]);
  const [statusFilter, setStatusFilter] = useState<CanonStatus[]>([
    "RECEIVED",
    "PENDING",
    "IN_TRANSIT",
    "DELAYED",
  ]);

  // Drawer details
  const [open, setOpen] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);

  const filtered = useMemo(
    () =>
      deliveries.filter(
        (d) => siteFilter.includes(d.site) && statusFilter.includes(d.status),
      ),
    [deliveries, siteFilter, statusFilter],
  );

  // Build FullCalendar events
  const events: EventInput[] = useMemo(
    () =>
      filtered.map((d) => {
        const startDate = parseISO(d.eta.replace(" ", "T"));
        const meta = STATUS_META[d.status];
        return {
          id: d.id,
          title: `${d.po} • ${d.site}`,
          start: startDate,
          allDay: true,
          backgroundColor: meta.colorHex,
          borderColor: meta.colorHex,
          textColor: "#fff",
          extendedProps: d,
        } satisfies EventInput;
      }),
    [filtered],
  );

  // List for selected day (right column)
  const listForSelected = useMemo(
    () =>
      filtered
        .filter((d) => isSameDay(toDateOnly(d.eta), selectedDate))
        .sort(
          (a, b) =>
            STATUS_ORDER.indexOf(b.status) - STATUS_ORDER.indexOf(a.status) ||
            parseISO(a.eta.replace(" ", "T")).getTime() -
              parseISO(b.eta.replace(" ", "T")).getTime(),
        ),
    [filtered, selectedDate],
  );

  // Handlers
  const onDateClick = (arg: DateClickArg) => setSelectedDate(arg.date);

  const onEventClick = (arg: EventClickArg) => {
    const d = arg.event.extendedProps as Delivery;
    setSelectedDelivery(d);
    setSelectedDate(arg.event.start ?? new Date());
    setOpen(true);
  };

  // Custom event content in the grid (dot + label)
  const renderEventContent = (arg: EventContentArg) => {
    const d = arg.event.extendedProps as Delivery;
    const meta = STATUS_META[d.status];
    const timeStr = format(parseISO(d.eta.replace(" ", "T")), "h:mma");
    return (
      <div className="fc-event-inner" style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: 999,
            background: meta.dotBg,
            display: "inline-block",
          }}
        />
        <span style={{ fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {arg.event.title}
        </span>
        <span style={{ opacity: 0.9, marginLeft: "auto", fontSize: 12 }}>{timeStr}</span>
      </div>
    );
  };

  const siteOptions = SITES.map((s) => ({ label: s, value: s }));
  const statusOptions = (Object.keys(STATUS_META) as CanonStatus[]).map((k) => ({
    label: STATUS_META[k].label,
    value: k,
  }));

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 16, rowGap: 12 }}>
        <Col>
          <Space size={8} align="center">
            <Title level={3} style={{ margin: 0 }}>
              Deliveries
            </Title>
            <Tooltip title="Calendar-first view of inbound/outbound deliveries by site and status.">
              <InfoCircleOutlined />
            </Tooltip>
          </Space>
          <Text type="secondary">Click a date or event to view details.</Text>
        </Col>

        <Col>
          <Space wrap>
            <Segmented<ViewMode>
              value={view}
              onChange={(v: ViewMode) => setView(v)}
              options={[
                { label: "Month", value: "month" },
                { label: "Week", value: "week" },
                { label: "List", value: "list" },
              ]}
            />

            <Select<Site[]>
              mode="multiple"
              allowClear
              maxTagCount="responsive"
              placeholder="Sites"
              style={{ minWidth: 220 }}
              options={siteOptions}
              value={siteFilter}
              onChange={(vals) => setSiteFilter(vals.length ? (vals as Site[]) : [])}
            />

            <Select<CanonStatus[]>
              mode="multiple"
              allowClear
              maxTagCount="responsive"
              placeholder="Status"
              style={{ minWidth: 220 }}
              options={statusOptions}
              value={statusFilter}
              onChange={(vals) => setStatusFilter(vals.length ? (vals as CanonStatus[]) : [])}
            />
          </Space>
        </Col>
      </Row>

      <Row gutter={[24, 24]}>
        {/* Calendar */}
        <Col xs={24} xl={14}>
          <Card
            title={
              <Space>
                <CalendarOutlined />
                <span>Deliveries Calendar</span>
              </Space>
            }
            extra={
              <Space size={8}>
                <Legend color={STATUS_META.RECEIVED.colorHex} label="Received" />
                <Legend color={STATUS_META.PENDING.colorHex} label="Pending" />
                <Legend color={STATUS_META.IN_TRANSIT.colorHex} label="In Transit" />
                <Legend color={STATUS_META.DELAYED.colorHex} label="Delayed" />
              </Space>
            }
            styles={{ body: { padding: 12 } }}
            style={{ height: 680 }}
          >
            <div style={{ height: "100%" }}>
              <FullCalendar
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
                initialView={
                  view === "month"
                    ? "dayGridMonth"
                    : view === "week"
                    ? "timeGridWeek"
                    : "listMonth"
                }
                height="100%"
                headerToolbar={{
                  left: "prev,next today",
                  center: "title",
                  right:
                    view === "month"
                      ? ""
                      : view === "week"
                      ? "timeGridWeek,timeGridDay"
                      : "listMonth,listWeek",
                }}
                events={events}
                dayMaxEventRows={3}
                eventDisplay="block"
                displayEventTime={false}
                eventClick={onEventClick}
                dateClick={onDateClick}
                eventContent={renderEventContent}
                datesSet={(arg) => {
                  if (arg.view.type.startsWith("dayGrid") && view !== "month") setView("month");
                  if (arg.view.type.startsWith("timeGrid") && view !== "week") setView("week");
                  if (arg.view.type.startsWith("list") && view !== "list") setView("list");
                }}
              />
            </div>
          </Card>
        </Col>

        {/* Selected day list */}
        <Col xs={24} xl={10}>
          <Card
            title={
              <Space>
                <TruckOutlined />
                <span>{format(selectedDate, "EEEE, MMM d")}</span>
              </Space>
            }
            extra={<AntBadge count={listForSelected.length} />}
            styles={{ body: { padding: 16 } }}
            style={{ minHeight: 680 }}
          >
            {listForSelected.length === 0 ? (
              <Empty description="No deliveries scheduled for this date." />
            ) : (
              <List
                dataSource={listForSelected}
                renderItem={(d) => {
                  const meta = STATUS_META[d.status];
                  return (
                    <List.Item
                      key={d.id}
                      style={{
                        borderLeft: `6px solid ${meta.colorHex}`,
                        borderRadius: 8,
                        paddingLeft: 12,
                        cursor: "pointer",
                      }}
                      onClick={() => {
                        setSelectedDelivery(d);
                        setOpen(true);
                      }}
                    >
                      <List.Item.Meta
                        title={
                          <Space split={<Divider type="vertical" />}>
                            <Text strong>{d.po}</Text>
                            <Tag color={meta.antdColor}>{meta.label}</Tag>
                            <Text>{format(parseISO(d.eta.replace(" ", "T")), "MMM d, h:mm a")}</Text>
                          </Space>
                        }
                        description={
                          <Space split={<Divider type="vertical" />} wrap>
                            <Text type="secondary">{d.carrier}</Text>
                            <Text strong>{d.site}</Text>
                            <Text>{d.weight}</Text>
                            <Text type="secondary">ID: {d.id}</Text>
                          </Space>
                        }
                      />
                    </List.Item>
                  );
                }}
              />
            )}
          </Card>
        </Col>
      </Row>

      {/* Detail Drawer */}
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Delivery Details"
        width={520}
      >
        {!selectedDelivery ? (
          <Empty description="No delivery selected." />
        ) : (
          <>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="PO">{selectedDelivery.po}</Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={STATUS_META[selectedDelivery.status].antdColor}>
                  {STATUS_META[selectedDelivery.status].label}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Site">{selectedDelivery.site}</Descriptions.Item>
              <Descriptions.Item label="Carrier">{selectedDelivery.carrier}</Descriptions.Item>
              <Descriptions.Item label="Weight">{selectedDelivery.weight}</Descriptions.Item>
              <Descriptions.Item label="ETA">
                {format(parseISO(selectedDelivery.eta.replace(" ", "T")), "PPP • p")}
              </Descriptions.Item>
              <Descriptions.Item label="ID">{selectedDelivery.id}</Descriptions.Item>
            </Descriptions>
            <Divider />
            <Space direction="vertical" size={8}>
              <Text type="secondary">
                Tip: Convert to task or notify site lead from here (hook up later).
              </Text>
            </Space>
          </>
        )}
      </Drawer>

      {/* Subtle calendar polish */}
      <style>
        {`
        .fc .fc-toolbar-title { font-weight: 600; font-size: 1.05rem; }
        .fc-theme-standard .fc-scrollgrid { border-radius: 12px; overflow: hidden; }
        .fc .fc-daygrid-day:hover { background: rgba(0,0,0,0.03); }
        .fc .fc-event { border-radius: 8px; padding: 2px 6px; }
      `}
      </style>
    </div>
  );
}

/* ====== Small legend chip ====== */
function Legend({ color, label }: { color: string; label: string }) {
  return (
    <Space>
      <span
        style={{
          width: 10,
          height: 10,
          borderRadius: 999,
          background: color,
          display: "inline-block",
          boxShadow: "0 0 0 2px rgba(0,0,0,0.08) inset",
        }}
      />
      <Text type="secondary" style={{ fontSize: 12 }}>
        {label}
      </Text>
    </Space>
  );
}
