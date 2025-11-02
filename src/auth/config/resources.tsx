import type { IResourceItem } from "@refinedev/core";
import {
  DashboardOutlined,
  DeploymentUnitOutlined,
  DatabaseOutlined,
  CheckCircleOutlined,
  TeamOutlined,
  CarOutlined,
  FileSearchOutlined,
  BarChartOutlined,
} from "@ant-design/icons";

export const resources: IResourceItem[] = [
  {
    name: "dashboard",
    list: "/",
    meta: { label: "Dashboard", icon: <DashboardOutlined /> },
  },
  {
    name: "tasks",
    list: "/tasks",
    meta: { label: "Tasks", icon: <CheckCircleOutlined /> },
  },
  {
    name: "deliveries",
    list: "/deliveries",
    meta: { label: "Deliveries", icon: <CarOutlined /> },
  },
  {
    name: "inventory",
    list: "/inventory",
    meta: { label: "Inventory", icon: <DatabaseOutlined /> },
  },
  {
    name: "datacenters",
    list: "/datacenters",
    meta: { label: "Data Centers", icon: <DeploymentUnitOutlined /> },
  },
  {
    name: "compliance",
    list: "/compliance",
    meta: { label: "Compliance Logs", icon: <FileSearchOutlined /> },
  },
  {
    name: "analytics",
    list: "/analytics",
    meta: { label: "Performance Analytics", icon: <BarChartOutlined /> },
  },
  {
    name: "team",
    list: "/team",
    meta: { label: "Team", icon: <TeamOutlined /> },
  },
];
