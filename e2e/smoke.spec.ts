import { expect, test } from "@playwright/test";

test("intro skip reaches lobby with HUD and wallet", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("intro-screen")).toBeVisible();
  await expect(page.getByTestId("intro-skip")).toHaveText("Skip");
  await page.getByTestId("intro-skip").click();
  await expect(page.getByTestId("lobby-screen")).toBeVisible();
  await expect(page.getByTestId("top-hud")).toBeVisible();
  await expect(page.getByTestId("logout-button")).toBeVisible();
  await expect(page.getByTestId("live-ticker")).toBeVisible();
  await expect(page.getByTestId("wallet-card-lucky_drop")).toBeVisible();
});

test("language cycle ja -> en -> ko -> ja", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("intro-skip").click();
  const lang = page.getByTestId("lang-cycle");
  await expect(lang).toHaveText("En");
  await lang.click();
  await expect(lang).toHaveText("한");
  await lang.click();
  await expect(lang).toHaveText("日");
  await lang.click();
  await expect(lang).toHaveText("En");
});

test("guest hunt flow reaches swipe deck", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("intro-skip").click();
  await page.getByTestId("wallet-card-tokyo_popups").click();
  await expect(page.getByTestId("screen-guestGate")).toBeVisible();
  await page.getByTestId("guest-nickname").fill("TokyoScout");
  await page.getByTestId("guest-continue").click();
  await expect(page.getByTestId("screen-hunterFlip")).toBeVisible();
  await page.getByTestId("hunter-continue").click();
  await expect(page.getByTestId("screen-hypeDial")).toBeVisible();
  await page.getByTestId("hype-continue").click();
  await expect(page.getByTestId("screen-aiLoading")).toBeVisible();
  await expect(page.getByTestId("screen-swipeDeck")).toBeVisible({
    timeout: 8000,
  });
});
