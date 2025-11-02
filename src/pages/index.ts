// src/pages/index.ts

// Re-export named pages (these files export named components, not default)
export * from "./home";
export * from "./login";
export * from "./register";
export * from "./forgotPassword";

// Default exports (main sections)
export { default as Tasks } from "./tasks";
export { default as Deliveries } from "./deliveries";
