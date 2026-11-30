import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

async function openNavigationRoute(page: import('@playwright/test').Page, label: string) {
  const isDesktopViewport = await page.evaluate(() =>
    window.matchMedia('(min-width: 1024px)').matches,
  );

  if (isDesktopViewport) {
    const desktopNavigation = page.getByRole('navigation', { name: 'Main navigation' });
    await expect(desktopNavigation).toBeVisible();
    await desktopNavigation.getByRole('button', { name: label, exact: true }).click();
    return;
  }

  const openMenuButton = page.getByRole('button', { name: 'Open navigation menu' });
  await expect(openMenuButton).toBeVisible();
  await openMenuButton.click();
  const mobileNavigation = page.getByRole('navigation', { name: 'Mobile navigation' });
  await expect(mobileNavigation).toBeVisible();
  await mobileNavigation.getByRole('button', { name: label, exact: true }).click();
}

async function enterDiagnostics(page: import('@playwright/test').Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore Workspace' }).click();
  // Auth resolution hydrates the account-scoped IndexedDB workspace and briefly
  // gates the app shell. Wait before entering the wizard so hydration cannot
  // remount it halfway through a multi-step browser flow.
  await expect(page.getByText(/Loading your private workspace/)).toBeHidden({ timeout: 15_000 });
  await openNavigationRoute(page, 'AI Diagnostics');
}

test('landing page renders at desktop and mobile widths without horizontal overflow', async ({
  page,
}, testInfo) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Powering smarter');
  const landingCopy = await page.locator('body').innerText();
  expect(landingCopy).not.toContain('PLATFORM STATUS');
  expect(landingCopy).not.toContain('Cloud sync and AI services are awaiting security verification');
  expect(landingCopy).not.toContain('Cloud services awaiting security verification');
  expect(landingCopy).not.toContain('App Check guarded');
  expect(landingCopy).not.toContain('Cloud fallback reachable');
  expect(landingCopy).not.toContain('DEMO ENVIRONMENT');
  expect(landingCopy).not.toContain('Firebase is not configured. Copy .env.example');
  expect(landingCopy).toContain('Online (network available)');

  const documentMetrics = await page.evaluate(() => ({
    viewportWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(documentMetrics.scrollWidth).toBeLessThanOrEqual(documentMetrics.viewportWidth + 1);

  // Trigger every whileInView lifecycle animation before capturing a full-page
  // screenshot. Full-page capture does not reliably scroll through each viewport.
  const lifecycleStages = page.locator('#lifecycle article');
  await expect(lifecycleStages).toHaveCount(6);
  for (let index = 0; index < 6; index += 1) {
    const stage = lifecycleStages.nth(index);
    await stage.scrollIntoViewIfNeeded();
    await expect(stage).toHaveCSS('opacity', '1');
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.screenshot({
    path: testInfo.outputPath('sunfix-landing-viewport.png'),
    fullPage: true,
    animations: 'disabled',
  });

  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const seriousViolations = axe.violations.filter(
    (violation) => violation.impact === 'critical' || violation.impact === 'serious',
  );
  expect(
    seriousViolations,
    seriousViolations.map((violation) => `${violation.id}: ${violation.help}`).join('\n'),
  ).toEqual([]);
});

test('homepage still opens when browser IndexedDB is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', {
      configurable: true,
      value: undefined,
    });
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Powering smarter', {
    timeout: 15_000,
  });
  await expect(page.getByRole('heading', { name: 'Application Recovery' })).toHaveCount(0);
  await expect(page.getByText(/Loading your private workspace/)).toHaveCount(0);

  await page.getByRole('button', { name: 'Explore Workspace' }).click();
  const isDesktopViewport = await page.evaluate(() =>
    window.matchMedia('(min-width: 1024px)').matches,
  );
  if (isDesktopViewport) {
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  } else {
    const openMenuButton = page.getByRole('button', { name: 'Open navigation menu' });
    await expect(openMenuButton).toBeVisible();
    await openMenuButton.click();
    await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Assets' })).toBeVisible();
  }
});

