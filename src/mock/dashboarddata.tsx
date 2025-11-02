/* ==========================================
   FIRM Protocol Dashboard – Expanded Mock Data
   (Sites: FTY01, FTY02, ATL06, ATL07, ATL11, CCO06, CCO07)
   ========================================== */

/** Staff list used across mocks */
export const STAFF = [
  "Sydney Hopson",
  "Ahmel J.DIAT",
  "Carlos A.",
  "Rosa M.DiamS",
  "Alicia W.DIAT",
  "Chris R.DIAT",
  "Christian L.DIAT",
  "Eric M.DIAM",
] as const;

/** Reusable site type for downstream consumers */
export type SiteCode = "FTY01" | "FTY02" | "ATL06" | "ATL07" | "ATL11" | "CCO06" | "CCO07";

/** ===================== TASKS =====================
 * Normalized for MyTasks Kanban:
 * - status: "open" | "in_progress" | "blocked" | "pending" | "completed"
 * - priority: "low" | "medium" | "high" | "critical"
 * - site: SiteCode
 */
export const mockTasks = [
  // Core / starter tasks
  { id: "t-001", title: "Rack Audit – FTY01 Aisle 4",       status: "in_progress", priority: "high",     assignee: "Ahmel J.DIAT",     site: "FTY01", dueAt: "2025-10-20" },
  { id: "t-002", title: "PPE Cabinet Restock – ATL06",       status: "open",        priority: "medium",   assignee: "Carlos A.",        site: "ATL06", dueAt: "2025-10-21" },
  { id: "t-003", title: "Label Verification – CCO07",        status: "completed",   priority: "low",      assignee: "Rosa M.DiamS",     site: "CCO07", dueAt: "2025-10-18" },
  { id: "t-004", title: "Decommission 2U Servers – ATL11",   status: "in_progress", priority: "critical", assignee: "Chris R.DIAT",     site: "ATL11", dueAt: "2025-10-19" },
  { id: "t-005", title: "ITAD Pallet Prep – FTY01",          status: "open",        priority: "low",      assignee: "Eric M.DIAM",      site: "FTY01", dueAt: "2025-10-22" },
  { id: "t-006", title: "Cable Bin Sort – ATL06 Dock B",     status: "in_progress", priority: "medium",   assignee: "Carlos A.",        site: "ATL06", dueAt: "2025-10-21" },

  // Expanded (with approvals, blocks, etc.)
  { id: "T-1001", title: "Pull 20x Cat6A for ATL06 Row C",           site: "ATL06", status: "open",        priority: "high",     assignee: "Ahmel J.DIAT",     dueAt: "2025-10-23" },
  { id: "T-1002", title: "Transfer 10x PDUs FTY01 → CCO07",          site: "FTY01", status: "in_progress", priority: "medium",   assignee: "Rosa M.DiamS",     dueAt: "2025-10-22" },
  { id: "T-1003", title: "RMA: 2x failed SSDs (batch 7712)",         site: "ATL11", status: "blocked",     priority: "high",     assignee: "Ahmel J.DIAT",     dueAt: "2025-10-19" },
  { id: "T-1004", title: "Audit cable shelf Z3 (count + relabel)",   site: "FTY01", status: "open",        priority: "low",      assignee: "Christian L.DIAT", dueAt: "2025-10-24" },
  { id: "T-1005", title: "Close ITAD shipment #9821",                site: "CCO06", status: "completed",   priority: "medium",   assignee: "Alicia W.DIAT",    dueAt: "2025-10-18" },
  { id: "T-1006", title: "Order: 30x LC-LC OM4 jumpers (approval)",  site: "FTY01", status: "pending",     priority: "medium",   assignee: "Rosa M.DiamS",     dueAt: "2025-10-21" },

  { id: "T-1011", title: "Prep 12x servers for imaging",             site: "FTY01", status: "open",        priority: "high",     assignee: "Rosa M.DiamS",     dueAt: "2025-10-22" },
  { id: "T-1012", title: "Transfer 24x SFP+ ATL06 → ATL11",          site: "ATL06", status: "in_progress", priority: "medium",   assignee: "Ahmel J.DIAT",     dueAt: "2025-10-21" },
  { id: "T-1013", title: "Cable clean-up Pod E (FTY01)",             site: "FTY01", status: "blocked",     priority: "low",      assignee: "Alicia W.DIAT",    dueAt: "2025-10-25" },
  { id: "T-1014", title: "Create pick list: CCO06 jumpers",          site: "CCO06", status: "open",        priority: "medium",   assignee: "Eric M.DIAM",      dueAt: "2025-10-22" },
  { id: "T-1015", title: "QC incoming pallet #4411",                 site: "FTY01", status: "completed",   priority: "medium",   assignee: "Eric M.DIAM",      dueAt: "2025-10-18" },
  { id: "T-1016", title: "Book LTL for 6x racks to CCO07",           site: "FTY01", status: "pending",     priority: "high",     assignee: "Eric M.DIAM",      dueAt: "2025-10-23" },
  { id: "T-1017", title: "Verify PDUs in ATL11 cage 3",              site: "ATL11", status: "open",        priority: "low",      assignee: "Chris R.DIAT",     dueAt: "2025-10-25" },
  { id: "T-1018", title: "Stage cage nuts & bolts kits",             site: "CCO07", status: "in_progress", priority: "low",      assignee: "Christian L.DIAT", dueAt: "2025-10-21" },
  { id: "T-1019", title: "RMA: 4x NICs link flap",                   site: "CCO06", status: "blocked",     priority: "high",     assignee: "Rosa M.DiamS",     dueAt: "2025-10-22" },
  { id: "T-1020", title: "Pick 40x LC-LC OM4 jumpers (ATL06)",       site: "ATL06", status: "open",        priority: "medium",   assignee: "Ahmel J.DIAT",     dueAt: "2025-10-21" },
  { id: "T-1021", title: "Prepare cage map PDF for FTY01",           site: "FTY01", status: "completed",   priority: "low",      assignee: "Eric M.DIAM",      dueAt: "2025-10-19" },
  { id: "T-1022", title: "Consolidate extra Cat6A reels",            site: "CCO06", status: "open",        priority: "low",      assignee: "Eric M.DIAM",      dueAt: "2025-10-25" },
  { id: "T-1023", title: "Mount 3x rails in ATL11 Pod A",            site: "ATL11", status: "in_progress", priority: "medium",   assignee: "Alicia W.DIAT",    dueAt: "2025-10-21" },
  { id: "T-1024", title: "Create transfer for spare optics",         site: "FTY01", status: "pending",     priority: "medium",   assignee: "Rosa M.DiamS",     dueAt: "2025-10-22" },
  { id: "T-1025", title: "Sweep & organize ATL06 aisle F",           site: "ATL06", status: "open",        priority: "low",      assignee: "Christian L.DIAT", dueAt: "2025-10-24" },

  // ATL07 / FTY02 focus adds
  { id: "T-1101", title: "FTY02 – Bin label refresh",                 site: "FTY02", status: "open",        priority: "low",      assignee: "Sydney Hopson",    dueAt: "2025-10-26" },
  { id: "T-1102", title: "ATL07 – Staging zone tape & cones",         site: "ATL07", status: "in_progress", priority: "medium",   assignee: "Carlos A.",        dueAt: "2025-10-22" },
  { id: "T-1103", title: "ATL07 – Safety kit audit",                  site: "ATL07", status: "pending",     priority: "medium",   assignee: "Rosa M.DiamS",     dueAt: "2025-10-24" },
  { id: "T-1104", title: "FTY02 – Label printer driver update",       site: "FTY02", status: "completed",   priority: "low",      assignee: "Chris R.DIAT",     dueAt: "2025-10-18" },
  { id: "T-1105", title: "FTY02 – Cage clean sweep",                  site: "FTY02", status: "blocked",     priority: "medium",   assignee: "Alicia W.DIAT",    dueAt: "2025-10-27" },
  { id: "T-1106", title: "CCO07 – Prep pallets for weekend inbound",  site: "CCO07", status: "open",        priority: "high",     assignee: "Eric M.DIAM",      dueAt: "2025-10-23" },
] as const;

