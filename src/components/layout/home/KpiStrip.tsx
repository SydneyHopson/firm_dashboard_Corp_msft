// src/components/layout/home/KpiStrip.tsx
import React, { useEffect, useMemo, useState, useRef } from "react";
import { Card, Tooltip, Typography, Tag } from "antd";
import {
  LineChartOutlined,
  InboxOutlined,
  DatabaseOutlined,
  SafetyCertificateOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  MinusOutlined,
} from "@ant-design/icons";
import Chart from "react-apexcharts";
import { mockKpis } from "../../../mock/dashboarddata";

const { Text, Title } = Typography;

type Kpi = { label: string; value: number; trend: number };

/* -------------------- useMeasureWidth (attach to the whole card) -------------------- */
function useMeasureWidth<T extends HTMLElement>(fallback = 280) {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width ?? fallback;
      setWidth(Math.max(1, Math.floor(w)));
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [fallback]);
  return [ref, width] as const;
}

/* -------------------- Icons -------------------- */
function iconFor(label: string) {
  const size = 18;
  const map: Record<string, React.ReactNode> = {
    "Active Tasks": <InboxOutlined style={{ fontSize: size }} />,
    "Deliveries Today": <LineChartOutlined style={{ fontSize: size }} />,
    "Storage Utilization": <DatabaseOutlined style={{ fontSize: size }} />,
    "SLA Compliance": <SafetyCertificateOutlined style={{ fontSize: size }} />,

    // NEW: custom icons for the added KPIs
    "RMA Turnaround (days)": <SafetyCertificateOutlined style={{ fontSize: size }} />,
    "Parts & Cable Availability": <DatabaseOutlined style={{ fontSize: size }} />,
  };
  return map[label] ?? <LineChartOutlined style={{ fontSize: size }} />;
}

/* -------------------- Sparkline Generator -------------------- */
function makeSeries(value: number, trend: number, n = 24) {
  const base = Math.max(0, Math.min(100, value));
  const data: number[] = [];
  let cur = base * 0.7 + 15;
  for (let i = 0; i < n - 1; i++) {
    const jitter = (Math.sin(i * 1.3) + Math.cos(i * 0.6)) * 1.1;
    cur = Math.max(5, Math.min(95, cur + jitter));
    data.push(Number(cur.toFixed(2)));
  }
  data.push(Number(Math.max(5, Math.min(95, cur + trend * 1.3)).toFixed(2)));
  return data;
}

/* -------------------- Delta Tag -------------------- */
function DeltaTag({ trend, isPercent }: { trend: number; isPercent: boolean }) {
  const up = trend > 0;
  const down = trend < 0;
  const color = up ? "green" : down ? "red" : "default";
  const Icon = up ? <ArrowUpOutlined /> : down ? <ArrowDownOutlined /> : <MinusOutlined />;
  return (
    <Tag color={color} style={{ margin: 0, display: "inline-flex", alignItems: "center", gap: 6 }}>
      {Icon}
      {up ? `+${trend}` : trend}
      {isPercent ? "%" : ""}
    </Tag>
  );
}

