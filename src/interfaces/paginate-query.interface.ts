import { tags } from "typia";

export interface INestiaPaginateQuery<T = any> {
  /**
   * Page number. Must be >= 1.
   * @type int
   * @default 1
   */
  page?: number & tags.Minimum<1>;

  /**
   * Number of entries per page.
   * @type int
   * @default 10
   */
  limit?: number & tags.Minimum<1>;

  /**
   * Sorting rules.
   * Format: ["column:ASC", "column:DESC"]
   * @example ["createdAt:DESC", "lastName:ASC"]
   */
  sortBy?: string[];

  /**
   * Text for a global search across specified fields.
   */
  search?: string;

  /**
   * A list of fields to be searched.
   * @example ["firstName", "lastName", "email"]
   */
  searchBy?: string[];

  /**
   * Filter target.
   * Key is column name, value is string or array of strings.
   * @example { "role": "MANAGER", "status": ["ACTIVE", "PENDING"] }
   */
  filter?: { [K in keyof T]?: string | string[] | null } | Record<string, any>;

  /**
   * A list of fields to return (SELECT).
   */
  select?: string[];

  /**
   * Whether to include records marked as deleted (Soft Delete).
   * @default false
   */
  withDeleted?: boolean;

  /**
   * Internal path of the request for link generation.
   * Typically filled by the interceptor or helper.
   */
  path?: string;
}
