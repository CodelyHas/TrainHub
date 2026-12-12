import { describe, it, expect, beforeAll } from "vitest";
import bcrypt from "bcrypt";
import { encryptNationalId, decryptNationalId } from "../utils/encryptions";
import process from "node:process";

describe("Backend Non-Functional Performance & Security Tests", () => {
  beforeAll(() => {
    process.env.ENCRYPTION_KEY =
      "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
  });

  it("encrypts and decrypts 1,000 National IDs under 250ms (throughput)", () => {
    const start = performance.now();

    for (let i = 0; i < 1000; i++) {
      const id = `110523${String(i).padStart(4, "0")}`;
      const encrypted = encryptNationalId(id);
      const decrypted = decryptNationalId(encrypted);
      expect(decrypted).toBe(id);
    }

    const duration = performance.now() - start;
    expect(duration).toBeLessThan(250);
  });

  it("hashes and verifies a staff password with bcrypt within 500ms", async () => {
    const start = performance.now();

    const hash = await bcrypt.hash("Admin123!", 10);
    const isValid = await bcrypt.compare("Admin123!", hash);

    const duration = performance.now() - start;
    expect(isValid).toBe(true);
    expect(duration).toBeLessThan(500);
  });
});