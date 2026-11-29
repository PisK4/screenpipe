// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
import { describe, expect, it } from "vitest";
import { pickPipeAgent } from "@/lib/utils/pick-pipe-agent";

describe("Pipe 安装不得继承退役套餐策略", () => {
  it("保留用户自带 Provider 的明确模型选择", () => {
    const agent = { id: "pipes", provider: "custom", model: "customer-pro", defaultAgent: true };
    expect(pickPipeAgent([agent])).toEqual(agent);
  });
  it("跳过迁移保留的 hosted agent，选择有效自带 Provider", () => {
    const retired = { id: "pipes", provider: "screenpipe-cloud", model: "auto", defaultAgent: false };
    const agent = { id: "own", provider: "custom", model: "customer-model", defaultAgent: true };
    expect(pickPipeAgent([retired, agent])).toEqual(agent);
  });
});
