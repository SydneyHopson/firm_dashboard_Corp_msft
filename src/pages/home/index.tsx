import React from "react";
import { Row, Col, Divider } from "antd";

// ✅ Import your dashboard cards
import {
  KpiStrip,
  MyTasksCard,
  DeliveriesTodayCard,
  StorageUtilizationCard,
  SlaRiskCard,
  UpcomingEventsCard,
  AnnouncementsCard,
  LowStockCard,
 
} from "../../components/layout/home/index";

import PartsAvailabilityCard from "../../components/layout/home/PartsAvailabilityCard";
import FleetOverviewCard from "../../components/layout/home/FleetOverviewCard";



export const Home: React.FC = () => {
  return (
    <div style={{ padding: 32 }}>
      {/* ==================== KPI BAR ==================== */}
      <Row gutter={[32, 32]} style={{ marginBottom: 32 }}>
        <Col xs={24}>
          <KpiStrip />
        </Col>
      </Row>

      {/* ==================== MY TASKS (Full Width, Below KPIs) ==================== */}
      <Divider style={{ margin: "16px 0" }} />
      <Row gutter={[32, 32]} style={{ marginBottom: 32 }}>
        <Col xs={24}>
          <MyTasksCard />
        </Col>
      </Row>

      {/* ==================== DELIVERIES + STORAGE ==================== */}
      <Row gutter={[32, 32]} style={{ marginBottom: 32 }}>
        <Col xs={24} xl={12}>
          <DeliveriesTodayCard />
        </Col>
        <Col xs={24} xl={12}>
          <StorageUtilizationCard />
        </Col>
      </Row>

      {/* ==================== FLEET OVERVIEW ==================== */}
      <Row gutter={[32, 32]} style={{ marginBottom: 32 }}>
        <Col xs={24}>
          <FleetOverviewCard />
        </Col>
      </Row>

      {/* ==================== SLA RISK + EVENTS ==================== */}
      <Row gutter={[32, 32]} style={{ marginBottom: 32 }}>
        <Col xs={24} md={12} xl={12}>
          <SlaRiskCard />
        </Col>
        <Col xs={24} md={12} xl={12}>
          <UpcomingEventsCard />
        </Col>
      </Row>

      {/* ==================== LOW STOCK (FULL WIDTH) ==================== */}
      <Row gutter={[32, 32]} style={{ marginBottom: 32 }}>
        <Col xs={24}>
          <LowStockCard />
        </Col>
      </Row>

      {/* ==================== PARTS & CABLE AVAILABILITY ==================== */}
      <Row gutter={[32, 32]} style={{ marginBottom: 32 }}>
        <Col xs={24}>
          <PartsAvailabilityCard />
        </Col>
      </Row>

      {/* ==================== ANNOUNCEMENTS ==================== */}
      <Row gutter={[32, 32]}>
        <Col xs={24}>
          <AnnouncementsCard />
        </Col>
      </Row>
    </div>
  );
};
