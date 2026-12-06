import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("CLI", () => {
  it("--listar mostra os três baralhos", () => {
    const out = execFileSync("npx", ["tsx", "src/cli/leitura.ts", "--listar"], { encoding: "utf8" });
    expect(out).toContain("maria-padilha");
    expect(out).toContain("lenormand");
    expect(out).toContain("marselha");
  });
});
