/** Minimal response contracts checked by the API steps (top-level keys + per-item field types). */
export interface SimpleSchema {
  required: string[];
  item: Record<string, Array<"string" | "number" | "boolean" | "object" | "null">>;
}

export const schemas: Record<string, SimpleSchema> = {
  "employee-list": {
    required: ["data", "meta", "rels"],
    item: {
      empNumber: ["number"],
      firstName: ["string"],
      lastName: ["string"],
      middleName: ["string", "null"],
      employeeId: ["string", "null"],
      terminationId: ["number", "null"],
      supervisors: ["object"],
    },
  },
  "user-list": {
    required: ["data", "meta"],
    item: {
      id: ["number"],
      userName: ["string"],
      status: ["boolean"],
      deleted: ["boolean"],
      userRole: ["object"],
      employee: ["object", "null"],
    },
  },
};
