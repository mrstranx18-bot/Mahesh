import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Check and update overdue maintenance bills daily at 9am IST (3:30 UTC)
crons.daily(
  "update-overdue-maintenance",
  { hourUTC: 3, minuteUTC: 30 },
  internal.maintenance.updateOverdueStatus,
  {},
);

export default crons;
