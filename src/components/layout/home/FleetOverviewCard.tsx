import React, { useMemo, useState } from "react";
import {
  Badge,
  Card,
  Col,
  Empty,
  Grid,
  List,
  Progress,
  Row,
  Segmented,
  Space,
  Statistic,
  Table,
  Tag,
  Timeline,
  Tooltip,
  Typography,
  theme,
} from "antd";
import {
  CarOutlined,
  DeploymentUnitOutlined,
  InboxOutlined,
  InfoCircleOutlined,
  RocketOutlined,
} from "@ant-design/icons";
import { fleetData } from "../../../mock/fleet/fleetData";
import type { FleetItem } from "../../../mock/fleet/fleet.types";

const { Text } = Typography;
const { useBreakpoint } = Grid;

/** ---------- Types / Constants ---------- */
type SiteCode = "ATL06" | "ATL11" | "ATL21" | "CCO06" | "CC006" | "FTY01";
type AssetBucket = "Truck" | "Van" | "SUV" | "Equipment";
type StatusBucket = "active" | "new" | "inbound" | "other";
type FilterMode = "all" | "vehicles" | "equipment";

const SITES: SiteCode[] = ["ATL06", "ATL11", "ATL21", "CCO06", "CC006", "FTY01"];

/** ---------- Helpers ---------- */
function normalizeStatus(s: string | undefined): StatusBucket {
  const v = (s ?? "").trim().toLowerCase();
  if (v === "active") return "active";
  if (v === "new" || v === "newly added" || v === "newly_assigned") return "new";
  if (v === "inbound" || v === "in transit" || v === "incoming" || v === "in bound") return "inbound";
  return "other";
}

function getEffectiveStatus(item: FleetItem): StatusBucket {
  // Prefer the declared status; if it's "other", fall back to locationStatus (many entries use "IN BOUND" there)
  const primary = normalizeStatus(item.status);
  if (primary !== "other") return primary;
  return normalizeStatus(item.locationStatus);
}

function bucketAssetType(assetType: string | undefined): AssetBucket {
  const v = (assetType ?? "").toLowerCase();
  if (v.includes("truck")) return "Truck";
  if (v.includes("van")) return "Van";
  if (v.includes("suv")) return "SUV";
  return "Equipment";
}

function isVehicleBucket(b: AssetBucket) {
  return b === "Truck" || b === "Van" || b === "SUV";
}

function keepByFilterMode(item: FleetItem, mode: FilterMode): boolean {
  const bucket = bucketAssetType(item.assetType);
  if (mode === "vehicles") return isVehicleBucket(bucket);
  if (mode === "equipment") return !isVehicleBucket(bucket);
  return true; // all
}

function statusTagColor(status: StatusBucket): "green" | "blue" | "orange" | "default" {
  switch (status) {
    case "active":
      return "green";
    case "new":
      return "blue";
    case "inbound":
      return "orange";
    default:
      return "default";
  }
}

function percent(numerator: number, denominator: number): number {
  if (denominator <= 0) return 0;
  return Math.round((numerator / denominator) * 100);
}

/** ---------- Mini Stacked Bar (Ant-only) ---------- */
type MiniBarDatum = { label: AssetBucket; value: number };

function MiniStackedBar({ data, height = 16 }: { data: MiniBarDatum[]; height?: number }) {
  const total = data.reduce((a, b) => a + b.value, 0);
  const {
    token: { colorPrimary, colorSuccess, colorWarning, colorInfo, colorBorderSecondary },
  } = theme.useToken();

  const palette: Record<AssetBucket, string> = {
    Truck: colorPrimary,
    Van: colorInfo,
    SUV: colorSuccess,
    Equipment: colorWarning,
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          width: "100%",
          height,
          borderRadius: 8,
          overflow: "hidden",
          border: `1px solid ${colorBorderSecondary}`,
        }}
        aria-label="Asset types distribution"
      >
        {data.map((d) => {
          const w = total ? `${(d.value / total) * 100}%` : "0%";
          return (
            <Tooltip key={d.label} title={`${d.label}: ${d.value} (${percent(d.value, total)}%)`}>
              <div
                style={{
                  width: w,
                  background: palette[d.label],
                  minWidth: d.value > 0 ? 6 : 0,
                }}
              />
            </Tooltip>
          );
        })}
      </div>

      <Space wrap size={10} style={{ marginTop: 10 }}>
        {data.map((d) => (
          <Space key={d.label} size={6}>
            <span
              style={{
                display: "inline-block",
                width: 10,
                height: 10,
                borderRadius: 2,
                background: palette[d.label],
              }}
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              {d.label} • {d.value}
            </Text>
          </Space>
        ))}
      </Space>
    </div>
  );
}

