import seriesRouter from "./series";

export default seriesRouter;

export {
  DAY_NAMES,
  DEFAULT_HOURLY_END,
  DEFAULT_HOURLY_START,
  advanceByFrequency,
  advanceHourlyOccurrence,
  advanceToNextOccurrence,
  calculateDueDateTime,
  calculateEndDateFromOccurrences,
  calculateNextHourlyOccurrence,
  calculateNextOccurrence,
  calculateProjectedOccurrences,
  getRecurrenceFromPin,
} from "./calculations";
export type { AdvanceResult } from "./calculations";

export {
  getAnchorDay,
  isMonthlyAnchored,
  parseISOToMidnight,
} from "./date-helpers";

export { createRecurrence } from "./template";
export type { TemplateData } from "./template";

export {
  createFirstRecurringChild,
  createRecurringChildPin,
  setupRecurringChildFollowers,
} from "./child";
export type { RecurringChildPinData } from "./child";

export {
  cancelInstance,
  cloneSeriesByRecurrenceId,
  endSeries,
  getLatestChild,
  pauseSeries,
  resumeSeries,
  setRecurrenceGroup,
  updateSchedule,
} from "./operations";

export {
  buildInstanceFilterWhere,
  calculateInstanceCounts,
  getSeriesInstances,
} from "./instances";

export {
  getSeriesDetails,
  getSeriesTimeline,
  listSeries,
  updateSeriesFollowers,
  updateSeriesTemplate,
} from "./series-management";
