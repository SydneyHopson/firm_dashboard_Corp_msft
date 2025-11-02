// src/components/layout/home/LowStockCard.tsx
import React, { useMemo, useState } from "react";
import {
  Card,
  Space,
  Typography,
  Segmented,
  Tag,
  Progress,
  Button,
  Tooltip,
  Empty,
  message,
  Badge,
} from "antd";
import {
  AlertOutlined,
  InfoCircleOutlined,
  PlusCircleOutlined,
  InboxOutlined,
} from "@ant-design/icons";
import { mockLowStock } from "../../../mock/dashboarddata";

const { Text } = Typography;

type LowItem = { sku: string; name: string; qty: number; min: number };
type Row = LowItem & { health: number; level: "CRITICAL" | "LOW" | "HEALTHY" };
type Filter = "All" | "Critical" | "Low" | "Healthy";

function computeHealth(qty: number, min: number): number {
  if (min <= 0) return 100;
  return Math.max(0, Math.min(200, Math.round((qty / min) * 100)));
}
function levelFor(health: number): Row["level"] {
  if (health < 50) return "CRITICAL";
  if (health < 80) return "LOW";
  return "HEALTHY";
}
function strokeFor(health: number): string {
  if (health < 50) return "#ff4d4f";
  if (health < 80) return "#faad14";
  return "#52c41a";
}

export default function LowStockCard() {
  const [filter, setFilter] = useState<Filter>("All");

  const rows: Row[] = useMemo(
    () =>
      mockLowStock
        .map((i) => {
          const health = computeHealth(i.qty, i.min);
          return { ...i, health, level: levelFor(health) };
        })
        .sort((a, b) => a.health - b.health), // worst first
    []
  );

  const filtered: Row[] = useMemo(() => {
    if (filter === "All") return rows;
    if (filter === "Critical") return rows.filter((r) => r.level === "CRITICAL");
    if (filter === "Low") return rows.filter((r) => r.level === "LOW");
    return rows.filter((r) => r.level === "HEALTHY");
  }, [rows, filter]);

  const createReplenishmentTask = (r: Row) => {
    const payload = {
      id: `pend-${r.sku}-${Date.now()}`,
      title: `Replenish ${r.name} (${r.sku})`,
      status: "pending",
      priority: r.level === "CRITICAL" ? "high" : "medium",
      assignee: "Unassigned",
      site: "FTY01",
      dueAt: new Date().toISOString().slice(0, 10),
      meta: { qty: r.qty, min: r.min },
    };
    try {
      const key = "firm.pendingTasks";
      const prev = JSON.parse(localStorage.getItem(key) || "[]") as unknown[];
      localStorage.setItem(key, JSON.stringify([...prev, payload]));
      message.success("Replenishment task created (Pending).");
    } catch {
      message.warning("Could not persist task locally, but the action was triggered.");
    }
  };

  return (
    <Card
      style={{ width: "100%" }}
      bodyStyle={{ padding: 16 }}
      title={
        <Space align="center">
          <AlertOutlined />
          <Text style={{ marginLeft: 8 }}>Low Stock</Text>
        </Space>
      }
      extra={
        <Space>
          <Segmented
            size="small"
            value={filter}
            onChange={(v) => setFilter(v as Filter)}
            options={["All", "Critical", "Low", "Healthy"]}
          />
          <Tooltip title="Shows items below threshold with health by stock vs minimum.">
            <InfoCircleOutlined style={{ color: "rgba(0,0,0,0.45)" }} />
          </Tooltip>
        </Space>
      }
    >
      <style>{`
        .ls-grid {
          display: grid;
          gap: 12px;
          grid-template-columns: repeat(12, 1fr);
        }
        /* 1 col on xs, 2 on sm, 3 on md, 4 on lg+ */
        @media (max-width: 575px)  { .ls-grid > .ls-tile { grid-column: span 12; } }
        @media (min-width: 576px)  { .ls-grid > .ls-tile { grid-column: span 6; } }
        @media (min-width: 992px)  { .ls-grid > .ls-tile { grid-column: span 4; } }
        @media (min-width: 1400px) { .ls-grid > .ls-tile { grid-column: span 3; } }

        .ls-tile {
          position: relative;
          border-radius: 12px;
          border: 1px solid rgba(0,0,0,0.06);
          background: #fff;
          padding: 12px;
          display: grid;
          gap: 10px;
          transition: box-shadow .2s ease, transform .08s ease;
        }
        .ls-tile:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.06); transform: translateY(-1px); }

        .ls-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
        }

        .ls-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          align-items: center;
        }

        .ls-progress-row {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 8px;
          align-items: center;
        }

        @keyframes lsPulse { 0% { filter: brightness(1) } 50% { filter: brightness(1.06) } 100% { filter: brightness(1) } }
        .ls-pulse { animation: lsPulse 1.8s ease-in-out infinite; }
      `}</style>

      {filtered.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No items to show" />
      ) : (
        <div className="ls-grid">
          {filtered.map((r) => {
            const stroke = strokeFor(r.health);
            const levelTag =
              r.level === "CRITICAL" ? (
                <Tag color="red" style={{ margin: 0 }}>CRITICAL</Tag>
              ) : r.level === "LOW" ? (
                <Tag color="orange" style={{ margin: 0 }}>LOW</Tag>
              ) : (
                <Tag color="green" style={{ margin: 0 }}>HEALTHY</Tag>
              );

            return (
              <div className="ls-tile" key={r.sku}>
                {/* Header: SKU + level */}
                <div className="ls-head">
                  <Space wrap size={8} align="center">
                    <Text code>{r.sku}</Text>
                    {levelTag}
                    {r.level === "CRITICAL" && <Badge color="red" text="ATTN" />}
                  </Space>
                  <Space>
                    <Tooltip title="Open replenishment bin / staging (future)">
                      <Button icon={<InboxOutlined />} />
                    </Tooltip>
                    <Button
                      type="primary"
                      icon={<PlusCircleOutlined />}
                      onClick={() => createReplenishmentTask(r)}
                    >
                      Create Task
                    </Button>
                  </Space>
                </div>

                {/* Name */}
                <Text strong>{r.name}</Text>

                {/* Meta row: Qty/Min */}
                <div className="ls-meta">
                  <Text type="secondary">Qty / Min:</Text>
                  <Text>{r.qty}/{r.min}</Text>
                </div>

                {/* Progress */}
                <div className="ls-progress-row">
                  <div className={r.level === "CRITICAL" ? "ls-pulse" : undefined}>
                    <Progress
                      percent={Math.min(100, r.health)}
                      showInfo={false}
                      strokeColor={stroke}
                      trailColor="rgba(0,0,0,0.06)"
                      strokeWidth={10}
                    />
                  </div>
                  <Text type="secondary">{Math.min(100, r.health)}%</Text>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
