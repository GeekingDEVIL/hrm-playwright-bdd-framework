import { APIResponse } from "@playwright/test";
import { routes } from "../config/env";
import { EmployeeData } from "../utils/dataGenerator";
import { ApiClient } from "./ApiClient";

export interface EmployeeResource {
  empNumber: number;
  employeeId: string | null;
  firstName: string;
  middleName: string | null;
  lastName: string;
}

/** Business-level wrapper over the PIM employee endpoints. */
export class EmployeeService {
  constructor(private readonly client: ApiClient) {}

  list(limit: number, offset = 0): Promise<APIResponse> {
    return this.client.get(routes.api.employees, {
      limit,
      offset,
      includeEmployees: "onlyCurrent",
      sortField: "employee.firstName",
      sortOrder: "ASC",
    });
  }

  searchByEmployeeId(employeeId: string): Promise<APIResponse> {
    return this.client.get(routes.api.employees, { employeeId, includeEmployees: "onlyCurrent" });
  }

  create(employee: EmployeeData): Promise<APIResponse> {
    return this.client.post(routes.api.employees, employee);
  }

  getByEmpNumber(empNumber: number): Promise<APIResponse> {
    return this.client.get(routes.api.employee(empNumber));
  }

  updatePersonalDetails(empNumber: number, employee: EmployeeData): Promise<APIResponse> {
    return this.client.put(routes.api.personalDetails(empNumber), employee);
  }

  delete(empNumbers: number[]): Promise<APIResponse> {
    return this.client.delete(routes.api.employees, { ids: empNumbers });
  }
}
