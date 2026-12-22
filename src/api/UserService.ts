import { APIResponse } from "@playwright/test";
import { routes } from "../config/env";
import { ApiClient } from "./ApiClient";

/** Admin > User Management endpoints. */
export class UserService {
  constructor(private readonly client: ApiClient) {}

  list(limit: number): Promise<APIResponse> {
    return this.client.get(routes.api.users, { limit, offset: 0 });
  }

  searchByUsername(username: string): Promise<APIResponse> {
    return this.client.get(routes.api.users, { username });
  }

  getById(id: number): Promise<APIResponse> {
    return this.client.get(routes.api.user(id));
  }
}
