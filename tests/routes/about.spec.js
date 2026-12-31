/* ============================================================================
 * Suite de la ruta #about: presentación, tiles de estadísticas (js/stats.js)
 * y pila técnica.
 * ==========================================================================*/
import { test, expect } from "@playwright/test";
import { openView, trackPageErrors } from "../helpers/site.js";

test.describe("Ruta #about", () => {
  test("muestra la vista About con la presentación y la pila técnica", async ({ page }) => {
    await openView(page, "about");

    await expect(page.getByRole("heading", { level: 2 }).first()).toContainText(
      "Indie dev & Subnautica modder"
    );

    await expect(page.getByText("Now", { exact: true })).toBeVisible();
    await expect(page.getByText("Tech Stack")).toBeVisible();

    const stack = page.locator(".about-stack .stack-item");
    expect(await stack.count()).toBeGreaterThanOrEqual(8);
  });

  test("el logo y el retrato usan el SVG del avatar", async ({ page }) => {
    await openView(page, "about");

    const logo = page.locator(".logo-img");
    await expect(logo).toHaveAttribute("src", "img/portfolio/jimmy.svg");
    await expect(logo).toHaveAttribute("alt", "");
    await expect
      .poll(() => logo.evaluate((img) => img.complete && img.naturalWidth > 0))
      .toBe(true);

    const portrait = page.locator(".about-portrait img");
    await expect(portrait).toHaveAttribute("src", "img/portfolio/pulpo.svg");
    await expect(portrait).toHaveAttribute("alt", /.+/);
    await expect
      .poll(() => portrait.evaluate((img) => img.complete && img.naturalWidth > 0))
      .toBe(true);
  });

  test("los tiles de estadísticas muestran cifras", async ({ page }) => {
    await openView(page, "about");

    /* El total vive en stats.json (renderAboutStats); sin datos queda el
       respaldo estático del HTML. En ambos casos debe haber un número. */
    await expect(page.locator("#about-dl")).toHaveText(/^\d[\d,]*$/);
    await expect(page.locator("#about-mods")).toHaveText(/^\d+$/);

    /* Estado de la carga de estadísticas presente y announced (role=status). */
    const status = page.locator("#view-about [data-stats-status]");
    await expect(status).toHaveAttribute("role", "status");
    await expect(status).toHaveAttribute("data-state", /ready|stale|error/);
  });

  test("la vista carga sin errores de JavaScript ni de consola locales", async ({ page }) => {
    const errors = trackPageErrors(page);
    await openView(page, "about");
    await expect(page.getByText("Tech Stack")).toBeVisible();
    expect(errors, errors.join("\n")).toEqual([]);
  });
});
