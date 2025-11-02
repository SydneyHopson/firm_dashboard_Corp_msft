import React, { useMemo, useState } from "react";
import {
  Card,
  Space,
  Typography,
  Tag,
  Button,
  Tooltip,
  Drawer,
  Segmented,
  Empty,
  Badge,
} from "antd";
import {
  NotificationOutlined,
  AlertOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import { mockAnnouncements } from "../../../mock/dashboarddata";

const { Text } = Typography;

type AnnType = "info" | "warning";
type Announcement = { id: number; title: string; type: AnnType };

const TYPE_META: Record<AnnType, { colorHex: string; tagColor: "blue" | "orange"; Icon: React.ReactNode; label: string }> = {
  info:    { colorHex: "#1677ff", tagColor: "blue",   Icon: <NotificationOutlined />, label: "Info" },
  warning: { colorHex: "#fa8c16", tagColor: "orange", Icon: <AlertOutlined />,       label: "Warning" },
};

export default function AnnouncementsCard() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<Announcement | null>(null);
  const [filter, setFilter] = useState<"All" | "Info" | "Warnings">("All");
  const [ack, setAck] = useState<Record<number, boolean>>({});

  const items: Announcement[] = useMemo(
    () => mockAnnouncements.map((a) => ({ ...a })),
    []
  );

  const filtered = useMemo(() => {
    if (filter === "All") return items;
    if (filter === "Info") return items.filter((a) => a.type === "info");
    return items.filter((a) => a.type === "warning");
  }, [items, filter]);

  const acknowledge = (id: number) => {
    setAck((prev) => ({ ...prev, [id]: true }));
    if (active?.id === id) setActive({ ...active });
  };

  return (
    <>
      <Card
        style={{ width: "100%" }}
        bodyStyle={{ padding: 16 }}
        title={
          <Space align="center">
            <NotificationOutlined />
            <Text style={{ marginLeft: 8 }}>Announcements</Text>
          </Space>
        }
        extra={
          <Space size={10}>
            <Segmented
              size="small"
              value={filter}
              onChange={(v) => setFilter(v as typeof filter)}
              options={["All", "Info", "Warnings"]}
            />
            <Tooltip title="Operational notices, SOP updates, safety alerts.">
              <InfoCircleOutlined style={{ color: "rgba(0,0,0,0.45)" }} />
            </Tooltip>
          </Space>
        }
      >
        <style>{`
          .ann-grid {
            display: grid;
            gap: 12px;
            grid-template-columns: repeat(12, 1fr);
          }
          /* Responsive columns: 1 on xs, 2 on sm, 3 on md, 4 on lg+ */
          @media (max-width: 575px)  { .ann-grid > div { grid-column: span 12; } }
          @media (min-width: 576px)  { .ann-grid > div { grid-column: span 6; } }
          @media (min-width: 992px)  { .ann-grid > div { grid-column: span 4; } }
          @media (min-width: 1400px) { .ann-grid > div { grid-column: span 3; } }

          .ann-tile {
            position: relative;
            border-radius: 12px;
            border: 1px solid rgba(0,0,0,0.06);
            background: #fff;
            padding: 12px 12px 14px 12px;
            min-height: 92px;
            display: grid;
            grid-template-columns: 6px 1fr;
            gap: 12px;
            cursor: pointer;
            transition: box-shadow .2s ease, transform .08s ease;
          }
          .ann-tile:hover {
            box-shadow: 0 4px 16px rgba(0,0,0,0.06);
            transform: translateY(-1px);
          }
          .ann-band {
            border-radius: 12px 0 0 12px;
          }
          .ann-title {
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
            line-height: 1.25;
            font-weight: 500;
          }
          .ann-meta {
            display: flex;
            gap: 8px;
            align-items: center;
            margin-top: 8px;
          }
          .ann-new {
            position: absolute;
            top: 8px;
            right: 8px;
          }
          .ann-dim {
            opacity: .7;
          }
        `}</style>

        {filtered.length === 0 ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No announcements" />
        ) : (
          <div className="ann-grid">
            {filtered.map((a) => {
              const meta = TYPE_META[a.type];
              const isAck = !!ack[a.id];
              return (
                <div
                  key={a.id}
                  className={`ann-tile ${isAck ? "ann-dim" : ""}`}
                  onClick={() => {
                    setActive(a);
                    setOpen(true);
                  }}
                >
                  {/* severity color band */}
                  <div
                    className="ann-band"
                    style={{ background: meta.colorHex }}
                    aria-hidden
                  />
                  {/* content */}
                  <div>
                    {!isAck && (
                      <Badge className="ann-new" color="red" text="NEW" />
                    )}
                    <Space size={8} align="center">
                      {meta.Icon}
                      <Tag color={meta.tagColor} style={{ margin: 0 }}>
                        {meta.label}
                      </Tag>
                    </Space>
                    <div className="ann-title">
                      <Text>{a.title}</Text>
                    </div>
                    <div className="ann-meta">
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        Click for details
                      </Text>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Drawer for tile details */}
      <Drawer
        title={
          <Space>
            <NotificationOutlined />
            <span>Announcement</span>
          </Space>
        }
        open={open}
        onClose={() => setOpen(false)}
        width={520}
        extra={
          active && (
            <Tag color={TYPE_META[active.type].tagColor} style={{ margin: 0 }}>
              {TYPE_META[active.type].label}
            </Tag>
          )
        }
      >
        {active ? (
          <Space direction="vertical" size={12} style={{ width: "100%" }}>
            <Space size={10} align="center">
              {TYPE_META[active.type].Icon}
              <Text strong>{active.title}</Text>
            </Space>
            <Text type="secondary">
              (This is mock content. You can expand this area with long-form details, links to SOPs, attachments, or a “Share to Teams” action.)
            </Text>
            <Space>
              {!ack[active.id] ? (
                <Button type="primary" onClick={() => acknowledge(active.id)}>
                  Acknowledge
                </Button>
              ) : (
                <Tag color="default">Acknowledged</Tag>
              )}
              <Button onClick={() => setOpen(false)}>Close</Button>
            </Space>
          </Space>
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}
      </Drawer>
    </>
  );
}
