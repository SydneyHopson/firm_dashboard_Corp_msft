// src/components/layout/home/StorageUtilizationCard.tsx
import React, { useMemo, useState } from "react";
import { Card, Space, Typography, Segmented, Progress, Tag, Tooltip } from "antd";
import { DatabaseOutlined, InfoCircleOutlined } from "@ant-design/icons";
import Chart from "react-apexcharts";
import { mockStorage } from "../../../mock/dashboarddata";

const { Text } = Typography;

type Row = { site: string; totalSlots: number; usedSlots: number; pct: number };

/** Heat scale: greener low, redder high */
function colorFor(pct: number) {
  if (pct >= 92) return { bar: "#ff4d4f", tag: "red" as const };        // critical
  if (pct >= 85) return { bar: "#ff7a45", tag: "volcano" as const };     // very high
  if (pct >= 75) return { bar: "#faad14", tag: "orange" as const };      // high
  if (pct >= 60) return { bar: "#73d13d", tag: "green" as const };       // moderate
  return { bar: "#52c41a", tag: "green" as const };                      // healthy
}

export default function StorageUtilizationCard() {
  const [mode, setMode] = useState<"By Site" | "Detail">("By Site");

  const rows: Row[] = useMemo(
    () =>
      [...mockStorage]
        .map((s) => {
          const pct = Math.round((s.usedSlots / s.totalSlots) * 100);
          return { ...s, pct };
        })
        .sort((a, b) => a.site.localeCompare(b.site)),
    []
  );

  const chartOptions: ApexCharts.ApexOptions = useMemo(() => {
    return {
      chart: {
        type: "bar",
        toolbar: { show: false },
        animations: { enabled: true, easing: "easeinout", speed: 300 }, // a touch of motion
        foreColor: "rgba(0,0,0,0.55)",
        background: "transparent",
      },
      plotOptions: {
        bar: {
          horizontal: true,
          barHeight: "58%",
          borderRadius: 8,
          dataLabels: { position: "right" },
        },
      },
      dataLabels: {
        enabled: true,
        formatter: (val: number) => `${Math.round(val)}%`,
        offsetX: -10,
        style: { fontSize: "12px", fontWeight: 600 },
      },
      xaxis: {
        categories: rows.map((r) => r.site),
        max: 100,
        tickAmount: 5,
        labels: { formatter: (val: string) => `${val}%` },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: { labels: { style: { fontWeight: 600 } } },
      grid: {
        padding: { left: 12, right: 12 },
        borderColor: "rgba(0,0,0,0.08)",
        strokeDashArray: 3,
        xaxis: { lines: { show: true } },
        yaxis: { lines: { show: false } },
      },
      tooltip: {
        y: {
          formatter: (_value: number, opts?: { dataPointIndex?: number }) => {
            const i = opts?.dataPointIndex ?? 0;
            const r = rows[i];
            return `${r.usedSlots}/${r.totalSlots} slots (${r.pct}%)`;
          },
        },
      },
      colors: rows.map((r) => colorFor(r.pct).bar),
      legend: { show: false },
      states: { hover: { filter: { type: "none" } } },
    };
  }, [rows]);

  const series = useMemo(
    () => [{ name: "Utilization", data: rows.map((r) => r.pct) }],
    [rows]
  );

  return (
    <Card
      title={
        <Space align="center" size={10}>
          <DatabaseOutlined />
          <Text style={{ marginLeft: 6 }}>Storage Utilization</Text>
          <Tooltip title="Percent of rack/storage slots in use per site.">
            <InfoCircleOutlined style={{ color: "rgba(0,0,0,0.45)" }} />
          </Tooltip>
        </Space>
      }
      extra={
        <Segmented
          size="small"
          value={mode}
          onChange={(v) => setMode(v as typeof mode)}
          options={["By Site", "Detail"]}
        />
      }
      bodyStyle={{ padding: 20 }}
      style={{ width: "100%" }}
    >
      {/* subtle pulsing vibe on chart bars + activity strip */}
      <style>{`
        @keyframes suPulse { 0% { opacity: 1 } 50% { opacity: .92 } 100% { opacity: 1 } }
        @keyframes suStripe { from { background-position: 0 0 } to { background-position: 42px 0 } }

        .su-pulse .apexcharts-bar-series path,
        .su-pulse .apexcharts-series .apexcharts-bar-area path {
          animation: suPulse 2.2s ease-in-out infinite;
        }

        .su-strip {
          height: 4px;
          border-radius: 4px;
          background-image: repeating-linear-gradient(
            90deg,
            rgba(0,0,0,0.08) 0,
            rgba(0,0,0,0.08) 14px,
            rgba(0,0,0,0.02) 14px,
            rgba(0,0,0,0.02) 28px
          );
          background-size: 42px 4px;
          animation: suStripe 1.2s linear infinite;
        }
      `}</style>

      {mode === "By Site" ? (
        <div className="su-pulse" style={{ width: "100%", padding: "4px 4px 2px" }}>
          <Chart options={chartOptions} series={series} type="bar" height={300} />
        </div>
      ) : (
        <Space direction="vertical" size={16} style={{ width: "100%" }}>
          {rows.map((r) => {
            const { tag, bar } = colorFor(r.pct);
            return (
              <div
                key={r.site}
                style={{
                  display: "grid",
                  gridTemplateColumns: "120px 1fr auto",
                  alignItems: "center",
                  gap: 16,
                  padding: "8px 6px",
                  borderRadius: 10,
                  border: "1px solid rgba(0,0,0,0.06)",
                  background: "linear-gradient(180deg, rgba(0,0,0,0.02), rgba(0,0,0,0.01))",
                }}
              >
                <Tag color={tag} style={{ margin: 0, fontWeight: 600 }}>
                  {r.site}
                </Tag>

                <div style={{ display: "grid", gap: 8 }}>
                  <div className="su-strip" />
                  <Progress
                    percent={r.pct}
                    showInfo={false}
                    strokeColor={bar}
                    trailColor="rgba(0,0,0,0.06)"
                    strokeWidth={10}
                    style={{ filter: "drop-shadow(0 1px 0 rgba(0,0,0,0.08))" }}
                    status={r.pct >= 95 ? "exception" : undefined}
                  />
                </div>

                <Text type="secondary" style={{ fontWeight: 500 }}>
                  {r.usedSlots}/{r.totalSlots}
                </Text>
              </div>
            );
          })}
        </Space>
      )}
    </Card>
  );
}