test('a fresh verified account with no installations opens the complete workspace overview', async ({ page }) => {
  await page.goto('/');

  await page.evaluate(async () => {
    const emulatorTestModulePath = '/src/testing/firebaseEmulator.ts';
    const { createVerifiedEmulatorUser } =
      await import(/* @vite-ignore */ emulatorTestModulePath);
    await createVerifiedEmulatorUser();
  });

  await expect(page.getByRole('heading', { name: 'Operations Command Center' })).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByRole('heading', { name: 'Quick access' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Operations Command Center' })).toBeVisible();
  await expect(page.getByText('ACCOUNT WORKSPACE · INITIAL SETUP')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Add your first installation' })).toHaveCount(0);

  // A direct workspace entry for an already-authenticated, empty account must
  // open the live command center, never an onboarding interstitial.
  await page.goto('/?autostart=1');
  await expect(page.getByRole('heading', { name: 'Operations Command Center' })).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByRole('button', { name: 'Add your first installation' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Application Recovery' })).toHaveCount(0);
});

test('account dialog offers Google, email sign-in, registration and password reset', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Welcome back' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
  await expect(dialog.getByLabel('Email address')).toBeVisible();
  await expect(dialog.getByRole('textbox', { name: 'Password', exact: true })).toBeVisible();

  await dialog.getByRole('button', { name: 'Create an account' }).click();
  const signUpDialog = page.getByRole('dialog', { name: 'Create your account' });
  await expect(signUpDialog).toBeVisible();
  await expect(signUpDialog.getByLabel('Full name')).toBeVisible();
  await expect(signUpDialog.getByRole('button', { name: 'Create account', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Sign in', exact: true }).last().click();
  await expect(page.getByRole('dialog', { name: 'Welcome back' })).toBeVisible();
  await page.getByRole('button', { name: 'Forgot password?' }).click();
  await expect(page.getByRole('dialog', { name: 'Reset your password' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send reset link' })).toBeVisible();
});

test('email/password accounts must verify their email before entering the account workspace', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  await page.getByRole('dialog', { name: 'Welcome back' })
    .getByRole('button', { name: 'Create an account' }).click();

  const email = await page.evaluate(() => `sunfix-qa-${crypto.randomUUID()}@example.test`);
  const password = 'SunFix-QA-Password-2026!';

  await page.getByLabel('Full name').fill('SunFix QA Account');
  await page.getByLabel('Email address').fill(email);
  await page.getByRole('textbox', { name: 'Password', exact: true }).fill(password);
  await page.getByRole('dialog', { name: 'Create your account' })
    .getByRole('button', { name: 'Create account', exact: true }).click();

  const welcomeBackDialog = page.getByRole('dialog', { name: 'Welcome back' });
  await expect(welcomeBackDialog.getByRole('status')).toContainText(/verification email/i);
  await expect(welcomeBackDialog).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Operations Command Center' })).toHaveCount(0);

  await page.getByRole('textbox', { name: 'Password', exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).last().click();

  await expect(welcomeBackDialog.getByRole('status')).toContainText(/not verified yet/i);
  await expect(welcomeBackDialog).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Operations Command Center' })).toHaveCount(0);
});

test('demo workspace navigation and simulated offline mode remain usable', async ({ page }, testInfo) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore Workspace' }).click();

  if (testInfo.project.name === 'mobile-chromium') {
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await expect(page.getByRole('button', { name: 'Repair Operations' })).toBeVisible();
    await page.getByRole('button', { name: 'Close navigation menu' }).click();
  } else {
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  }
  await expect(page.getByRole('button', { name: 'Online' })).toBeVisible();

  await page.getByRole('button', { name: 'Online' }).click();
  await expect(page.getByRole('button', { name: 'Offline Mode' })).toBeVisible();

  const onlineState = await page.evaluate(() => navigator.onLine);
  expect(onlineState).toBe(true);

  await page.waitForFunction(
    () =>
      new Promise<boolean>((resolve) => {
        const request = indexedDB.open('sunfix-field-db');
        request.onerror = () => resolve(false);
        request.onsuccess = () => {
          const database = request.result;
          if (!database.objectStoreNames.contains('workspace_state')) {
            database.close();
            resolve(false);
            return;
          }
          const transaction = database.transaction('workspace_state', 'readonly');
          const lookup = transaction.objectStore('workspace_state').get('workspace:anonymous');
          lookup.onsuccess = () => {
            const data = lookup.result?.data;
            database.close();
            resolve(Boolean(data && Array.isArray(data.assets) && data.assets.length > 0));
          };
          lookup.onerror = () => {
            database.close();
            resolve(false);
          };
        };
      }),
    null,
    { timeout: 15_000 },
  );

  await page.context().setOffline(true);
  await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(false);
  const workspaceSurvivesOffline = await page.evaluate(
    () =>
      new Promise<boolean>((resolve) => {
        const request = indexedDB.open('sunfix-field-db');
        request.onerror = () => resolve(false);
        request.onsuccess = () => {
          const database = request.result;
          const transaction = database.transaction('workspace_state', 'readonly');
          const lookup = transaction.objectStore('workspace_state').get('workspace:anonymous');
          lookup.onsuccess = () => {
            const data = lookup.result?.data;
            database.close();
            resolve(Boolean(data && Array.isArray(data.assets) && data.assets.length > 0));
          };
          lookup.onerror = () => {
            database.close();
            resolve(false);
          };
        };
      }),
  );
  expect(workspaceSurvivesOffline).toBe(true);
  await page.context().setOffline(false);
});

test('mobile navigation opens, changes route and closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Explore Workspace' }).click();

  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await expect(page.getByRole('button', { name: 'Close navigation menu' })).toBeVisible();
  await page.getByRole('button', { name: 'Repair Operations' }).click();

  await expect(page.getByRole('button', { name: 'Close navigation menu' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeVisible();

  const documentMetrics = await page.evaluate(() => ({
    viewportWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(documentMetrics.scrollWidth).toBeLessThanOrEqual(documentMetrics.viewportWidth + 1);
});

test('safety stop-work hold blocks generative diagnosis and creates an escalation work order', async ({ page }) => {
  await enterDiagnostics(page);

  for (let step = 1; step < 7; step += 1) {
    await page.getByRole('button', { name: 'Next Step' }).click();
  }

  await page.getByLabel('Visible smoke').check();
  await expect(page.getByRole('alert')).toContainText('IMMEDIATE STOP-WORK SAFETY HOLD ACTIVE');
  await page.getByRole('button', { name: 'Next Step' }).click();
  await expect(page.getByText('STOP-WORK HOLD', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Submit Hybrid Diagnosis' }).click();

  await expect(page.getByRole('alert')).toContainText('STOP-WORK SAFETY HOLD — ESCALATION REQUIRED');
  await expect(page.getByText('DEMO RULES', { exact: true }).last()).toBeVisible();
  await page.getByRole('button', { name: 'Open Safety Escalation Work Order' }).click();
  await expect(page.getByRole('heading', { name: /Safety-gated repair operations/ })).toBeVisible();
  await expect(page.getByText(/generated under an active Stop-Work Hold/)).toBeVisible();
});

test('offline diagnosis is explicitly labelled as deterministic rules and creates a repair work order', async ({ page }) => {
  // Make this test deterministic even on a runner where Chrome exposes an
  // on-device Prompt API: this case specifically verifies unavailable-local
  // behavior, not a generated response from a test double.
  await page.addInitScript(() => {
    Object.defineProperty(globalThis, 'LanguageModel', {
      configurable: true,
      value: { availability: async () => 'unavailable' },
    });
  });
  await enterDiagnostics(page);

  for (let step = 1; step < 8; step += 1) {
    await page.getByRole('button', { name: 'Next Step' }).click();
  }
  await expect(page.getByText(/On-Device Model Readiness \(unsupported\)/)).toBeVisible();
  // The production service worker precaches route chunks. Preload the lazy
  // results and repairs routes because the E2E dev server runs without a service worker.
  await page.evaluate(async () => {
    const resultsModulePath = '/src/views/DiagnosticResultsView.tsx';
    const repairsModulePath = '/src/views/RepairsView.tsx';
    await Promise.all([
      import(/* @vite-ignore */ resultsModulePath),
      import(/* @vite-ignore */ repairsModulePath),
    ]);
  });
  await page.context().setOffline(true);
  await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(false);
  await page.getByRole('button', { name: 'Submit Hybrid Diagnosis' }).click();

  await expect(page.getByText('DEMO RULES', { exact: true }).last()).toBeVisible();
  await page.getByRole('button', { name: 'Accept & Create Safety-Reviewed Work Order' }).click();
  await expect(page.getByRole('heading', { name: /Safety-gated repair operations/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Repair Workflow/ })).toBeVisible();
  await page.context().setOffline(false);
});

test('failed Firebase AI Logic requests show deterministic fallback instead of a model success', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'Run provider failure smoke once per workflow.');
  await enterDiagnostics(page);

  for (let step = 1; step < 8; step += 1) {
    await page.getByRole('button', { name: 'Next Step' }).click();
  }
  await page.route('https://firebasevertexai.googleapis.com/**', (route) => route.abort('failed'));
  await page.getByRole('button', { name: 'Force Cloud Gemini Analysis' }).click();

  await expect(page.getByText('DEMO RULES', { exact: true }).last()).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/Firebase AI Logic request failed|request could not complete|not yet enabled or permitted|fell back to deterministic rules/).first()).toBeVisible();
  await expect(page.getByText('CLOUD', { exact: true })).toHaveCount(0);
  await expect(page.getByText('LOCAL', { exact: true })).toHaveCount(0);
});

test('authenticated offline queue persists locally and auto-syncs after reconnect', async ({ page }) => {
  await page.goto('/e2e/sync-harness.html');

  const userId = await page.evaluate(async () => {
    const emulatorTestModulePath = '/src/testing/firebaseEmulator.ts';
    const { createVerifiedEmulatorUser } =
      await import(/* @vite-ignore */ emulatorTestModulePath);
    const authenticatedUser = await createVerifiedEmulatorUser();

    return authenticatedUser.uid;
  });

  await expect(page.getByTestId('auth-ready')).toHaveText('ready');
  await expect(page.getByTestId('sync-user-id')).toHaveText(userId);

  await page.context().setOffline(true);
  await expect(page.getByTestId('global-sync-status')).toHaveText('offline');

  await page.getByRole('button', { name: 'Queue asset while offline' }).click();
  const assetId = `playwright-offline-${userId}`;

  await expect(page.getByTestId('sync-queue-status')).toContainText(`${assetId}:pending`);
  await expect(page.getByTestId('global-sync-status')).toHaveText('offline');

  const localState = await page.evaluate(async (uid) => {
    const offlineStoreModulePath = '/src/services/offlineStore.ts';
    const { getStorageScopeId, loadSyncQueueFromIDB, loadWorkspaceFromIDB } =
      await import(/* @vite-ignore */ offlineStoreModulePath);
    const scope = getStorageScopeId(uid);
    const [queueResult, workspaceResult] = await Promise.all([
      loadSyncQueueFromIDB(scope),
      loadWorkspaceFromIDB(scope),
    ]);
    const queue = queueResult as Array<{ entityId: string; status: string }>;
    const workspace = workspaceResult as { assets: Array<{ id: string }> } | null;
    return {
      queued: queue.some((item) => item.entityId === `playwright-offline-${uid}` && item.status === 'pending'),
      workspaceHasAsset: Boolean(workspace?.assets.some((asset) => asset.id === `playwright-offline-${uid}`)),
    };
  }, userId);

  expect(localState.queued).toBe(true);
  expect(localState.workspaceHasAsset).toBe(true);

  await page.context().setOffline(false);
  await expect(page.getByTestId('sync-queue-status')).toContainText(`${assetId}:synced`, {
    timeout: 30_000,
  });
  await expect(page.getByTestId('sync-cloud-assets')).toHaveText('1', { timeout: 15_000 });

  const persistedQueue = await page.evaluate(async (uid) => {
    const offlineStoreModulePath = '/src/services/offlineStore.ts';
    const { getStorageScopeId, loadSyncQueueFromIDB } =
      await import(/* @vite-ignore */ offlineStoreModulePath);
    const queue = (await loadSyncQueueFromIDB(getStorageScopeId(uid))) as Array<{
      entityId: string;
      status: string;
    }>;
    return queue.find((item) => item.entityId === `playwright-offline-${uid}`)?.status;
  }, userId);

  expect(persistedQueue).toBe('synced');
});

test('live Firebase App Check returns a registered CI debug token @live-app-check', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'Run live App Check smoke once per CI workflow.');
  test.skip(
    process.env.SUNFIX_RUN_LIVE_AI_SMOKE !== 'true',
    'Set SUNFIX_RUN_LIVE_AI_SMOKE=true and provide real Firebase configuration, a matching App Check site key, and a registered CI debug token.',
  );

  await page.goto('/');
  const result = await page.evaluate(async () => {
    const liveTestModulePath = '/src/testing/firebaseLive.ts';
    const { requestLiveAppCheckAttestation } =
      await import(/* @vite-ignore */ liveTestModulePath);
    return requestLiveAppCheckAttestation();
  });

  expect(result.appCheckState).toBe('active_debug');
  expect(result.tokenLength).toBeGreaterThan(20);
});

test('live Firebase AI Logic returns a validated cloud result when explicitly enabled @live-ai', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'Run the live provider smoke once per CI workflow.');
  test.skip(
    process.env.SUNFIX_RUN_LIVE_AI_SMOKE !== 'true',
    'Set SUNFIX_RUN_LIVE_AI_SMOKE=true and provide a real Firebase project and App Check site key to run the live provider check.',
  );

  await page.goto('/');
  const result = await page.evaluate(async () => {
    const hybridAiModulePath = '/src/services/hybridAI.ts';
    const { runHybridDiagnosis } = await import(/* @vite-ignore */ hybridAiModulePath);
    return runHybridDiagnosis({
      caseId: 'live-ai-smoke',
      assetName: 'Live AI integration test site',
      componentType: 'inverter',
      componentName: 'Test inverter',
      symptoms: ['No power production'],
      symptomNotes: 'Automated integration smoke test using a fictional, non-operational test asset.',
      faultCode: '',
      readings: [],
      safetyFlags: [],
      knowledgeLibrary: [],
      forceCloudOnly: true,
      onDeviceReady: false,
    });
  });

  expect(result.usedFallbackRules).toBe(false);
  expect(result.inferenceRecord.inferenceSource).toBe('in_cloud');
  expect(result.inferenceRecord.validationPassed).toBe(true);
});


test('a new account can register a real site and enter its first operational workflows', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    const emulatorTestModulePath = '/src/testing/firebaseEmulator.ts';
    const { createVerifiedEmulatorUser } =
      await import(/* @vite-ignore */ emulatorTestModulePath);
    await createVerifiedEmulatorUser();
  });

  await expect(page.getByRole('heading', { name: 'Operations Command Center' })).toBeVisible({
    timeout: 15_000,
  });
  // Use the visible Site Registry shortcut so this flow is stable on both
  // desktop and mobile layouts without assuming a particular sidebar breakpoint.
  await page.getByRole('button', { name: /Site Registry/ }).click();
  await expect(page.getByRole('heading', { name: 'Solar installation assets' })).toBeVisible();

  await page.getByRole('button', { name: 'Add your first installation' }).click();
  await expect(page.getByRole('heading', { name: 'Add Solar Installation' })).toBeVisible();
  await page.getByPlaceholder('e.g., Harbor Cold Storage Array').fill('First User Site');
  await page.getByPlaceholder('City / Sector / Roof Zone').fill('Sylhet, Bangladesh');
  await page.locator('form input[type="number"]').nth(0).fill('25');
  await page.locator('form input').nth(3).fill('User Registered Inverter');
  await page.locator('form input[type="number"]').nth(2).fill('60');
  await page.getByRole('button', { name: 'Save Asset' }).click();

  await expect(page.getByRole('heading', { name: 'First User Site' })).toBeVisible();
  await openNavigationRoute(page, 'Command Center');
  await expect(page.getByText('Not run yet')).toBeVisible();
  await page.getByRole('button', { name: 'New AI Diagnosis' }).click();
  await expect(page.getByText('First User Site').first()).toBeVisible();

  await openNavigationRoute(page, 'Reports');
  await expect(page.getByRole('heading', { name: 'Create your first diagnostic record first' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Generate FieldProof Report' })).toBeDisabled();
});


test('an empty signed-in workspace keeps safe modules accessible and gates only site-bound tools', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    const emulatorTestModulePath = '/src/testing/firebaseEmulator.ts';
    const { createVerifiedEmulatorUser } =
      await import(/* @vite-ignore */ emulatorTestModulePath);
    await createVerifiedEmulatorUser();
  });

  await expect(page.getByRole('heading', { name: 'Operations Command Center' })).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByRole('heading', { name: 'Your workspace starts here.' })).toHaveCount(0);
  await expect(page.getByText('Account workspace · Initial setup')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Add your first installation' })).toHaveCount(0);

  await openNavigationRoute(page, 'Knowledge Library');
  await expect(page.getByRole('heading', { name: /Verified solar knowledge library/ })).toBeVisible();

  await openNavigationRoute(page, 'Energy Impact');
  await expect(page.getByRole('heading', { name: /Energy Loss Impact Calculator/ })).toBeVisible();

  await openNavigationRoute(page, 'Reports');
  await expect(page.getByRole('heading', { name: /Verifiable FieldProof Reports/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Create your first diagnostic record first' })).toBeVisible();

  await openNavigationRoute(page, 'AI Diagnostics');
  await expect(page.getByRole('heading', { name: 'Register an installation to start diagnostics' })).toBeVisible();

  await openNavigationRoute(page, 'Digital Twin');
  await expect(page.getByRole('heading', { name: 'Register an installation to open the Digital Twin' })).toBeVisible();

  await openNavigationRoute(page, 'FieldProof');
  await expect(page.getByRole('heading', { name: 'Register an installation to capture FieldProof evidence' })).toBeVisible();

  await openNavigationRoute(page, 'Assets');
  await expect(page.getByRole('heading', { name: 'Solar installation assets' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add your first installation' })).toBeVisible();
});
test('public demo exposes professional, accurate search and social metadata', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('SunFix AI | Solar Field Operations & Digital Twin');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Powering smarter');

  const metadata = await page.evaluate(() => ({
    description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
    openGraphTitle: document.querySelector('meta[property="og:title"]')?.getAttribute('content') ?? '',
    openGraphDescription: document.querySelector('meta[property="og:description"]')?.getAttribute('content') ?? '',
    twitterTitle: document.querySelector('meta[name="twitter:title"]')?.getAttribute('content') ?? '',
  }));

  expect(metadata.description).toContain('interactive 3D digital twin');
  expect(metadata.description).toContain('illustrative');
  expect(metadata.openGraphTitle).toBe('SunFix AI | Solar Field Operations & Digital Twin');
  expect(metadata.openGraphDescription).toContain('Sample data is illustrative');
  expect(metadata.twitterTitle).toBe(metadata.openGraphTitle);
  expect(metadata.description.toLowerCase()).not.toContain('demo prototype');
});
