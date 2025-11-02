// src/components/layout/home/DeliveriesTodayCard.tsx
import React, { useEffect, useMemo, useState } from "react";
import { Card, Typography, Tag, Tooltip, Badge } from "antd";
import {
  CalendarOutlined,
  TruckOutlined,
  ClockCircleOutlined,
  CheckCircleFilled,
  ExclamationCircleFilled,
} from "@ant-design/icons";
import { mockDeliveries } from "../../../mock/dashboarddata";
import { date as dayjsFactory, parseAny, fmtTime } from "../../../lib/date";
import type { Dayjs } from "dayjs";

const { Text } = Typography;
const dayjs = dayjsFactory();

type DeliveryStatus = "RECEIVED" | "PENDING" | "IN_TRANSIT" | "DELAYED";
type DeliveryItem = {
  id: string;
  po: string;
  site: string;
  status: DeliveryStatus;
  carrier: string;
  weight: string;
  eta: string;
};

const STATUS: Record<DeliveryStatus, { tag: string; accent: string }> = {
  RECEIVED: { tag: "green", accent: "#52c41a" },
  PENDING: { tag: "blue", accent: "#1677ff" },
  IN_TRANSIT: { tag: "gold", accent: "#faad14" },
  DELAYED: { tag: "red", accent: "#ff4d4f" },
};

// One primary source per delivery
function resolveSource(d: DeliveryItem): { href: string; label: string } {
  const po = encodeURIComponent(d.po);
  if (/fedex/i.test(d.carrier)) return { href: `https://www.fedex.com/fedextrack/?trknbr=${po}`, label: "FedEx" };
  if (/ups/i.test(d.carrier))   return { href: `https://www.ups.com/track?tracknum=${po}`, label: "UPS" };
  if (/dhl/i.test(d.carrier))   return { href: `https://www.dhl.com/global-en/home/tracking/tracking-express.html?tracking-id=${po}`, label: "DHL" };
  if (/usps/i.test(d.carrier))  return { href: `https://tools.usps.com/go/TrackConfirmAction?tLabels=${po}`, label: "USPS" };
  return { href: `/deliveries/${encodeURIComponent(d.id)}`, label: "MyDelivery" };
}

function StatusAdornment({ status }: { status: DeliveryStatus }) {
  if (status === "RECEIVED") return <CheckCircleFilled style={{ color: "#52c41a", fontSize: 14 }} />;
  if (status === "IN_TRANSIT") return <span className="spin-dot" aria-label="In transit" />;
  if (status === "DELAYED")   return <ExclamationCircleFilled className="pulse-dot" style={{ color: "#ff4d4f", fontSize: 14 }} />;
  return <ClockCircleOutlined style={{ fontSize: 14 }} />;
}

export default function DeliveriesTodayCard() {
  const [isLoading, setIsLoading] = useState(true);
  const today: Dayjs = useMemo(() => dayjs().startOf("day"), []);
  const DEMO_MODE = true; // ← set false later to use real dates

  useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 200);
    return () => clearTimeout(t);
  }, []);

  // Normalize ETAs to *today* (keeps each item's time) when DEMO_MODE is on
  const normalized: DeliveryItem[] = useMemo(() => {
    if (!Array.isArray(mockDeliveries)) return [];
    if (!DEMO_MODE) return mockDeliveries as DeliveryItem[];

    return (mockDeliveries as DeliveryItem[]).map((d) => {
      const dt = parseAny(d.eta);
      if (!dt.isValid()) return d;
      const hr = dt.hour();
      const min = dt.minute();
      const etaToday = today.hour(hr).minute(min).second(0).millisecond(0).format("YYYY-MM-DD HH:mm");
      return { ...d, eta: etaToday };
    });
  }, [today, DEMO_MODE]);

  const items = useMemo(() => {
    const start = today.startOf("day");
    const end = today.endOf("day");
    return normalized
      .map((d) => ({ d, dt: parseAny(d.eta) }))
      .filter(({ dt }) => dt.isValid() && dt.isAfter(start) && dt.isBefore(end))
      .sort((a, b) => a.dt.valueOf() - b.dt.valueOf())
      .map(({ d }) => d);
  }, [normalized, today]);

  const headerDate = today.format("MMM D, YYYY");

  return (
    <Card
      style={{ height: "100%" }}
      headStyle={{ padding: "8px 16px" }}
      bodyStyle={{ padding: 12 }}
      title={
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <CalendarOutlined />
          <Text style={{ marginLeft: 8 }}>Today's Deliveries</Text>
        </div>
      }
      extra={<Badge color="#1677ff" text={<span style={{ fontSize: 12 }}>{headerDate}</span>} />}
      loading={isLoading}
    >
      {/* tiny animations */}
      <style>{`
        .spin-dot {
          width: 12px; height: 12px;
          border: 2px solid rgba(250, 173, 20, 0.35);
          border-top-color: #faad14;
          border-radius: 50%;
          display: inline-block;
          animation: spin 0.9s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .pulse-dot { animation: pulse 1.5s ease-in-out infinite; }
        @keyframes pulse {
          0% { transform: scale(1); opacity: .7; }
          50% { transform: scale(1.25); opacity: 1; }
          100% { transform: scale(1); opacity: .7; }
        }
      `}</style>

      {!isLoading && (
        <>
          {items.length === 0 && (
            <div
              style={{
                padding: 12,
                borderRadius: 12,
                border: "1px dashed rgba(255,255,255,0.15)",
                textAlign: "center",
                opacity: 0.9,
              }}
            >
              <Text type="secondary">No deliveries for today.</Text>
            </div>
          )}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: 12,
              marginTop: 8,
            }}
          >
            {items.map((d) => {
              const ui = STATUS[d.status] ?? STATUS.PENDING;
              const source = resolveSource(d);
              return (
                <a
                  key={d.id}
                  href={source.href}
                  target={source.href.startsWith("/") ? "_self" : "_blank"}
                  rel="noreferrer"
                  style={{
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderLeft: `6px solid ${ui.accent}`,
                    borderRadius: 12,
                    padding: 12,
                    display: "grid",
                    gap: 8,
                    background: "rgba(255,255,255,0.03)",
                    textDecoration: "none",
                    color: "inherit",
                  }}
                  aria-label={`Open ${source.label} for ${d.po}`}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <TruckOutlined style={{ fontSize: 18, opacity: 0.9 }} />
                    <Text strong>{d.po}</Text>
                    <Tag color={ui.tag} style={{ margin: 0, display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <StatusAdornment status={d.status} />
                      <span>{d.status.replace("_", " ")}</span>
                    </Tag>
                  </div>

                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {d.site} • {d.carrier} • {fmtTime(d.eta)} • {d.weight}
                  </Text>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Badge color={ui.accent} text={<span style={{ fontSize: 12 }}>ETA {fmtTime(d.eta)}</span>} />
                    <Tooltip title={`Open in ${source.label}`}>
                      <Tag style={{ margin: 0, borderColor: "rgba(255,255,255,0.2)" }}>{source.label}</Tag>
                    </Tooltip>
                  </div>
                </a>
              );
            })}
          </div>
        </>
      )}
    </Card>
  );
}
