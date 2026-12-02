import { useCallback, useEffect, useState } from "react";
import type { PageMeta, TaskListQuery } from "../models/api.types";
import type { RequestStatus } from "../models/request-status.type";
import type { Task } from "../models/task.interface";
import { getHttpErrorMessage, isAbortError } from "../services/http.service";
import { listTasks } from "../services/task.api.service";
interface TaskListState {
  tasks: Task[];
  meta: PageMeta;
  status: RequestStatus;
  errorMessage: string;
  queryKey: string;
}
const EMPTY_META: PageMeta = {
  page: 1,
  limit: 5,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};
export function useTaskList(query: TaskListQuery, accessToken: string | null) {
  const { page, limit, search, status: statusFilter, sortBy, order } = query;
  const [state, setState] = useState<TaskListState>({
    tasks: [],
    meta: { ...EMPTY_META, page, limit },
    status: "idle",
    errorMessage: "",
    queryKey: "",
  });
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);
  const queryKey = JSON.stringify([
    accessToken,
    page,
    limit,
    search,
    statusFilter,
    sortBy,
    order,
    reloadKey,
  ]);
  useEffect(() => {
    if (!accessToken) {
      return;
    }
    const token = accessToken;
    const controller = new AbortController();
    async function load(): Promise<void> {
      try {
        const response = await listTasks(
          {
            page,
            limit,
            search,
            status: statusFilter,
            sortBy,
            order,
          },
          token,
          controller.signal,
        );
        setState({
          tasks: response.data,
          meta: response.meta,
          status: response.data.length === 0 ? "empty" : "success",
          errorMessage: "",
          queryKey,
        });
      } catch (error) {
        if (isAbortError(error)) {
          return;
        }
        setState({
          tasks: [],
          meta: { ...EMPTY_META, page, limit },
          status: "error",
          errorMessage: getHttpErrorMessage(error),
          queryKey,
        });
      }
    }
    void load();
    return () => controller.abort();
  }, [
    accessToken,
    queryKey,
    page,
    limit,
    search,
    statusFilter,
    sortBy,
    order,
    reloadKey,
  ]);
  if (!accessToken) {
    return {
      tasks: [],
      meta: { ...EMPTY_META, page, limit },
      status: "idle" as const,
      errorMessage: "",
      reload,
    };
  }
  if (state.queryKey !== queryKey) {
    return {
      tasks: [],
      meta: { ...EMPTY_META, page, limit },
      status: "loading" as const,
      errorMessage: "",
      reload,
    };
  }
  return { ...state, reload };
}
