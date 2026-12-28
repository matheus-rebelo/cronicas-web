import { describe, expect, it } from "vitest";
import { classifyPlayerSaveError } from "./player-save-error";

describe("sanitized player save diagnostics", () => {
  it("distinguishes authorization, missing RPC, rejected values, and runtime failures", () => {
    expect(classifyPlayerSaveError({ code: "42501", status: 403, message: "permission denied for private row" })).toMatchObject({
      category: "database-permission-denied", errorCode: "42501", httpStatus: 403,
    });
    expect(classifyPlayerSaveError({ code: "PGRST202", message: "function save_character_bundle does not exist" }).category).toBe("database-rpc-unavailable");
    expect(classifyPlayerSaveError({ code: "22P02", status: 400, message: "invalid numeric input" }).category).toBe("database-value-rejected");
    expect(classifyPlayerSaveError(new TypeError("network unreachable")).category).toBe("network-or-runtime");
  });

  it("does not include raw database messages or submitted values in loggable details", () => {
    const result = classifyPlayerSaveError({
      code: "22023",
      status: 400,
      message: "private notes belonging to player@example.test were rejected",
    });
    expect(result.category).toBe("database-value-rejected");
    expect(result.technicalMessage).not.toContain("player@example.test");
    expect(result.technicalMessage).not.toContain("private notes");
  });
});
