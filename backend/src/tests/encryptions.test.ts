import { describe, it, expect, beforeAll } from "vitest";
import { encryptNationalId, decryptNationalId } from "../utils/encryptions";
import process from "node:process";

describe("National ID Encryption & Decryption (White-Box / Functional)", () => {
  beforeAll(() => {
    process.env.ENCRYPTION_KEY =
      "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
  });

  it("returns plain-text National ID unchanged when not encrypted", () => {
    expect(decryptNationalId("1105230963")).toBe("1105230963");
  });

  it("encrypts and decrypts a 3-part AES-256-GCM payload accurately", () => {
    const encrypted = encryptNationalId("1105230963");
    expect(encrypted.split(":")).toHaveLength(3);
    expect(decryptNationalId(encrypted)).toBe("1105230963");
  });
});