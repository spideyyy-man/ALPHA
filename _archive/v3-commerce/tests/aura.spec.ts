import { test, expect } from '@playwright/test';

async function scrollToCenter(page: any, locator: any) {
  await locator.evaluate((el: HTMLElement) => {
    const lenis = (window as any).lenis;
    if (lenis && typeof lenis.stop === 'function') {
      lenis.stop();
    }
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  await page.waitForTimeout(150);
}

test.describe('ALPHA ACOUSTICS — 3D Audio Flagship E-Commerce Experience', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('canvas')).toBeVisible({ timeout: 20000 });
    await page.waitForTimeout(500);
  });

  test('01 / Flagship Hero: renders brand identity, switches 3D speaker architectures, and quick-adds flagship to bag', async ({
    page,
  }) => {
    await expect(page).toHaveTitle(
      /ALPHA — Engineered Sound & 3D Audio Flagship Store/
    );
    await expect(page.locator('header span:has-text("ALPHA")')).toBeVisible();
    await expect(page.locator('h1')).toContainText('Forged in Metal.');
    await expect(page.locator('h1')).toContainText('Built to Move Air.');

    // Switch live 3D model in Hero to Portable (Nomad Pro) and Party (Titan 800)
    const portableBtn = page.getByTestId('hero-model-portable');
    await scrollToCenter(page, portableBtn);
    await portableBtn.click();
    await expect(portableBtn).toHaveAttribute('aria-pressed', 'true', {
      timeout: 10000,
    });

    const partyBtn = page.getByTestId('hero-model-party');
    await scrollToCenter(page, partyBtn);
    await partyBtn.click();
    await expect(partyBtn).toHaveAttribute('aria-pressed', 'true', {
      timeout: 10000,
    });

    // Quick add flagship opens cart drawer with 1 item
    const quickAddBtn = page.getByTestId('hero-quick-add');
    await scrollToCenter(page, quickAddBtn);
    await quickAddBtn.click();

    await expect(page.getByTestId('cart-drawer')).toBeVisible({
      timeout: 10000,
    });
    await expect(page.getByTestId('cart-count')).toHaveText('1');
  });

  test('02 / Acoustic Tear-Down & 2D Schematic Fallback: explodes 3D hardware, isolates subsystems, and modulates wavefield', async ({
    page,
  }) => {
    const explodeBtn = page.getByTestId('discover-explode-btn');
    await scrollToCenter(page, explodeBtn);
    await explodeBtn.click();

    const driverComp = page.getByTestId('component-driver');
    await scrollToCenter(page, driverComp);
    await driverComp.click();
    await expect(driverComp).toHaveAttribute('aria-pressed', 'true', {
      timeout: 10000,
    });

    const slider = page.getByTestId('wavefield-slider');
    await slider.evaluate((input: HTMLInputElement) => {
      const nativeSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set;
      nativeSetter?.call(input, '4.6');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await expect(page.getByTestId('wavefield-freq')).toHaveText('4.6');

    const toggle2D = page.locator(
      'header button[aria-label="Toggle 2D Schematic View"]'
    );
    await toggle2D.click();
    await expect(page.getByText('2D VECTOR SCHEMATIC')).toBeVisible();
    await toggle2D.click();
    await expect(page.locator('canvas')).toBeVisible();
  });

  test('03 / 3D Bespoke Configurator Studio: customizes architecture, colorway, and grille, then adds custom build to bag', async ({
    page,
  }) => {
    const partyArch = page.getByTestId('config-model-party');
    await scrollToCenter(page, partyArch);
    await partyArch.click();
    await expect(partyArch).toHaveAttribute('aria-pressed', 'true', {
      timeout: 10000,
    });

    const vermilionFinish = page.getByTestId('finish-vermilion');
    await scrollToCenter(page, vermilionFinish);
    await vermilionFinish.click();
    await expect(vermilionFinish).toHaveAttribute('aria-pressed', 'true', {
      timeout: 10000,
    });

    const ribbedGrille = page.getByTestId('grille-ribbed');
    await scrollToCenter(page, ribbedGrille);
    await ribbedGrille.click();
    await expect(ribbedGrille).toHaveAttribute('aria-pressed', 'true', {
      timeout: 10000,
    });

    await expect(page.getByTestId('config-summary-text')).toContainText(
      'ALPHA Titan 800'
    );
    await expect(page.getByTestId('config-summary-text')).toContainText(
      'Signal Vermilion'
    );
    await expect(page.getByTestId('config-summary-text')).toContainText(
      'Architectural Fluted Titanium'
    );

    const addConfigBtn = page.getByTestId('configurator-add-cart');
    await scrollToCenter(page, addConfigBtn);
    await addConfigBtn.click();
    await expect(page.getByTestId('cart-count')).toHaveText('1');
  });

  test('04 / Product Collection: filters by category, searches, compares speakers side-by-side, and opens 3D product detail modal', async ({
    page,
  }) => {
    const outdoorFilter = page.getByTestId('filter-outdoor');
    await scrollToCenter(page, outdoorFilter);
    await outdoorFilter.click();
    await expect(outdoorFilter).toHaveAttribute('aria-pressed', 'true');
    await expect(
      page.getByTestId('product-card-alpha-nomad-pro')
    ).toBeVisible();

    const allFilter = page.getByTestId('filter-all');
    await scrollToCenter(page, allFilter);
    await allFilter.click();

    // Search filter
    const searchInput = page.getByTestId('catalog-search');
    await scrollToCenter(page, searchInput);
    await searchInput.fill('Soundbar');
    await expect(
      page.getByTestId('product-card-alpha-arc-atmos')
    ).toBeVisible();
    await searchInput.fill('');

    // Wishlist toggle
    const wishlistBtn = page.getByTestId('wishlist-alpha-nomad-pro');
    await scrollToCenter(page, wishlistBtn);
    await wishlistBtn.click();
    await expect(page.getByTestId('wishlist-count')).toHaveText('1');

    // Compare two products side-by-side
    const compareMonolith = page.getByTestId('compare-alpha-monolith-01');
    await scrollToCenter(page, compareMonolith);
    await compareMonolith.click();

    const compareTitan = page.getByTestId('compare-alpha-titan-800');
    await scrollToCenter(page, compareTitan);
    await compareTitan.click();

    const openCompareBtn = page.getByTestId('open-compare-modal-btn');
    await scrollToCenter(page, openCompareBtn);
    await openCompareBtn.click();

    const compareModal = page.getByTestId('compare-modal');
    await expect(compareModal).toBeVisible();
    await expect(compareModal).toContainText('ALPHA Monolith 01');
    await expect(compareModal).toContainText('ALPHA Titan 800');
    await page.getByTestId('close-compare-modal').click();
    await expect(compareModal).toBeHidden();

    // Open 3D & Specs Detail Modal
    const inspectMonolith = page.getByTestId('inspect-alpha-monolith-01');
    await scrollToCenter(page, inspectMonolith);
    await inspectMonolith.click();

    const detailModal = page.getByTestId('product-detail-modal');
    await expect(detailModal).toBeVisible({ timeout: 10000 });
    await expect(detailModal).toContainText('ALPHA Monolith 01');
    await page.getByTestId('modal-add-to-cart').click();
    await expect(page.getByTestId('cart-count')).toHaveText('1', {
      timeout: 10000,
    });
  });

  test('05 / Shopping Bag & Honest Demo Checkout: updates item quantities and completes transparent demo checkout flow', async ({
    page,
  }) => {
    const addNomad = page.getByTestId('add-cart-alpha-nomad-pro');
    await scrollToCenter(page, addNomad);
    await addNomad.click();
    await expect(page.getByTestId('cart-count')).toHaveText('1');

    await page.getByTestId('nav-cart-btn').click();
    const cartDrawer = page.getByTestId('cart-drawer');
    await expect(cartDrawer).toBeVisible();

    // Increment quantity to 2
    await page.getByTestId('cart-inc-alpha-nomad-pro').click();
    await expect(page.getByTestId('cart-qty-alpha-nomad-pro')).toHaveText('2');
    await expect(page.getByTestId('cart-count')).toHaveText('2');

    // Proceed to Honest Demo Checkout
    await page.getByTestId('proceed-checkout-btn').click();
    const checkoutForm = page.getByTestId('checkout-form');
    await expect(checkoutForm).toBeVisible();
    await expect(checkoutForm).toContainText('DEMO COMMERCE IMPLEMENTATION');

    await page.getByTestId('checkout-name').fill('Aarav Mehta');
    await page.getByTestId('checkout-email').fill('aarav@acoustics.in');
    await page.getByTestId('checkout-city').fill('Bengaluru');
    await page.getByTestId('checkout-submit').click();

    const confirmation = page.getByTestId('checkout-confirmation');
    await expect(confirmation).toBeVisible();
    await expect(confirmation).toContainText('Demo Checkout Preview Complete');
    await expect(confirmation).toContainText('Aarav Mehta');
  });

  test('06 / Ownership & Support: switches warranty pillars and registers acoustic specialist dispatch', async ({
    page,
  }) => {
    const pairingPillar = page.getByTestId('support-pillar-pairing');
    await scrollToCenter(page, pairingPillar);
    await pairingPillar.click();
    await expect(pairingPillar).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('support-pillar-detail')).toContainText(
      'Multi-Speaker Party & Cinema Sync'
    );

    const emailInput = page.getByTestId('support-email');
    await scrollToCenter(page, emailInput);
    await emailInput.fill('engineer@alpha-audio.io');

    const submitBtn = page.getByTestId('support-submit');
    await scrollToCenter(page, submitBtn);
    await submitBtn.click();

    const confirmBox = page.getByTestId('support-confirmation');
    await expect(confirmBox).toBeVisible();
    await expect(confirmBox).toContainText('engineer@alpha-audio.io');
  });
});