/** ===================== DELIVERIES =====================
 * Notes:
 * - status values are intentionally varied (RECEIVED, IN_TRANSIT, SCHEDULED, ISSUE, STAGED, COMPLETED, DELAYED)
 *   Your page normalizer maps these to internal statuses.
 * - Carriers include UPS/FedEx/DHL/XPO/In-House/Other strings to showcase normalization.
 */
export const mockDeliveries = [
  // ATL06
  { id: "d-001", po: "PO-101425328", title: "OM4 Fiber Jumpers (24)",         site: "ATL06", status: "RECEIVED",   carrier: "UPS Ground",      weight: "17 lbs", tracking: "1Z-ATL06-328", eta: "2025-10-19 09:30" },
  { id: "d-002", po: "PO-101425334", title: "C19 to C20 Power Cables (50)",   site: "ATL06", status: "SCHEDULED",  carrier: "UPS Ground",      weight: "55 lbs", tracking: "1Z-ATL06-334", eta: "2025-10-21 09:00" },
  { id: "d-003", po: "PO-101425335", title: "WAV Safety Harness (4)",         site: "ATL06", status: "ISSUE",      carrier: "DHL Express",     weight: "12 lbs", tracking: "DHL-ATL06-335",eta: "2025-10-19 13:30", notes: "Outer carton torn; inspect contents" },
  { id: "d-004", po: "PO-101425350", title: "Misc. Hand Tools",               site: "ATL06", status: "COMPLETED",  carrier: "In-House",        weight: "22 lbs", tracking: "IH-ATL06-350", eta: "2025-10-15 10:00" },

  // ATL11
  { id: "d-010", po: "PO-101425337", title: "Label Printers (4)",             site: "ATL11", status: "RECEIVED",   carrier: "UPS Ground",      weight: "28 lbs", tracking: "1Z-ATL11-337", eta: "2025-10-18 11:40" },
  { id: "d-011", po: "PO-101425338", title: "QSFP28 100G SR4 (12)",           site: "ATL11", status: "SCHEDULED",  carrier: "XPO Logistics",   weight: "20 lbs", tracking: "XPO-ATL11-338", eta: "2025-10-22 10:30" },
  { id: "d-012", po: "PO-101425336", title: "Server Rails – Mixed (40)",      site: "ATL11", status: "IN_TRANSIT", carrier: "FedEx Freight",   weight: "76 lbs", tracking: "FDX-ATL11-336", eta: "2025-10-20 16:00" },
  { id: "d-013", po: "PO-101425360", title: "Cable Managers (10)",            site: "ATL11", status: "STAGED",     carrier: "In-House",        weight: "19 lbs", tracking: "IH-ATL11-360",  eta: "2025-10-17 15:10" },

  // ATL07
  { id: "d-020", po: "PO-101425371", title: "Safety Cones (12) + Tape",       site: "ATL07", status: "SCHEDULED",  carrier: "UPS Ground",      weight: "33 lbs", tracking: "1Z-ATL07-371", eta: "2025-10-22 08:30" },
  { id: "d-021", po: "PO-101425372", title: "Spare Shelves (4)",              site: "ATL07", status: "IN_TRANSIT", carrier: "FedEx Freight",   weight: "48 lbs", tracking: "FDX-ATL07-372", eta: "2025-10-20 13:20" },
  { id: "d-022", po: "PO-101425373", title: "Dock B Bollards (2)",            site: "ATL07", status: "DELAYED",    carrier: "Other – Vendor",  weight: "90 lbs", tracking: "OTH-ATL07-373", eta: "2025-10-21 11:00", notes: "Vendor reported truck issue" },

  // FTY01
  { id: "d-030", po: "PO-101425332", title: "Thermal Labels (2x1) – 10 rolls",site: "FTY01", status: "RECEIVED",   carrier: "FedEx Freight",   weight: "90 lbs", tracking: "FDX-FTY01-332", eta: "2025-10-19 08:45" },
  { id: "d-031", po: "PO-101425329", title: "Rack Rails (20)",                 site: "FTY01", status: "IN_TRANSIT", carrier: "FedEx Freight",   weight: "42 lbs", tracking: "FDX-FTY01-329", eta: "2025-10-19 14:00" },
  { id: "d-032", po: "PO-101425347", title: "Thermal Ribbon Cartridges (12)",  site: "FTY01", status: "RECEIVED",   carrier: "UPS Ground",      weight: "11 lbs", tracking: "1Z-FTY01-347",  eta: "2025-10-18 16:00" },
  { id: "d-033", po: "PO-101425351", title: "Printer Stand (2)",               site: "FTY01", status: "STAGED",     carrier: "FedEx Freight",   weight: "48 lbs", tracking: "FDX-FTY01-351", eta: "2025-10-17 08:20" },

  // FTY02
  { id: "d-040", po: "PO-101425380", title: "Label Printer Media (bulk)",      site: "FTY02", status: "SCHEDULED",  carrier: "UPS Ground",      weight: "20 lbs", tracking: "1Z-FTY02-380",  eta: "2025-10-23 09:30" },
  { id: "d-041", po: "PO-101425381", title: "Anti-static Mats (6)",            site: "FTY02", status: "IN_TRANSIT", carrier: "DHL Express",     weight: "25 lbs", tracking: "DHL-FTY02-381", eta: "2025-10-20 12:45" },
  { id: "d-042", po: "PO-101425382", title: "Battery Backup – parts",          site: "FTY02", status: "RECEIVED",   carrier: "UPS Ground",      weight: "38 lbs", tracking: "1Z-FTY02-382",  eta: "2025-10-18 10:40" },

  // CCO06
  { id: "d-050", po: "PO-101425343", title: "Floor Tile Lifters (2)",          site: "CCO06", status: "RECEIVED",   carrier: "UPS Ground",      weight: "18 lbs", tracking: "1Z-CCO06-343",  eta: "2025-10-19 10:10" },
  { id: "d-051", po: "PO-101425390", title: "Patch Panels (8)",                site: "CCO06", status: "IN_TRANSIT", carrier: "XPO Logistics",   weight: "30 lbs", tracking: "XPO-CCO06-390", eta: "2025-10-20 15:40" },
  { id: "d-052", po: "PO-101425391", title: "Zipties (bulk, 10k)",             site: "CCO06", status: "ISSUE",      carrier: "DHL Express",     weight: "32 lbs", tracking: "DHL-CCO06-391", eta: "2025-10-20 14:30", notes: "Short count reported by dock" },

  // CCO07
  { id: "d-060", po: "PO-101425344", title: "Transit Van Cargo Net",           site: "CCO07", status: "IN_TRANSIT", carrier: "FedEx Freight",   weight: "9 lbs",  tracking: "FDX-CCO07-344", eta: "2025-10-19 12:45" },
  { id: "d-061", po: "PO-101425392", title: "Cat6A Reels (3)",                 site: "CCO07", status: "SCHEDULED",  carrier: "XPO Logistics",   weight: "210 lbs",tracking: "XPO-CCO07-392", eta: "2025-10-23 08:00" },
  { id: "d-062", po: "PO-101425393", title: "Gloves – Medium (200ct)",         site: "CCO07", status: "RECEIVED",   carrier: "UPS Ground",      weight: "26 lbs", tracking: "1Z-CCO07-393",  eta: "2025-10-19 09:30" },
] as const;

