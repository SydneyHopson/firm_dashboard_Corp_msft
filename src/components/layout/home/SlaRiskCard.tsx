import React, { useMemo } from "react";
import {
  Card,
  Space,
  Typography,
  Tag,
  List,
  Statistic,
  Divider,
  Button,
  Tooltip,
} from "antd";
import {
  SafetyCertificateOutlined,
  ExclamationCircleOutlined,
  FieldTimeOutlined,
  TruckOutlined,
  WarningOutlined,
  ArrowRightOutlined,
} from "@ant-design/icons";
import { mockSlaRisk } from "../../../mock/dashboarddata";

const { Text } = Typography;

type RiskKind = "task" | "delivery" | "compliance" | "generic";

function inferSite(note: string): string | null {
  // Looks for site codes like FTY01, ATL06, ATL11, CO06, CO07, CCO06, CCO07
  const m = note.match(/\b(?:[A-Z]{2,3}\d{2})\b/);
  return m ? m[0] : null;
}

function kindFor(note: string): RiskKind {
  const n = note.toLowerCase();
  if (n.includes("inbound") || n.includes("po-") || n.includes("carrier") || n.includes("delayed"))
    return "delivery";
  if (n.includes("audit") || n.includes("task") || n.includes("overdue"))
    return "task";
  if (n.includes("compliance"))
    return "compliance";
  return "generic";
}

function iconFor(kind: RiskKind) {
  switch (kind) {
    case "delivery":
      return <TruckOutlined style={{ color: "#fa8c16" }} />;
    case "task":
      return <FieldTimeOutlined style={{ color: "#fa541c" }} />;
    case "compliance":
      return <SafetyCertificateOutlined style={{ color: "#722ed1" }} />;
    default:
      return <WarningOutlined style={{ color: "#d48806" }} />;
  }
}

function tagColorFor(note: string): string {
  const n = note.toLowerCase();
  if (n.includes("overdue") || n.includes("delayed")) return "red";
  if (n.includes("pending") || n.includes("lag")) return "orange";
  return "blue";
}

export default function SlaRiskCard() {
  const data = mockSlaRisk;

  const items = useMemo(
    () =>
      data.notes.map((note) => {
        const site = inferSite(note);
        const kind = kindFor(note);
        return { note, site, kind };
      }),
    [data.notes]
  );

  return (
    <Card
      style={{ width: "100%" }}
      bodyStyle={{ padding: 16 }}
      title={
        <Space align="center">
          <SafetyCertificateOutlined />
          <Text style={{ marginLeft: 8 }}>SLA Risk</Text>
        </Space>
      }
      extra={
        <Tooltip title="Risks that may impact SLA commitments.">
          <ExclamationCircleOutlined style={{ color: "rgba(0,0,0,0.45)" }} />
        </Tooltip>
      }
    >
      {/* Top stats */}
      <Space size={24} wrap>
        <Statistic
          title="Tasks at Risk"
          value={data.tasksAtRisk}
          valueStyle={{ color: data.tasksAtRisk > 0 ? "#fa541c" : undefined }}
        />
        <Statistic
          title="Deliveries at Risk"
          value={data.deliveriesAtRisk}
          valueStyle={{ color: data.deliveriesAtRisk > 0 ? "#fa8c16" : undefined }}
        />
      </Space>

      <Divider style={{ margin: "12px 0" }} />

      {/* Risk list */}
      <List
        dataSource={items}
        locale={{ emptyText: "No current risks" }}
        renderItem={({ note, site, kind }) => (
          <List.Item
            style={{
              padding: "10px 0",
              borderBottom: "1px dashed rgba(0,0,0,0.06)",
            }}
          >
            <Space align="start" size={10} style={{ width: "100%" }}>
              {iconFor(kind)}
              <div style={{ display: "grid", gap: 6, flex: 1 }}>
                <Text>{note}</Text>
                <Space size={8} wrap>
                  {site && (
                    <Tag color={tagColorFor(note)} style={{ margin: 0 }}>
                      {site}
                    </Tag>
                  )}
                  <Tag style={{ margin: 0 }} color="default">
                    {kind === "task"
                      ? "Task"
                      : kind === "delivery"
                      ? "Delivery"
                      : kind === "compliance"
                      ? "Compliance"
                      : "Risk"}
                  </Tag>
                </Space>
              </div>
            </Space>
          </List.Item>
        )}
      />

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
        <Button type="link">
          View full SLA report <ArrowRightOutlined />
        </Button>
      </div>
    </Card>
  );
}