/* -------------------- KPI CARD -------------------- */
function KpiCard({ k }: { k: Kpi }) {
  const isPercent = /utilization|compliance|readiness|audit|inventory|availability/i.test(k.label);
  const displayValue = isPercent ? `${k.value}%` : k.value.toLocaleString();
  const spark = makeSeries(k.value, k.trend);
  const isUp = k.trend > 0;
  const isDown = k.trend < 0;
  const lineColor = isUp ? "#52c41a" : isDown ? "#ff4d4f" : "#1677ff";

  // Measure the entire card’s inner container width (more stable than the spark row)
  const [cardRef, cardW] = useMeasureWidth<HTMLDivElement>(320);
  // account for padding (16 left + 16 right)
  const sparkW = Math.max(120, cardW - 32);

  const tinyAreaOpts: ApexCharts.ApexOptions = {
    chart: {
      type: "area",
      animations: { enabled: false },
      toolbar: { show: false },
      zoom: { enabled: false },
      parentHeightOffset: 0,
      redrawOnParentResize: true,
      redrawOnWindowResize: true,
      background: "transparent",
      foreColor: "rgba(0,0,0,0.55)",
      sparkline: { enabled: true },
    },
    stroke: { width: 2.5, curve: "smooth", colors: [lineColor] },
    fill: { opacity: 0.16, colors: [lineColor] },
    grid: {
      show: true,
      borderColor: "rgba(22,119,255,0.18)",
      strokeDashArray: 2,
      yaxis: { lines: { show: true } },
      xaxis: { lines: { show: false } },
    },
    markers: { size: 0 },
    xaxis: { labels: { show: false }, axisBorder: { show: false }, axisTicks: { show: false } },
    yaxis: { show: false },
    dataLabels: { enabled: false },
    tooltip: { enabled: false },
  };

  const radialOpts: ApexCharts.ApexOptions = {
    chart: {
      type: "radialBar",
      sparkline: { enabled: true },
      animations: { enabled: false },
      background: "transparent",
    },
    plotOptions: {
      radialBar: {
        startAngle: -90,
        endAngle: 270,
        hollow: { size: "70%" },
        track: { strokeWidth: "100%", opacity: 0.2 },
        dataLabels: {
          name: { show: false },
          value: {
            show: true,
            formatter: (val: number) => `${Math.round(val)}%`,
            fontSize: "14px",
            fontWeight: 600,
            offsetY: 0,
          },
        },
      },
    },
    colors: [isUp ? "#52c41a" : isDown ? "#ff4d4f" : "#1677ff"],
    stroke: { lineCap: "round" },
  };

  return (
    <div
      ref={cardRef}
      style={{
        border: "1px solid rgba(0,0,0,0.08)",
        borderRadius: 12,
        background: "#fff",
        padding: 16,
        display: "grid",
        gridTemplateColumns: isPercent ? "min-content minmax(0,1fr) auto" : "minmax(0,1fr) auto",
        gridTemplateRows: "auto auto",
        gap: 10,
        alignItems: "center",
        minHeight: 160,
        width: "100%",
        minWidth: 0,
      }}
    >
      {isPercent ? (
        <>
          <div style={{ width: 64, height: 64 }}>
            <Chart
              options={radialOpts}
              series={[Math.max(0, Math.min(100, k.value))]}
              type="radialBar"
              height={64}
              width={64}
            />
          </div>

          <div style={{ display: "grid", gap: 4, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
              {iconFor(k.label)}
              <Text type="secondary" style={{ fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {k.label}
              </Text>
            </div>
            <Title level={3} style={{ margin: 0, lineHeight: 1.1 }}>
              {displayValue}
            </Title>
          </div>

          <div style={{ justifySelf: "end", alignSelf: "start" }}>
            <Tooltip title={`Change vs prior: ${k.trend >= 0 ? "+" : ""}${k.trend}%`}>
              <DeltaTag trend={k.trend} isPercent />
            </Tooltip>
          </div>

          {/* Sparkline row (explicit pixel width) */}
          <div style={{ gridColumn: "1 / span 3", minWidth: 0, width: "100%", display: "block" }}>
            {sparkW > 0 && (
              <Chart
                key={`spark-${k.label}-${sparkW}`}
                options={tinyAreaOpts}
                series={[{ data: spark }]}
                type="area"
                height={44}
                width={sparkW}
              />
            )}
          </div>
        </>
      ) : (
        <>
          <div style={{ display: "grid", gap: 4, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
              {iconFor(k.label)}
              <Text type="secondary" style={{ fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {k.label}
              </Text>
            </div>
            <Title level={3} style={{ margin: 0, lineHeight: 1.1 }}>
              {displayValue}
            </Title>
          </div>

          <div style={{ justifySelf: "end", alignSelf: "start" }}>
            <Tooltip title={`Change vs prior: ${k.trend >= 0 ? "+" : ""}${k.trend}`}>
              <DeltaTag trend={k.trend} isPercent={false} />
            </Tooltip>
          </div>

          {/* Sparkline row */}
          <div style={{ gridColumn: "1 / span 2", minWidth: 0, width: "100%", display: "block" }}>
            {sparkW > 0 && (
              <Chart
                key={`spark-${k.label}-${sparkW}`}
                options={tinyAreaOpts}
                series={[{ data: spark }]}
                type="area"
                height={44}
                width={sparkW}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}

/* -------------------- MAIN KPI STRIP -------------------- */
export default function KpiStrip() {
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 250);
    return () => clearTimeout(t);
  }, []);

  // Base KPIs + two new boxes
  const kpis: Kpi[] = useMemo(() => {
    const base = Array.isArray(mockKpis) ? (mockKpis as Kpi[]) : [];
    const extras: Kpi[] = [
      { label: "RMA Turnaround (days)", value: 2.3, trend: -0.2 }, // lower is better
      { label: "Parts & Cable Availability", value: 82, trend: 4 }, // percent
    ];
    return [...base, ...extras];
  }, []);

  useEffect(() => {
    if (!isLoading) {
      requestAnimationFrame(() => {
        window.dispatchEvent(new Event("resize"));
      });
    }
  }, [isLoading]);

  return (
    <Card
      style={{ height: "100%" }}
      headStyle={{ padding: "8px 16px" }}
      bodyStyle={{ padding: 16 }}
      title={
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <LineChartOutlined />
          <Text style={{ marginLeft: 8 }}>KPIs</Text>
        </div>
      }
      loading={isLoading}
    >
      {!isLoading && (
        <div
          style={{
            display: "grid",
            gap: 12,
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            minWidth: 0,
            width: "100%",
          }}
        >
          {kpis.map((k) => (
            <KpiCard key={k.label} k={k} />
          ))}
        </div>
      )}
    </Card>
  );
}