/** ===================== STORAGE ===================== */
export const mockStorage = [
  { site: "ATL06", totalSlots: 350, usedSlots: 278 },
  { site: "ATL07", totalSlots: 180, usedSlots: 95 },
  { site: "ATL11", totalSlots: 300, usedSlots: 262 },
  { site: "CCO06", totalSlots: 520, usedSlots: 334 },
  { site: "CCO07", totalSlots: 460, usedSlots: 241 },
  { site: "FTY01", totalSlots: 400, usedSlots: 312 },
  { site: "FTY02", totalSlots: 250, usedSlots: 198 },
] as const;

/** ===================== SLA RISK ===================== */
export const mockSlaRisk = {
  tasksAtRisk: 5,
  deliveriesAtRisk: 3,
  notes: [
    "Rack audit overdue 6 hrs – FTY01",
    "Inbound PO-101425382 damaged – FTY02",
    "Compliance audit pending – ATL06",
    "Glove restock lag – ATL06 PPE cabinet",
    "Vendor delay — ATL07 bollards",
  ],
} as const;

/** ===================== EVENTS ===================== */
export const mockEvents = [
  { title: "Shift A Start – FTY01", when: "Today 7:00 AM" },
  { title: "ATL06 Inbound Offload", when: "Today 10:30 AM" },
  { title: "Safety Walk – Rosa", when: "Today 2:00 PM" },
  { title: "Fleet Maintenance Window", when: "Tomorrow 9:00 AM" },
  { title: "Quarterly Audit – ATL11", when: "Tomorrow 3:30 PM" },
  { title: "Weekend Data Wipe – CCO07", when: "Saturday 8:00 AM" },
] as const;

