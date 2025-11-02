import React, { useMemo, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Col,
  Divider,
  Drawer,
  Grid,
  Popover,
  Progress,
  Row,
  Segmented,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
} from "antd";
import {
  AppstoreOutlined,
  BarsOutlined,
  DeploymentUnitOutlined,
  InfoCircleOutlined,
  PlusCircleOutlined,
  SwapOutlined,
} from "@ant-design/icons";
import {
  mockSkuAvailability,
  type SkuAvailability,
  type SiteCode,
} from "../../../mock/dashboarddata";

const { Text, Title } = Typography;
const { useBreakpoint } = Grid;

/** ---- Types ---- */
type ViewMode = "table" | "heatmap";
type RiskFilter = "all" | "low" | "crit";

type RowType = {
  key: string;
  sku: string;
  name: string;
  min: number;
  totalOnHand: number;
  totalRequested: number;
  netAfterRequests: number;
  healthPct: number; // vs min after requests
  onHandMap: Record<SiteCode, number>;
  reqMap: Record<SiteCode, number>;
};

const SITE_ORDER: SiteCode[] = [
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

/** ---- Helpers ---- */
function sum(map: Partial<Record<SiteCode, number>>): number {
  return Object.values(map).reduce((a, b = 0) => a + b, 0);
}

function computeHealth(net: number, min: number): number {
  if (min <= 0) return 100;
  return Math.max(0, Math.min(200, Math.round((net / min) * 100)));
}

function healthColor(pct: number): string {
  if (pct < 50) return "#ff4d4f"; // red
  if (pct < 80) return "#faad14"; // orange
  return "#52c41a"; // green
}

function toRow(item: SkuAvailability): RowType {
  const totalOnHand = sum(item.onHand);
  const totalRequested = sum(item.requests);
  const netAfterRequests = totalOnHand - totalRequested;
  const healthPct = computeHealth(netAfterRequests, item.min);

  const onHandMap = {} as Record<SiteCode, number>;
  const reqMap = {} as Record<SiteCode, number>;
  SITE_ORDER.forEach((s) => {
    onHandMap[s] = item.onHand[s] ?? 0;
    reqMap[s] = item.requests[s] ?? 0;
  });

  return {
    key: item.sku,
    sku: item.sku,
    name: item.name,
    min: item.min,
    totalOnHand,
    totalRequested,
    netAfterRequests,
    healthPct,
    onHandMap,
    reqMap,
  };
}

function findTransferSuggestion(row: RowType) {
  const donors = SITE_ORDER
    .map((s) => ({ site: s, qty: row.onHandMap[s] }))
    .filter((d) => d.qty > 0)
    .sort((a, b) => b.qty - a.qty);

  const recipients = SITE_ORDER
    .map((s) => ({ site: s, need: row.reqMap[s] }))
    .filter((r) => r.need > 0)
    .sort((a, b) => b.need - a.need);

  if (!donors.length || !recipients.length) return null;

  const donor = donors[0];
  const recipient = recipients[0];
  const KEEP_BUFFER = 5;
  const transferable = Math.max(0, donor.qty - KEEP_BUFFER);
  const qty = Math.min(transferable, recipient.need);
  if (qty <= 0) return null;

  return { from: donor.site, to: recipient.site, qty };
}

/** ---- Component ---- */
export default function PartsAvailabilityCard() {
  const screens = useBreakpoint();

  const [view, setView] = useState<ViewMode>("table");
  const [siteFilter, setSiteFilter] = useState<SiteCode[]>([]);
  const [onlyRisk, setOnlyRisk] = useState<RiskFilter>("all");
  const [openRow, setOpenRow] = useState<RowType | null>(null);

  // rows + stats
  const rows = useMemo(() => {
    let base = mockSkuAvailability.map(toRow);

    if (onlyRisk === "low") {
      base = base.filter((r) => r.healthPct < 80 && r.healthPct >= 50);
    } else if (onlyRisk === "crit") {
      base = base.filter((r) => r.healthPct < 50);
    }

    if (siteFilter.length) {
      base = base.filter((r) =>
        siteFilter.some(
          (s) => (r.onHandMap[s] ?? 0) > 0 || (r.reqMap[s] ?? 0) > 0,
        ),
      );
    }

    return base.sort((a, b) => a.healthPct - b.healthPct);
  }, [onlyRisk, siteFilter]);

  const totalSkus = rows.length;
  const critical = rows.filter((r) => r.healthPct < 50).length;
  const low = rows.filter((r) => r.healthPct >= 50 && r.healthPct < 80).length;
  const healthy = rows.filter((r) => r.healthPct >= 80).length;

  // actions
  function proposeTransfer(r: RowType) {
    const s = findTransferSuggestion(r);
    if (!s) {
      message.info("No internal surplus available for transfer.");
      return;
    }
    const task = {
      id: `xfer-${r.sku}-${Date.now()}`,
      title: `Transfer ${s.qty} × ${r.sku} (${r.name}) ${s.from} → ${s.to}`,
      status: "pending",
      priority: r.healthPct < 50 ? "high" : "medium",
      assignee: "Unassigned",
      site: s.to,
      dueAt: new Date().toISOString().slice(0, 10),
      meta: { from: s.from, to: s.to, qty: s.qty, sku: r.sku },
    };
    const key = "firm.pendingTasks";
    const prev = JSON.parse(localStorage.getItem(key) || "[]") as unknown[];
    localStorage.setItem(key, JSON.stringify([...prev, task]));
    message.success(`Proposed transfer: ${s.qty} from ${s.from} → ${s.to}`);
  }

  function createReplenishmentTask(r: RowType) {
    const task = {
      id: `repl-${r.sku}-${Date.now()}`,
      title: `Replenish ${r.sku} (${r.name}) – Net ${r.netAfterRequests}`,
      status: "pending",
      priority: r.healthPct < 50 ? "high" : "medium",
      assignee: "Unassigned",
      site: "FTY01",
      dueAt: new Date().toISOString().slice(0, 10),
      meta: { min: r.min, onHand: r.totalOnHand, requested: r.totalRequested },
    };
    const key = "firm.pendingTasks";
    const prev = JSON.parse(localStorage.getItem(key) || "[]") as unknown[];
    localStorage.setItem(key, JSON.stringify([...prev, task]));
    message.success("Replenishment task created (Pending).");
  }

  // table columns
  const columns = [
    {
      title: "SKU",
      dataIndex: "sku",
      key: "sku",
      width: 160,
      fixed: "left" as const,
      sorter: (a: RowType, b: RowType) => a.sku.localeCompare(b.sku),
      render: (v: string) => <Text code>{v}</Text>,
    },
    {
      title: "Item",
      dataIndex: "name",
      key: "name",
      width: 280,
      ellipsis: true as const,
      sorter: (a: RowType, b: RowType) => a.name.localeCompare(b.name),
      render: (v: string, r: RowType) => (
        <Space>
          {r.healthPct < 50 ? (
            <Badge status="error" />
          ) : r.healthPct < 80 ? (
            <Badge status="warning" />
          ) : (
            <Badge status="success" />
          )}
          <Text strong>{v}</Text>
        </Space>
      ),
    },
    {
      title: (
        <Space>
          On-Hand
          <Tooltip title="Hover to see per-site quantities">
            <InfoCircleOutlined />
          </Tooltip>
        </Space>
      ),
      key: "onhand",
      width: 120,
      sorter: (a: RowType, b: RowType) => a.totalOnHand - b.totalOnHand,
      render: (_: unknown, r: RowType) => {
        const content = (
          <div style={{ minWidth: 280 }}>
            <Text type="secondary">By site</Text>
            <div style={{ marginTop: 8, display: "grid", gap: 6 }}>
              {SITE_ORDER.map((s) =>
                r.onHandMap[s] ? (
                  <div key={s} style={{ display: "flex", justifyContent: "space-between" }}>
                    <Text>{s}</Text>
                    <Text>{r.onHandMap[s]}</Text>
                  </div>
                ) : null,
              )}
            </div>
          </div>
        );
        return (
          <Popover content={content} title={r.sku} trigger="hover">
            <Text>{r.totalOnHand}</Text>
          </Popover>
        );
      },
    },
    {
      title: "Requests",
      key: "reqs",
      width: 120,
      sorter: (a: RowType, b: RowType) => a.totalRequested - b.totalRequested,
      render: (_: unknown, r: RowType) => {
        const hasReqs = r.totalRequested > 0;
        const content = hasReqs ? (
          <div style={{ minWidth: 280 }}>
            <Text type="secondary">By site</Text>
            <div style={{ marginTop: 8, display: "grid", gap: 6 }}>
              {SITE_ORDER.map((s) =>
                r.reqMap[s] ? (
                  <div key={s} style={{ display: "flex", justifyContent: "space-between" }}>
                    <Text>{s}</Text>
                    <Text>{r.reqMap[s]}</Text>
                  </div>
                ) : null,
              )}
            </div>
          </div>
        ) : (
          <Text type="secondary">No open requests</Text>
        );
        return (
          <Popover content={content} title={r.sku} trigger="hover">
            <Text>{r.totalRequested}</Text>
          </Popover>
        );
      },
    },
    {
      title: "Net (After Requests)",
      key: "net",
      width: 160,
      sorter: (a: RowType, b: RowType) => a.netAfterRequests - b.netAfterRequests,
      render: (_: unknown, r: RowType) => {
        const val = r.netAfterRequests;
        const color = val < 0 ? "red" : val < 20 ? "orange" : "green";
        return <Tag color={color}>{val}</Tag>;
      },
    },
    {
      title: "Health",
      key: "health",
      width: 260,
      sorter: (a: RowType, b: RowType) => a.healthPct - b.healthPct,
      render: (_: unknown, r: RowType) => (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Progress
            percent={Math.min(100, r.healthPct)}
            showInfo={false}
            strokeColor={healthColor(r.healthPct)}
            trailColor="rgba(0,0,0,0.06)"
            strokeWidth={10}
            style={{ flex: 1 }}
          />
          <Text type="secondary">{Math.min(100, r.healthPct)}%</Text>
        </div>
      ),
    },
    {
      title: "Actions",
      key: "action",
      width: 220,
      fixed: "right" as const,
      render: (_: unknown, r: RowType) => {
        const s = findTransferSuggestion(r);
        return (
          <Space>
            <Tooltip
              title={
                s ? `Propose ${s.qty} from ${s.from} → ${s.to}` : "No internal surplus detected"
              }
            >
              <Button
                icon={<SwapOutlined />}
                type={s ? "primary" : "default"}
                disabled={!s}
                onClick={() => proposeTransfer(r)}
              >
                Transfer
              </Button>
            </Tooltip>
            <Tooltip title="Create a replenishment task">
              <Button icon={<PlusCircleOutlined />} onClick={() => createReplenishmentTask(r)}>
                Replenish
              </Button>
            </Tooltip>
            <Button type="link" onClick={() => setOpenRow(r)}>
              Details
            </Button>
          </Space>
        );
      },
    },
  ];

  // heat color
  function heat(val: number, max: number) {
    if (max <= 0) return "rgba(0,0,0,0.02)";
    const pct = Math.min(1, val / max);
    const alpha = 0.12 + pct * 0.28; // 0.12–0.4
    return `rgba(24, 144, 255, ${alpha})`;
  }

  // site max for scaling
  const siteMax: Record<SiteCode, number> = useMemo(() => {
    const m = {} as Record<SiteCode, number>;
    SITE_ORDER.forEach((s) => (m[s] = 0));
    rows.forEach((r) => SITE_ORDER.forEach((s) => (m[s] = Math.max(m[s], r.onHandMap[s]))));
    return m;
  }, [rows]);

  return (
    <Card
      styles={{ body: { padding: 16 } }}
      title={
        <Space align="center">
          <DeploymentUnitOutlined />
          <Text style={{ marginLeft: 8 }}>Parts & Cable Availability</Text>
        </Space>
      }
      extra={
        <Space wrap>
          <Tooltip title="Filter by site(s)">
            <Select
              mode="multiple"
              allowClear
              placeholder="Sites"
              style={{ minWidth: 220 }}
              value={siteFilter}
              onChange={(v: SiteCode[]) => setSiteFilter(v)}
              options={SITE_ORDER.map((s) => ({ value: s, label: s }))}
              maxTagCount="responsive"
            />
          </Tooltip>

          <Tooltip title="Show: All / Low / Critical">
            <Segmented<RiskFilter>
              value={onlyRisk}
              onChange={(v: RiskFilter) => setOnlyRisk(v)}
              options={[
                { label: "All", value: "all" },
                { label: "Low", value: "low" },
                { label: "Critical", value: "crit" },
              ]}
            />
          </Tooltip>

          <Segmented<ViewMode>
            value={view}
            onChange={(v: ViewMode) => setView(v)}
            options={[
              { label: "Table", value: "table", icon: <BarsOutlined /> },
              { label: "Heatmap", value: "heatmap", icon: <AppstoreOutlined /> },
            ]}
          />

          <Tooltip title="Compare on-hand vs requests. Propose transfers before reordering.">
            <InfoCircleOutlined style={{ color: "rgba(0,0,0,0.45)" }} />
          </Tooltip>
        </Space>
      }
    >
      {/* KPIs */}
      <Row gutter={[16, 16]} style={{ marginBottom: 12 }}>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic title="Tracked SKUs" value={totalSkus} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic title="Critical (&lt;50%)" value={critical} valueStyle={{ color: "#ff4d4f" }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic title="Low (50–79%)" value={low} valueStyle={{ color: "#faad14" }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card size="small">
            <Statistic title="Healthy (≥80%)" value={healthy} valueStyle={{ color: "#52c41a" }} />
          </Card>
        </Col>
      </Row>

      {/* View switch */}
      {view === "table" ? (
        <Table<RowType>
          rowKey={(r) => r.key}
          columns={columns}
          dataSource={rows}
          size="small"
          pagination={{ pageSize: 6, showSizeChanger: false }}
          tableLayout="fixed"
          scroll={{ x: 1200 }}
          sticky={false}
        />
      ) : (
        <div style={{ overflowX: "auto" }}>
          {/* Heatmap legend */}
          <Space style={{ marginBottom: 8 }}>
            <Text type="secondary">On-Hand Heat</Text>
            <div
              style={{
                display: "inline-flex",
                gap: 4,
                alignItems: "center",
                marginLeft: 8,
              }}
            >
              {[0.1, 0.3, 0.6, 1].map((p) => (
                <div
                  key={p}
                  style={{
                    width: 18,
                    height: 10,
                    background: `rgba(24,144,255,${0.12 + p * 0.28})`,
                    borderRadius: 2,
                  }}
                />
              ))}
            </div>
          </Space>

          {/* Heatmap grid */}
          <div
            style={{
              minWidth: screens.md ? 960 : 720,
              display: "grid",
              gridTemplateColumns: `240px repeat(${SITE_ORDER.length}, minmax(90px, 1fr)) 120px`,
              gap: 8,
              alignItems: "stretch",
            }}
          >
            {/* header row */}
            <div />
            {SITE_ORDER.map((s) => (
              <div key={`h-${s}`}>
                <Text type="secondary">{s}</Text>
              </div>
            ))}
            <div>
              <Text type="secondary">Health</Text>
            </div>

            {/* rows */}
            {rows.map((r) => (
              <React.Fragment key={r.key}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {r.healthPct < 50 ? (
                    <Badge status="error" />
                  ) : r.healthPct < 80 ? (
                    <Badge status="warning" />
                  ) : (
                    <Badge status="success" />
                  )}
                  <Space direction="vertical" size={0} style={{ lineHeight: 1.15 }}>
                    <Text strong>{r.name}</Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {r.sku}
                    </Text>
                  </Space>
                </div>

                {SITE_ORDER.map((s) => {
                  const val = r.onHandMap[s] ?? 0;
                  const max = siteMax[s] || 0;
                  return (
                    <div
                      key={`${r.key}-${s}`}
                      style={{
                        borderRadius: 8,
                        padding: 8,
                        background: heat(val, max),
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 6,
                        minHeight: 40,
                      }}
                    >
                      <Text>{val}</Text>
                      {r.reqMap[s] ? (
                        <Tag color="orange" style={{ margin: 0 }}>
                          Req {r.reqMap[s]}
                        </Tag>
                      ) : null}
                    </div>
                  );
                })}

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Progress
                    percent={Math.min(100, r.healthPct)}
                    showInfo={false}
                    strokeColor={healthColor(r.healthPct)}
                    trailColor="rgba(0,0,0,0.06)"
                    strokeWidth={10}
                    style={{ flex: 1 }}
                  />
                  <Text type="secondary">{Math.min(100, r.healthPct)}%</Text>
                  <Button type="link" onClick={() => setOpenRow(r)}>
                    Details
                  </Button>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* details drawer */}
      <Drawer
        open={!!openRow}
        width={Math.min(720, typeof window !== "undefined" ? window.innerWidth - 80 : 720)}
        onClose={() => setOpenRow(null)}
        title={
          openRow ? (
            <Space>
              <Title level={5} style={{ margin: 0 }}>
                {openRow.name}
              </Title>
              <Text code>{openRow.sku}</Text>
            </Space>
          ) : undefined
        }
      >
        {openRow && (
          <>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <Card size="small">
                  <Statistic title="On-Hand (Total)" value={openRow.totalOnHand} />
                </Card>
              </Col>
              <Col xs={24} sm={12}>
                <Card size="small">
                  <Statistic title="Requests (Total)" value={openRow.totalRequested} />
                </Card>
              </Col>
              <Col xs={24} sm={12}>
                <Card size="small">
                  <Statistic title="Net After Requests" value={openRow.netAfterRequests} />
                </Card>
              </Col>
              <Col xs={24} sm={12}>
                <Card size="small">
                  <Space direction="vertical" style={{ width: "100%" }}>
                    <Text type="secondary">Health</Text>
                    <Progress
                      percent={Math.min(100, openRow.healthPct)}
                      strokeColor={healthColor(openRow.healthPct)}
                    />
                  </Space>
                </Card>
              </Col>
            </Row>

            <Divider />

            <Title level={5}>Per-Site Breakdown</Title>
            <Row gutter={[12, 12]}>
              {SITE_ORDER.map((s) => {
                const have = openRow.onHandMap[s] ?? 0;
                const need = openRow.reqMap[s] ?? 0;
                return (
                  <Col xs={12} sm={8} md={6} key={s}>
                    <Card size="small">
                      <Space direction="vertical" size={4}>
                        <Text strong>{s}</Text>
                        <Space size={8}>
                          <Tag color="blue" style={{ margin: 0 }}>
                            On-Hand {have}
                          </Tag>
                          {need ? (
                            <Tag color="orange" style={{ margin: 0 }}>
                              Req {need}
                            </Tag>
                          ) : (
                            <Tag style={{ margin: 0 }}>No req</Tag>
                          )}
                        </Space>
                      </Space>
                    </Card>
                  </Col>
                );
              })}
            </Row>

            <Divider />

            <Space>
              <Button
                type={findTransferSuggestion(openRow) ? "primary" : "default"}
                icon={<SwapOutlined />}
                disabled={!findTransferSuggestion(openRow)}
                onClick={() => proposeTransfer(openRow)}
              >
                Propose Transfer
              </Button>
              <Button icon={<PlusCircleOutlined />} onClick={() => createReplenishmentTask(openRow)}>
                Replenish
              </Button>
            </Space>
          </>
        )}
      </Drawer>
    </Card>
  );
}
