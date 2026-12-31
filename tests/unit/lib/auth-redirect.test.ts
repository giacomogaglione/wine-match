import { safeNext, signInHref } from "@/lib/auth/redirect"
import { describe, expect, it } from "vitest"

describe("safeNext", () => {
  it("keeps paths on this site", () => {
    expect(safeNext("/wines/barolo?x=1")).toBe("/wines/barolo?x=1")
  })

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "/auth/sign-in",
    undefined,
    ["/a", "/b"],
  ])("falls back for %s", (next) => {
    expect(safeNext(next)).toBe("/account")
  })
})

describe("signInHref", () => {
  it("returns to the given page", () => {
    expect(signInHref("/wines/barolo")).toBe(
      "/auth/sign-in?next=%2Fwines%2Fbarolo"
    )
  })

  it("has no return path from the sign-in pages themselves", () => {
    expect(signInHref("/auth/sign-up")).toBe("/auth/sign-in")
  })
})