/** ---------- Component ---------- */
export default function FleetOverviewCard() {
  const screens = useBreakpoint();
  const {
    token: { colorFillSecondary, colorBorderSecondary },
  } = theme.useToken();

  const [mode, setMode] = useState<FilterMode>("all");

  /** Aggregate with filter mode applied */
  const {
    totalAssets,
    statusCounts,
    siteCounts,
    assetTypeCounts,
    inboundItems,
    newItems,
    sampleRows,
  } = useMemo(() => {
    const filtered = fleetData.filter((x) => keepByFilterMode(x, mode));
    const totalAssets = filtered.length;

    const statusCounts: Record<StatusBucket, number> = {
      active: 0,
      new: 0,
      inbound: 0,
      other: 0,
    };
    const siteCounts: Record<SiteCode, number> = {
      ATL06: 0,
      ATL11: 0,
      ATL21: 0,
      CCO06: 0,
      CC006: 0,
      FTY01: 0,
    };
    const assetTypeCounts: Record<AssetBucket, number> = {
      Truck: 0,
      Van: 0,
      SUV: 0,
      Equipment: 0,
    };

    for (const item of filtered) {
      const eff = getEffectiveStatus(item);
      statusCounts[eff]++;
      const site = (item.site || item.campus || "").toUpperCase() as SiteCode;
      if ((SITES as string[]).includes(site)) {
        siteCounts[site as SiteCode]++;
      }
      assetTypeCounts[bucketAssetType(item.assetType)]++;
    }

    const prioritized = [...filtered].sort((a, b) => {
      const rank = (x: FleetItem) => {
        const s = getEffectiveStatus(x);
        if (s === "inbound") return 0;
        if (s === "new") return 1;
        if (s === "active") return 2;
        return 3;
      };
      return rank(a) - rank(b);
    });

    const inboundItems = prioritized.filter((x) => getEffectiveStatus(x) === "inbound").slice(0, 5);
    const newItems = prioritized.filter((x) => getEffectiveStatus(x) === "new").slice(0, 5);
    const sampleRows = prioritized.slice(0, 6);

    return { totalAssets, statusCounts, siteCounts, assetTypeCounts, inboundItems, newItems, sampleRows };
  }, [mode]);

  const total = totalAssets || 1;

  const assetMiniBarData: MiniBarDatum[] = useMemo(
    () => [
      { label: "Truck", value: assetTypeCounts.Truck },
      { label: "Van", value: assetTypeCounts.Van },
      { label: "SUV", value: assetTypeCounts.SUV },
      { label: "Equipment", value: assetTypeCounts.Equipment },
    ],
    [assetTypeCounts],
  );

  // table columns
  const columns = [
    {
      title: "Asset",
      key: "asset",
      render: (_: unknown, r: FleetItem) => (
        <Space size={6} wrap={false}>
          <CarOutlined />
          <Space direction="vertical" size={0}>
            <Text strong>{r.assetType || r.vehicle || r.model}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {r.modelYear ? `${r.modelYear} ` : ""}
              {r.make} {r.model}
            </Text>
          </Space>
        </Space>
      ),
    },
    {
      title: "Site",
      dataIndex: "site",
      key: "site",
      width: 90,
      render: (v: string) => <Text>{v || "-"}</Text>,
    },
    {
      title: "Status",
      key: "status",
      width: 110,
      render: (_: unknown, r: FleetItem) => {
        const s = getEffectiveStatus(r);
        return <Tag color={statusTagColor(s)}>{s.toUpperCase()}</Tag>;
      },
    },
  ];

  const headerExtra = (
    <Space wrap>
      <Segmented<FilterMode>
        value={mode}
        onChange={(v: FilterMode) => setMode(v)}
        options={[
          { label: "All", value: "all" },
          { label: "Vehicles", value: "vehicles" },
          { label: "Equipment", value: "equipment" },
        ]}
      />
      <Tooltip title="Summary of vehicles & equipment across campuses">
        <InfoCircleOutlined style={{ color: "rgba(0,0,0,0.45)" }} />
      </Tooltip>
    </Space>
  );

  const cardBody = (
    <>
      {/* KPIs */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card size="small" styles={{ body: { paddingBottom: 8 } }}>
            <Statistic title="Total Assets" value={totalAssets} />
            <div style={{ marginTop: 8 }}>
              <Progress
                type="dashboard"
                percent={percent(statusCounts.active, total)}
                size={screens.xs ? 110 : 128}
                strokeColor="#52c41a"
                format={() => (
                  <span style={{ fontSize: 12 }}>
                    Active<br />
                    <strong>{statusCounts.active}</strong> / {totalAssets}
                  </span>
                )}
              />
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Space align="baseline">
              <Statistic title="New" value={statusCounts.new} valueStyle={{ color: "#1677ff" }} />
              <Badge color="#1677ff" />
            </Space>
            <Progress percent={percent(statusCounts.new, total)} showInfo={false} strokeColor="#1677ff" style={{ marginTop: 8 }} />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Space align="baseline">
              <Statistic title="Inbound" value={statusCounts.inbound} valueStyle={{ color: "#fa8c16" }} />
              <Badge color="#fa8c16" />
            </Space>
            <Progress percent={percent(statusCounts.inbound, total)} showInfo={false} strokeColor="#fa8c16" style={{ marginTop: 8 }} />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Space align="baseline">
              <Statistic title="Other" value={statusCounts.other} />
              <Badge color="gray" />
            </Space>
            <Progress percent={percent(statusCounts.other, total)} showInfo={false} style={{ marginTop: 8 }} />
          </Card>
        </Col>
      </Row>

      {/* Sites + Asset Types */}
      <Row gutter={[16, 16]} style={{ marginTop: 12 }}>
        <Col xs={24} md={12}>
          <Card size="small" title="Totals by Site" styles={{ body: { paddingTop: 8 } }}>
            {Object.values(siteCounts).every((n) => n === 0) ? (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No assets for current filter" />
            ) : (
              <Row gutter={[12, 12]}>
                {SITES.map((s) => (
                  <Col xs={12} key={s}>
                    <div
                      style={{
                        border: `1px dashed ${colorBorderSecondary}`,
                        borderRadius: 10,
                        padding: 10,
                        background: colorFillSecondary,
                      }}
                    >
                      <Space style={{ width: "100%", justifyContent: "space-between" }}>
                        <Space>
                          <Tag>{s}</Tag>
                          <Text strong>{siteCounts[s]}</Text>
                        </Space>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {percent(siteCounts[s], total)}%
                        </Text>
                      </Space>
                      <Progress
                        percent={percent(siteCounts[s], total)}
                        showInfo={false}
                        style={{ marginTop: 6 }}
                      />
                    </div>
                  </Col>
                ))}
              </Row>
            )}
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card size="small" title="By Asset Type">
            <MiniStackedBar data={assetMiniBarData} />
          </Card>
        </Col>
      </Row>

      {/* Inbound Timeline + New Assets (list) */}
      <Row gutter={[16, 16]} style={{ marginTop: 12 }}>
        <Col xs={24} md={12}>
          <Card size="small" title="Inbound Activity" extra={<InboxOutlined />}>
            {inboundItems.length === 0 ? (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No inbound assets" />
            ) : (
              <Timeline
                mode={screens.md ? "left" : "right"}
                items={inboundItems.map((it) => ({
                  color: "orange",
                  dot: <RocketOutlined />,
                  label: screens.md ? (it.site || it.campus || "-") : undefined,
                  children: (
                    <Space direction="vertical" size={2}>
                      <Text strong>{it.assetType || it.vehicle || `${it.make} ${it.model}`}</Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {getEffectiveStatus(it).toUpperCase()} • {it.site || it.campus || "-"}
                      </Text>
                    </Space>
                  ),
                }))}
              />
            )}
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card size="small" title="Top New Assets" extra={<Badge color="#1677ff" />}>
            {newItems.length === 0 ? (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No new assets" />
            ) : (
              <List
                size="small"
                dataSource={newItems}
                renderItem={(it) => (
                  <List.Item>
                    <Space direction="vertical" size={0}>
                      <Text strong>{it.assetType || it.vehicle || `${it.make} ${it.model}`}</Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {it.modelYear ? `${it.modelYear} ` : ""}
                        {it.make} {it.model} • {it.site || it.campus || "-"}
                      </Text>
                    </Space>
                    <Tag color={statusTagColor(getEffectiveStatus(it))} style={{ marginLeft: "auto" }}>
                      {getEffectiveStatus(it).toUpperCase()}
                    </Tag>
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>
      </Row>

      {/* Sample table */}
      <Card
        size="small"
        title="Sample Assets"
        style={{ marginTop: 12 }}
        styles={{ body: { padding: 0 } }}
      >
        <Table<FleetItem>
          rowKey={(r) => r.vin || `${r.make}-${r.model}-${r.plate}`}
          columns={columns}
          dataSource={sampleRows}
          size="small"
          pagination={{ pageSize: 6, showSizeChanger: false }}
        />
      </Card>
    </>
  );

  // Ribbon if there's anything inbound in current mode
  const hasInbound = statusCounts.inbound > 0;

  return hasInbound ? (
    <Badge.Ribbon text={`${statusCounts.inbound} Inbound`} color="orange">
      <Card
        styles={{ body: { padding: 16 } }}
        title={
          <Space align="center">
            <DeploymentUnitOutlined />
            <Text style={{ marginLeft: 8 }}>Fleet Overview</Text>
          </Space>
        }
        extra={headerExtra}
      >
        {cardBody}
      </Card>
    </Badge.Ribbon>
  ) : (
    <Card
      styles={{ body: { padding: 16 } }}
      title={
        <Space align="center">
          <DeploymentUnitOutlined />
          <Text style={{ marginLeft: 8 }}>Fleet Overview</Text>
        </Space>
      }
      extra={headerExtra}
    >
      {cardBody}
    </Card>
  );
}
