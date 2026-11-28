import { expect, test } from "@playwright/test"

test("the demo desk uploads, indexes, searches and deletes a document", async ({ page }) => {
  const pageErrors = []
  page.on("pageerror", (error) => pageErrors.push(error.message))

  await page.goto("/")
  await page.getByRole("button", { name: /open the demo desk/i }).click()

  const libraryLink = page.getByRole("link", { name: /private source library/i })
  await expect(libraryLink).toBeVisible()
  await libraryLink.click()

  await expect(page.getByRole("heading", { name: /your library, cited/i })).toBeVisible()

  await page.getByLabel("Title").fill("Refund policy")
  await page.getByLabel("Content").fill(
    "Refund window is 14 days from purchase. Refunds return to the original payment method. Support replies within four business hours.",
  )
  await page.getByRole("button", { name: /upload and index/i }).click()

  await expect(page.getByRole("status")).toContainText("Indexed and ready.", { timeout: 30_000 })
  await expect(page.getByRole("heading", { name: /documents \(1\)/i })).toBeVisible()
  await expect(page.locator(".library-list")).toContainText("Refund policy")

  await page.getByLabel("Search the library").fill("refund window")
  await page.getByRole("button", { name: /^search$/i }).click()
  await expect(page.locator(".library-results")).toContainText("14 days")
  await expect(page.locator(".library-results")).toContainText("Refund policy")

  await page.getByRole("button", { name: /delete refund policy/i }).click()
  await expect(page.getByRole("heading", { name: /documents \(0\)/i })).toBeVisible()
  await expect(page.locator(".library-empty")).toContainText("No documents yet")

  expect(pageErrors).toEqual([])
})
