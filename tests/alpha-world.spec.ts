import { test, expect, Page } from '@playwright/test';

async function goToStation(page: Page, id: string) {
  await page.evaluate((stationId) => {
    window.__alpha?.goTo(stationId, { immediate: true });
  }, id);
  const overlay = page.locator(`[data-overlay="${id}"]`);
  await expect(overlay).toBeVisible({ timeout: 10000 });
  await page.waitForTimeout(250);
}

test.describe('ALPHA RESONANCE WORLD — 3D Digital Experience & Flagship Store', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('canvas')).toBeVisible({ timeout: 25000 });
    await page.waitForFunction(() => Boolean(window.__alpha?.goTo), null, {
      timeout: 25000,
    });
    await page.waitForTimeout(450);
  });

  test('01 / Silence & Monolith: renders world entry, travels to flagship, and adds Monolith 01 to bag', async ({
    page,
  }) => {
    await expect(page).toHaveTitle(
      /ALPHA — Speakers, Soundbars & Home Audio \| Enter the World of Sound/
    );
    await expect(page.locator('h1')).toContainText('Sound begins');
    await expect(page.locator('canvas')).toBeVisible();

    // Verify Music Navigation toggle & aria-pressed accessibility state
    const soundBtn = page.getByTestId('nav-sound-btn');
    await expect(soundBtn).toHaveAttribute('aria-pressed', 'false');
    await soundBtn.click();
    await expect(soundBtn).toHaveAttribute('aria-pressed', 'true');

    await goToStation(page, 'monolith');
    const addMonolithBtn = page.getByTestId('monolith-add-cart');
    await addMonolithBtn.click();

    await expect(page.getByTestId('cart-drawer')).toBeVisible({
      timeout: 10000,
    });
    await expect(page.getByTestId('cart-count')).toHaveText('1');
  });

  test('02 / Inside & 2D Flow Mode: drives 5-stage breakdown by scroll, isolates subsystem, modulates wavefield, and toggles 2D schematic', async ({
    page,
  }) => {
    test.slow();
    await goToStation(page, 'inside');

    // Verify 5-stage scroll-driven breakdown moves sequentially forward & backward
    const scrollToFraction = async (p: number) => {
      await page.evaluate((progress) => {
        const journey = document.getElementById('journey');
        if (!journey) return;
        const rect = journey.getBoundingClientRect();
        const maxScroll = Math.max(
          1,
          journey.offsetHeight - window.innerHeight
        );
        const y = rect.top + window.scrollY + maxScroll * progress;
        if (window.lenis) {
          window.lenis.scrollTo(y, { immediate: true });
        }
        window.scrollTo(0, y);
      }, p);
      await page.waitForTimeout(480);
    };

    const phaseTitle = page.getByTestId('breakdown-phase-title');
    await expect(phaseTitle).toBeVisible({ timeout: 10000 });
    await expect(phaseTitle).toHaveText('Unibody Chamfered Acoustic Frame', {
      timeout: 6000,
    });

    const expectedPhases = [
      { p: 0.275, title: 'Unibody Chamfered Acoustic Frame' },
      { p: 0.305, title: 'Signal Horizon Waveguide & Slit' },
      { p: 0.335, title: 'Long-Throw Neodymium Woofer & Coaxial Dome' },
      { p: 0.365, title: 'Force-Cancelling Dual Passive Radiators' },
      { p: 0.395, title: 'Class-D DSP Amp & High-Density Battery Pack' },
    ];
    for (const stage of expectedPhases) {
      await scrollToFraction(stage.p);
      await expect(phaseTitle).toHaveText(stage.title, { timeout: 6000 });
    }

    // Scroll backward and confirm phase returns cleanly to Part 01
    await scrollToFraction(0.275);
    await expect(phaseTitle).toHaveText(expectedPhases[0].title, {
      timeout: 6000,
    });

    const driverComp = page.getByTestId('component-driver');
    await driverComp.click();
    await expect(driverComp).toHaveAttribute('aria-pressed', 'true', {
      timeout: 10000,
    });

    const explodeSlider = page.getByTestId('explode-slider');
    await explodeSlider.evaluate((input: HTMLInputElement) => {
      const nativeSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set;
      nativeSetter?.call(input, '0.9');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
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
    await expect(page.getByText('2D VECTOR SCHEMATIC')).toBeVisible({
      timeout: 10000,
    });
    await toggle2D.click();
    await expect(page.locator('canvas')).toBeVisible({ timeout: 15000 });
  });

  test('03 / Exhibition Plaza: focuses current speaker, steps next sequentially, adds to bag, closes with Esc, and filters category', async ({
    page,
  }) => {
    test.slow();
    await goToStation(page, 'exhibition');

    await page.getByTestId('exhibit-next').click();
    await expect(page.getByTestId('exhibit-caption')).toContainText('02 / 08', {
      timeout: 10000,
    });
    await page.getByTestId('exhibit-prev').click();
    await expect(page.getByTestId('exhibit-caption')).toContainText('01 / 08', {
      timeout: 10000,
    });

    await page.getByTestId('exhibit-view-current').click();
    const focusPanel = page.getByTestId('focus-panel');
    await expect(focusPanel).toBeVisible({ timeout: 10000 });
    await expect(focusPanel).toContainText('ALPHA Monolith 01');

    await page.getByTestId('focus-add-cart').click();
    await expect(page.getByTestId('cart-count')).toHaveText('1', {
      timeout: 10000,
    });
    await page.getByTestId('close-cart-drawer').click();

    await page.keyboard.press('Escape');
    await expect(focusPanel).toBeHidden({ timeout: 10000 });

    const filterDropdown = page.getByTestId('filter-dropdown-btn');
    await filterDropdown.click();
    const outdoorFilter = page.getByTestId('filter-outdoor');
    await outdoorFilter.click();
    await expect(filterDropdown).toContainText('Outdoor & Waterproof');
  });

  test('04 / Collection Index: searches, wishlists, compares two speakers, and inspects full spec modal', async ({
    page,
  }) => {
    test.slow();
    await page.getByTestId('silence-shop-btn').click();
    await expect(page.getByTestId('index-drawer')).toBeVisible({
      timeout: 10000,
    });

    const searchInput = page.getByTestId('catalog-search');
    await searchInput.fill('Soundbar');
    await expect(
      page.getByTestId('product-card-alpha-arc-atmos')
    ).toBeVisible();
    await searchInput.fill('');

    await page.getByTestId('wishlist-alpha-nomad-pro').click();
    await expect(page.getByTestId('wishlist-count')).toHaveText('1');

    await page.getByTestId('compare-alpha-monolith-01').click();
    await page.getByTestId('compare-alpha-titan-800').click();
    await page.getByTestId('open-compare-modal-btn').click();

    const compareModal = page.getByTestId('compare-modal');
    await expect(compareModal).toBeVisible();
    await expect(compareModal).toContainText('ALPHA Monolith 01');
    await expect(compareModal).toContainText('ALPHA Titan 800');
    await page.getByTestId('close-compare-modal').click();
    await expect(compareModal).toBeHidden();

    // Re-open index to inspect monolith
    await page.getByTestId('silence-shop-btn').click();
    await page.getByTestId('inspect-alpha-monolith-01').click();
    const detailModal = page.getByTestId('product-detail-modal');
    await expect(detailModal).toBeVisible({ timeout: 10000 });
    await expect(detailModal).toContainText('ALPHA Monolith 01');
    await page.getByTestId('modal-add-to-cart').click();
    await expect(page.getByTestId('cart-count')).toHaveText('1', {
      timeout: 10000,
    });
  });

  test('05 / Shopping Bag & Demo Checkout: adds Nomad Pro from Index, updates quantity, and completes demo checkout', async ({
    page,
  }) => {
    await page.getByTestId('silence-shop-btn').click();
    await expect(page.getByTestId('index-drawer')).toBeVisible();
    await page.getByTestId('add-cart-alpha-nomad-pro').click();
    await expect(page.getByTestId('cart-count')).toHaveText('1');

    const cartDrawer = page.getByTestId('cart-drawer');
    await expect(cartDrawer).toBeVisible();

    await page.getByTestId('cart-inc-alpha-nomad-pro').click();
    await expect(page.getByTestId('cart-qty-alpha-nomad-pro')).toHaveText('2');
    await expect(page.getByTestId('cart-count')).toHaveText('2');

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

  test('06 / Atelier Configurator: customizes architecture, finish, and grille, then adds custom build', async ({
    page,
  }) => {
    test.slow();
    await goToStation(page, 'atelier');

    const partyArch = page.getByTestId('config-model-party');
    await partyArch.click();
    await expect(partyArch).toHaveAttribute('aria-pressed', 'true');

    const vermilionFinish = page.getByTestId('finish-vermilion');
    await vermilionFinish.click();
    await expect(vermilionFinish).toHaveAttribute('aria-pressed', 'true');

    const ribbedGrille = page.getByTestId('grille-ribbed');
    await ribbedGrille.click();
    await expect(ribbedGrille).toHaveAttribute('aria-pressed', 'true');

    await expect(page.getByTestId('config-summary-text')).toContainText(
      'ALPHA Titan 800'
    );
    await expect(page.getByTestId('config-summary-text')).toContainText(
      'Signal Vermilion'
    );
    await expect(page.getByTestId('config-summary-text')).toContainText(
      'Architectural Fluted Titanium'
    );

    await page.getByTestId('configurator-add-cart').click();
    await expect(page.getByTestId('cart-count')).toHaveText('1');
  });

  test('07 / Ownership & Support: switches warranty pillars and logs acoustic specialist dispatch', async ({
    page,
  }) => {
    const pairingPillar = page.getByTestId('support-pillar-pairing');
    await pairingPillar.scrollIntoViewIfNeeded();
    await pairingPillar.click();
    await expect(pairingPillar).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('support-pillar-detail')).toContainText(
      'Multi-Speaker Party & Cinema Sync'
    );

    const emailInput = page.getByTestId('support-email');
    await emailInput.fill('engineer@alpha-audio.io');
    await page.getByTestId('support-submit').click();

    const confirmBox = page.getByTestId('support-confirmation');
    await expect(confirmBox).toBeVisible();
    await expect(confirmBox).toContainText('engineer@alpha-audio.io');
  });

  test('08 / @visual: captures every station rest point and verifies zero console errors', async ({
    page,
  }, testInfo) => {
    test.slow();
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/?debug=1');
    await expect(page.locator('canvas')).toBeVisible({ timeout: 25000 });
    await page.waitForFunction(() => Boolean(window.__alpha?.goTo), null, {
      timeout: 25000,
    });
    await page.waitForTimeout(500);

    const stations = [
      'silence',
      'monolith',
      'inside',
      'field',
      'worlds',
      'exhibition',
      'atelier',
    ];
    for (const st of stations) {
      await goToStation(page, st);
      await page.waitForTimeout(250);
      await page.screenshot({
        path: `test-results/visual/${testInfo.project.name}-${st}.png`,
      });
      if (st === 'silence') {
        for (const [label, frac] of [
          ['silence-unfolding', 0.095],
          ['silence-ripple', 0.145],
        ] as const) {
          await page.evaluate((p) => {
            const j = document.getElementById('journey');
            if (!j) return;
            const maxS = Math.max(1, j.offsetHeight - window.innerHeight);
            const y = j.getBoundingClientRect().top + window.scrollY + maxS * p;
            window.lenis?.scrollTo(y, { immediate: true });
            window.scrollTo(0, y);
          }, frac);
          await page.waitForTimeout(450);
          await page.screenshot({
            path: `test-results/visual/${testInfo.project.name}-${label}.png`,
          });
        }
      }
      if (st === 'worlds') {
        // Capture Phase 02 World 02 (Creator Studio), World 03 360° Social & World 04 Sanctuary
        await page.locator('[data-testid="world-step-creator"]').click();
        await page.waitForTimeout(1400);
        await page.screenshot({
          path: `test-results/visual/${testInfo.project.name}-worlds-creator.png`,
        });
        for (const [label, frac] of [
          ['worlds-social', 0.69],
          ['worlds-sanctuary', 0.745],
        ] as const) {
          await page.evaluate((p) => {
            const j = document.getElementById('journey');
            if (!j) return;
            const maxS = Math.max(1, j.offsetHeight - window.innerHeight);
            const y = j.getBoundingClientRect().top + window.scrollY + maxS * p;
            window.lenis?.scrollTo(y, { immediate: true });
            window.scrollTo(0, y);
          }, frac);
          await page.waitForTimeout(550);
          await page.screenshot({
            path: `test-results/visual/${testInfo.project.name}-${label}.png`,
          });
        }
      }
    }

    // Also capture aerial overview at p=1.0 and Warranty section (#support)
    await page.evaluate(() => {
      const journey = document.getElementById('journey');
      if (journey) {
        const rect = journey.getBoundingClientRect();
        const maxScroll = Math.max(
          1,
          journey.offsetHeight - window.innerHeight
        );
        window.scrollTo(0, rect.top + window.scrollY + maxScroll);
      }
    });
    await page.waitForTimeout(350);
    await page.screenshot({
      path: `test-results/visual/${testInfo.project.name}-aerial.png`,
    });

    await page.locator('#support').scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await page.screenshot({
      path: `test-results/visual/${testInfo.project.name}-support.png`,
    });

    expect(errors).toEqual([]);
  });
});
