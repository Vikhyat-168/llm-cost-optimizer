import { expect, test } from "vitest";
import { monthlyCost } from "./cost";

test("applies prices per million tokens", () => {
  expect(monthlyCost(1000, 1000, 500, 2, 10)).toBe(7);
});