/** ===================== ANNOUNCEMENTS ===================== */
export const mockAnnouncements = [
  { id: 1,  title: "New SOP-12 disposal update uploaded to SharePoint – review by 10/28",                                            type: "info" },
  { id: 2,  title: "ATL06 PPE cabinet restock delayed – expected 10/29; temporary gear at Dock B",                                   type: "warning" },
  { id: 3,  title: "FTY01 inbound lane shift – contractors setting up new racking through Thursday",                                  type: "info" },
  { id: 4,  title: "CCO07 secure cage closed for shredding cycle 3 – access restricted until 3:00 PM",                                type: "warning" },
  { id: 5,  title: "New safety audit templates available in Teams folder /SOP/AuditTools",                                            type: "info" },
  { id: 6,  title: "CCO06 dock maintenance 10/26 07:00–11:00 – plan inbound accordingly",                                             type: "warning" },
  { id: 7,  title: "New recycling vendor pilot next week – pallet tagging now mandatory",                                              type: "info" },
  { id: 8,  title: "ATL11 network closet upgrade Saturday 10/27 – intermittent access expected",                                      type: "warning" },
  { id: 9,  title: "FTY02 fire suppression test completed – no action required",                                                       type: "info" },
  { id: 10, title: "All forklift operators must complete the new safety refresh module by 11/05",                                     type: "warning" },
  { id: 11, title: "CCO06 receiving backlog cleared – standard inbound process resumed",                                               type: "info" },
  { id: 12, title: "RMA shipping labels updated – use 'RMA-24B' template moving forward",                                             type: "info" },
  { id: 13, title: "Temporary traffic cones placed around CCO07 staging zone – proceed with caution",                                  type: "warning" },
  { id: 14, title: "FIRM Dashboard maintenance Sunday 04:00–04:30 – expect brief downtime",                                           type: "info" },
  { id: 15, title: "Site power test planned for ATL07 build zone on Friday – do not leave equipment plugged in",                      type: "warning" },
] as const;

