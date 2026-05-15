import { api } from "@/lib/api";
import type {
  RecurringSeries,
  SeriesInstancesResponse,
  SeriesListFilters,
  SeriesListResponse,
  SeriesTimelineFilters,
  TimelineResponse,
} from "@pin/contracts/entities";
import type {
  CloneSeriesRequest,
  DeleteSeriesRequest,
  EndSeriesRequest,
  SeriesInstanceFilter,
  SetRecurrenceGroupRequest,
  UpdateSeriesScheduleRequest,
  UpdateSeriesTemplateRequest,
} from "@pin/contracts/series";

export const seriesService = {
  async getSeriesList(filters: SeriesListFilters) {
    const params = new URLSearchParams();
    if (filters.status) params.set("status", filters.status);
    if (filters.frequency) params.set("frequency", filters.frequency);
    if (filters.departmentId) params.set("departmentId", filters.departmentId);
    if (filters.search) params.set("search", filters.search);
    if (filters.limit !== undefined) params.set("limit", String(filters.limit));
    if (filters.offset !== undefined)
      params.set("offset", String(filters.offset));
    const qs = params.toString();
    return api.get<SeriesListResponse>(`/series${qs ? `?${qs}` : ""}`);
  },

  async getSeriesTimeline(filters: SeriesTimelineFilters) {
    const params = new URLSearchParams();
    if (filters.frequency) params.set("frequency", filters.frequency);
    if (filters.departmentId) params.set("departmentId", filters.departmentId);
    const qs = params.toString();
    return api.get<TimelineResponse>(`/series/timeline${qs ? `?${qs}` : ""}`);
  },

  async getSeriesDetails(recurrenceId: string) {
    return api.get<{ data: RecurringSeries }>(`/series/${recurrenceId}`);
  },

  async getSeriesInstances(
    recurrenceId: string,
    filter: SeriesInstanceFilter,
    limit: number,
  ) {
    const params = new URLSearchParams({ filter, limit: String(limit) });
    return api.get<{ data: SeriesInstancesResponse }>(
      `/series/${recurrenceId}/instances?${params.toString()}`,
    );
  },

  async pauseSeries(recurrenceId: string) {
    return api.post(`/series/${recurrenceId}/pause`, {});
  },

  async resumeSeries(recurrenceId: string) {
    return api.post(`/series/${recurrenceId}/resume`, {});
  },

  async endSeries(recurrenceId: string, body: EndSeriesRequest) {
    return api.post(`/series/${recurrenceId}/end`, body);
  },

  async updateSeriesSchedule(
    recurrenceId: string,
    body: UpdateSeriesScheduleRequest,
  ) {
    return api.post(`/series/${recurrenceId}/update-schedule`, body);
  },

  async cloneSeries(recurrenceId: string, body: CloneSeriesRequest) {
    return api.post<{ data: { id: string } }>(
      `/series/${recurrenceId}/clone`,
      body,
    );
  },

  async updateSeriesTemplate(
    recurrenceId: string,
    body: UpdateSeriesTemplateRequest,
  ) {
    return api.put(`/series/${recurrenceId}`, body);
  },

  async updateSeriesFollowers(recurrenceId: string, followerIds: string[]) {
    return api.put(`/series/${recurrenceId}/followers`, { followerIds });
  },

  async deleteSeries(recurrenceId: string, body: DeleteSeriesRequest) {
    return api.post(`/series/${recurrenceId}/delete`, body);
  },

  async setSeriesGroup(recurrenceId: string, groupId: string | null) {
    const body: SetRecurrenceGroupRequest = { groupId };
    return api.put(`/series/${recurrenceId}/group`, body);
  },
};
