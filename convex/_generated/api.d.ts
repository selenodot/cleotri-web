/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as access from "../access.js";
import type * as apiKeys from "../apiKeys.js";
import type * as auth from "../auth.js";
import type * as checklists from "../checklists.js";
import type * as http from "../http.js";
import type * as keyHash from "../keyHash.js";
import type * as profiles from "../profiles.js";
import type * as roles from "../roles.js";
import type * as teamMaking from "../teamMaking.js";
import type * as whitelists from "../whitelists.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  access: typeof access;
  apiKeys: typeof apiKeys;
  auth: typeof auth;
  checklists: typeof checklists;
  http: typeof http;
  keyHash: typeof keyHash;
  profiles: typeof profiles;
  roles: typeof roles;
  teamMaking: typeof teamMaking;
  whitelists: typeof whitelists;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  betterAuth: import("@convex-dev/better-auth/_generated/component.js").ComponentApi<"betterAuth">;
};