/** ===================== LOW STOCK ===================== */
export const mockLowStock = [
  { sku: "CAB-001",        name: "Fiber Patch Cables (3 m)",           qty: 14,  min: 25 },
  { sku: "PPE-GLOVES-M",   name: "Safety Gloves – Medium",             qty: 40,  min: 60 },
  { sku: "LBL-002",        name: "Thermal Labels",                     qty: 120, min: 200 },
  { sku: "ZIP-TIES",       name: "Cable Zip Ties (Black, 100ct)",      qty: 45,  min: 80 },
  { sku: "CLEAN-01",       name: "Antistatic Wipes",                   qty: 30,  min: 50 },
] as const;

/** ===================== COMPLIANCE ===================== */
export const mockCompliance = [
  { title: "ATL06 Fire Suppression Test",     due: "2025-10-22" },
  { title: "FTY01 RMA Disposal Audit",        due: "2025-10-25" },
  { title: "CCO07 Safety Gear Check",         due: "2025-10-24" },
  { title: "ATL11 Badge Audit",               due: "2025-10-26" },
  { title: "FTY02 Eye Wash Station Check",    due: "2025-10-27" },
] as const;

/** ===================== FLEET ===================== */
export const mockFleet = [
  { tag: "MSFT-GEO-FTY-01", dueDate: "2025-10-24", dueInMiles: 300 },
  { tag: "MSFT-ATL-06-02",  dueDate: "2025-10-27", dueInMiles: 180 },
  { tag: "MSFT-ATL-11-03",  dueDate: "2025-10-29", dueInMiles: 420 },
  { tag: "MSFT-ATL-07-01",  dueDate: "2025-11-01", dueInMiles: 150 },
  { tag: "MSFT-CCO-06-01",  dueDate: "2025-11-03", dueInMiles: 220 },
] as const;

