import { describe, expect, it } from "vitest";
import { can, canManageRole, isRole, ROLES, type Permission, type Role } from "./roles";

const roles = Object.keys(ROLES) as Role[];
const allowed = (permission: Permission) => roles.filter((role) => can(role, permission));

describe("permissions", () => {
  it("gives each permission to the expected roles only", () => {
    expect(allowed("count")).toEqual(["counter", "quartermaster", "admin", "system_admin"]);
    expect(allowed("orders")).toEqual(["quartermaster", "admin", "system_admin"]);
    expect(allowed("items")).toEqual(["admin", "system_admin"]);
    expect(allowed("people")).toEqual(["admin", "system_admin"]);
    expect(allowed("admins")).toEqual(["system_admin"]);
  });

  it("lets only a System Admin manage admin roles", () => {
    expect(canManageRole("admin", "quartermaster")).toBe(true);
    expect(canManageRole("admin", "admin")).toBe(false);
    expect(canManageRole("admin", "system_admin")).toBe(false);
    expect(canManageRole("system_admin", "system_admin")).toBe(true);
    expect(canManageRole("quartermaster", "viewer")).toBe(false);
  });

  it("rejects role names that are not roles", () => {
    expect(isRole("admin")).toBe(true);
    expect(isRole("owner")).toBe(false);
    expect(isRole("toString")).toBe(false);
  });
});
