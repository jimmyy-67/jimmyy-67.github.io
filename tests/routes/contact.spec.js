/* ============================================================================
 * Suite de la ruta #contact: tarjetas de contacto y redes (la interacción
 * de copiar Discord se prueba en detalle en tests/discord-copy.spec.js).
 * ==========================================================================*/
import { test, expect } from "@playwright/test";
import { openView, trackPageErrors } from "../helpers/site.js";

test.describe("Ruta #contact", () => {
  test("muestra la vista Contact con Discord y redes, sin correo", async ({ page }) => {
    await openView(page, "contact");

    await expect(page.getByRole("heading", { level: 2 }).first()).toContainText(
      "Reach me on Discord."
    );

    /* Sin correo público. */
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);

    /* Discord: botón real (no enlace) con el usuario visible. */
    const discord = page.locator("#discord-copy");
    await expect(discord).toBeVisible();
    await expect(discord).toHaveText("jimy1_");
    await expect(discord).toHaveAttribute("type", "button");

    /* Plataformas: enlaces externos seguros, con su rol junto al nombre. */
    const links = page.locator(".platform-list .platform-link");
    const count = await links.count();
    expect(count).toBeGreaterThanOrEqual(4);
    for (let i = 0; i < count; i++) {
      await expect(links.nth(i)).toHaveAttribute("target", "_blank");
      await expect(links.nth(i)).toHaveAttribute("rel", /noopener/);
      await expect(links.nth(i).locator(".platform-role")).not.toBeEmpty();
    }
  });

  test("la vista carga sin errores de JavaScript ni de consola locales", async ({ page }) => {
    const errors = trackPageErrors(page);
    await openView(page, "contact");
    await expect(page.locator("#discord-copy")).toBeVisible();
    expect(errors, errors.join("\n")).toEqual([]);
  });
});
