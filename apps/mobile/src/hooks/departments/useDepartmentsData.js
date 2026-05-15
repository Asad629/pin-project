import { departmentKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { getDepartments } from "services";

const useDepartmentsData = () => {
  const baseQuery = useQuery({
    queryKey: departmentKeys.all(),
    queryFn: getDepartments,
    staleTime: 15 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

  // Sort departments alphabetically by name
  const sortedData = useMemo(() => {
    if (!baseQuery.data) return null;
    return [...baseQuery.data].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
    );
  }, [baseQuery.data]);

  const findDepartmentById = (departmentId) => {
    if (!sortedData) return null;
    return sortedData.find((dept) => dept.id === departmentId) || null;
  };

  return {
    ...baseQuery,
    data: sortedData,
    findDepartmentById,
  };
};

export default useDepartmentsData;