/** ===================== KPIs ===================== */
export const mockKpis = [
  { label: "Active Tasks",        value: 28,  trend: 8  }, // count (spark)
  { label: "Deliveries Today",    value: 11,  trend: 2  }, // count (spark)
  { label: "Storage Utilization", value: 79,  trend: 4  }, // % (ring)
  { label: "SLA Compliance",      value: 96,  trend: -1 }, // % (ring)
  { label: "Fleet Readiness",     value: 91,  trend: 3  }, // % (ring)
  { label: "Safety Incidents",    value: 0,   trend: 0  }, // count (spark)
  { label: "Audit Completion",    value: 88,  trend: 5  }, // % (ring)
  { label: "PPE Inventory Level", value: 72,  trend: -6 }, // % (ring)
  { label: "ITAD Throughput",     value: 312, trend: 17 }, // count (spark)
  { label: "Team Availability",    value: 94, trend: 2  }, // % (ring)
] as const;

/** ===================== SKU AVAILABILITY (by site) ===================== */
export type AvailabilityMap = Partial<Record<SiteCode, number>>;
export type RequestMap      = Partial<Record<SiteCode, number>>;

export type SkuAvailability = {
  sku: string;
  name: string;
  min: number;             // global safety minimum (reorder floor)
  onHand: AvailabilityMap; // stock by site
  requests: RequestMap;    // open picks / demand by site
};

export const mockSkuAvailability: readonly SkuAvailability[] = [
  {
    sku: "CAB-OM4-LC-3M",
    name: "OM4 Fiber Patch Cable LC–LC (3 m)",
    min: 60,
    onHand:  { FTY01: 40, ATL06: 18, ATL11: 12, CCO07: 6 },
    requests:{ ATL11: 24, ATL06: 22 },
  },
  {
    sku: "CAB-OM4-LC-5M",
    name: "OM4 Fiber Patch Cable LC–LC (5 m)",
    min: 40,
    onHand:  { FTY02: 30, ATL06: 14, CCO06: 10 },
    requests:{ ATL11: 16, CCO07: 8 },
  },
  {
    sku: "SFP+10G-SR",
    name: "10G SFP+ SR Optics",
    min: 50,
    onHand:  { FTY01: 22, ATL06: 8, ATL11: 5, CCO06: 12 },
    requests:{ ATL11: 18, ATL07: 10 },
  },
  {
    sku: "QSFP28-100G-SR4",
    name: "100G QSFP28 SR4 Optics",
    min: 24,
    onHand:  { FTY01: 12, ATL06: 8, CCO06: 6 },
    requests:{ ATL11: 10, CCO07: 8 },
  },
  {
    sku: "PDU-C19-6FT",
    name: "C19 to C20 Power Cable (6 ft)",
    min: 80,
    onHand:  { FTY01: 40, ATL06: 20, ATL11: 30, CCO07: 18, CCO06: 12 },
    requests:{ ATL11: 22, ATL07: 16 },
  },
  {
    sku: "LBL-THERMAL-2x1",
    name: "Thermal Labels (2\" x 1\")",
    min: 200,
    onHand:  { FTY01: 180, ATL06: 120, ATL11: 90 },
    requests:{ ATL06: 80 },
  },
] as const;
