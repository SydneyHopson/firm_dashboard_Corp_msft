import React, { useEffect, useState } from "react";
import { Card, List, Typography } from "antd";
import { CalendarOutlined } from "@ant-design/icons";
import { mockEvents } from "../../../mock/dashboarddata";
import { fmtWeekday, fmtDateTime, parseAny } from "../../../lib/date";
import UpcomingEventsSkeleton from "../../../components/skeleton/upcoming-events";

const { Text } = Typography;

type EventItem = {
  title: string;
  when: string;
};

function prettyWhen(raw: string): string {
  const d = parseAny(raw);
  if (!d.isValid()) return raw; // fallback if unparseable
  return `${fmtWeekday(raw)}, ${fmtDateTime(raw)}`;
}

const UpcomingEventsCard: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timeout);
  }, []);

  const items: EventItem[] = Array.isArray(mockEvents)
    ? mockEvents.slice(0, 6)
    : [];

  return (
    <Card
      style={{ height: "100%" }}
      headStyle={{ padding: "8px 16px" }}
      bodyStyle={{ padding: "0 1rem" }}
      title={
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <CalendarOutlined />
          <Text style={{ marginLeft: "0.7rem" }}>Upcoming Events</Text>
        </div>
      }
    >
      {isLoading ? (
        <UpcomingEventsSkeleton />
      ) : (
        <List
          itemLayout="horizontal"
          dataSource={items}
          renderItem={(event) => (
            <List.Item key={event.title}>
              <List.Item.Meta
                title={<Text strong>{event.title}</Text>}
                description={
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    {prettyWhen(event.when)}
                  </Text>
                }
              />
            </List.Item>
          )}
        />
      )}
    </Card>
  );
};

export default UpcomingEventsCard;
