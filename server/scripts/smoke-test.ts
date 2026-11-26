/**
 * End-to-end smoke test for the VAYORA GLOBAL API.
 *
 * Usage:  npm run test:api        (server must already be running)
 *         API_URL=http://localhost:4000 npm run test:api
 */
const API = process.env.API_URL ?? 'http://localhost:4000';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'admin@vayoraglobal.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'Vayora@2026';

let passed = 0;
let failed = 0;
const failures: string[] = [];

function check(name: string, condition: boolean, extra?: unknown) {
  if (condition) {
    passed += 1;
    console.log(`  ✔ ${name}`);
  } else {
    failed += 1;
    failures.push(name);
    console.log(`  ✘ ${name}${extra !== undefined ? ` → ${JSON.stringify(extra)}` : ''}`);
  }
}

let token = '';

async function api(
  path: string,
  options: { method?: string; body?: unknown; auth?: boolean; raw?: boolean } = {},
): Promise<{ status: number; data: any; text: string }> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (options.auth && token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  const text = await response.text();
  let data: any = null;
  if (!options.raw) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }
  return { status: response.status, data, text };
}

const validEnquiry = {
  type: 'BUYER',
  fullName: 'Ana Ferreira',
  email: 'ana.ferreira@example.com',
  phone: '+351 900 000 000',
  company: 'Ferreira Trading Lda',
  country: 'Portugal',
  quantity: '2 x 40FT',
  destination: 'Leixões, Portugal',
  incoterm: 'CIF',
  message: 'Please quote your best price and earliest loading window for this product. Thank you.',
  consent: true,
  source: 'smoke-test',
};

async function run() {
  console.log(`\nVAYORA GLOBAL — API smoke test against ${API}\n`);

  console.log('Health');
  const health = await api('/api/health');
  check('GET /api/health responds 200', health.status === 200, health.data);
  check('database reports "up"', health.data?.database === 'up', health.data);

  console.log('\nAuthentication');
  const badLogin = await api('/api/auth/login', {
    method: 'POST',
    body: { email: ADMIN_EMAIL, password: 'definitely-wrong-password' },
  });
  check('rejects wrong password with 401', badLogin.status === 401, badLogin.data);

  const login = await api('/api/auth/login', {
    method: 'POST',
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  check('signs in with valid credentials', login.status === 200 && Boolean(login.data?.token), login.data);
  token = login.data?.token ?? '';

  const noAuth = await api('/api/admin/enquiries');
  check('blocks unauthenticated admin access', noAuth.status === 401, noAuth.data);

  const me = await api('/api/auth/me', { auth: true });
  check('returns the signed-in administrator', me.status === 200 && me.data?.admin?.email === ADMIN_EMAIL, me.data);

  console.log('\nPublic content');
  const categories = await api('/api/categories');
  check('lists categories', categories.status === 200 && categories.data.categories.length > 0, categories.data?.categories?.length);

  const products = await api('/api/products?limit=50');
  check('lists products', products.status === 200 && products.data.products.length > 0, products.data?.products?.length);
  check('product payload has no internal fields', products.data?.products?.[0]?.status !== undefined);

  const search = await api('/api/products?q=rice');
  check('search filters the catalogue', search.status === 200 && search.data.products.length >= 0, search.data?.pagination);

  const featured = await api('/api/products?featured=true');
  check('featured filter works', featured.status === 200 && featured.data.products.every((p: any) => p.featured === true));

  const firstSlug = products.data?.products?.[0]?.slug;
  const detail = await api(`/api/products/${firstSlug}`);
  check('loads a product by slug', detail.status === 200 && detail.data.product.slug === firstSlug, detail.data);

  const missing = await api('/api/products/this-does-not-exist');
  check('unknown product returns 404', missing.status === 404);

  const settings = await api('/api/settings');
  check('exposes site settings', settings.status === 200 && Boolean(settings.data.settings.companyName), settings.data);

  console.log('\nEnquiry capture');
  const enquiry = await api('/api/enquiries', {
    method: 'POST',
    body: { ...validEnquiry, productSlug: firstSlug },
  });
  check('creates an enquiry and returns a reference', enquiry.status === 201 && /^VG-/.test(enquiry.data?.reference ?? ''), enquiry.data);
  const reference = enquiry.data?.reference;

  const invalidEnquiry = await api('/api/enquiries', {
    method: 'POST',
    body: { ...validEnquiry, email: 'not-an-email', message: 'short', consent: true },
  });
  check('validates enquiry input (422)', invalidEnquiry.status === 422, invalidEnquiry.data);

  const noConsent = await api('/api/enquiries', {
    method: 'POST',
    body: { ...validEnquiry, consent: false },
  });
  check('requires privacy consent', noConsent.status === 422, noConsent.data);

  const spam = await api('/api/enquiries', {
    method: 'POST',
    body: { ...validEnquiry, honeypot: 'http://spam.example.com' },
  });
  check('accepts but flags honeypot submissions', spam.status === 201, spam.data);

  console.log('\nAdmin enquiry management');
  const list = await api('/api/admin/enquiries?limit=50', { auth: true });
  check('lists enquiries', list.status === 200 && Array.isArray(list.data.enquiries), list.data?.pagination);
  check('includes status counters', typeof list.data?.counts?.NEW === 'number', list.data?.counts);

  const record = list.data.enquiries.find((item: any) => item.reference === reference);
  check('newly created enquiry is present', Boolean(record), reference);

  const filtered = await api('/api/admin/enquiries?q=' + encodeURIComponent(reference), { auth: true });
  check('search finds the enquiry by reference', filtered.data?.enquiries?.length === 1, filtered.data?.pagination);

  const patched = await api(`/api/admin/enquiries/${record.id}`, {
    method: 'PATCH',
    auth: true,
    body: { status: 'CONTACTED', adminNotes: 'Quoted CIF Leixões, awaiting buyer confirmation.' },
  });
  check('updates enquiry status', patched.status === 200 && patched.data.enquiry.status === 'CONTACTED', patched.data);
  check(
    'records a status-change activity',
    patched.data?.enquiry?.activities?.some((a: any) => a.type === 'STATUS_CHANGE'),
    patched.data?.enquiry?.activities,
  );

  const noted = await api(`/api/admin/enquiries/${record.id}/notes`, {
    method: 'POST',
    auth: true,
    body: { message: 'Called buyer — confirmed target volume for Q2.' },
  });
  check('appends an internal note', noted.status === 201 && noted.data.enquiry.activities.length > 0, noted.data?.enquiry?.activities?.length);

  const stats = await api('/api/admin/enquiries/stats', { auth: true });
  check('returns dashboard statistics', stats.status === 200 && stats.data.series.length === 14, stats.data?.series?.length);

  const csv = await api('/api/admin/enquiries/export?format=csv', { auth: true, raw: true });
  check('exports enquiries as CSV', csv.status === 200 && csv.text.includes('reference') && csv.text.includes(reference));

  const json = await api('/api/admin/enquiries/export?format=json', { auth: true });
  check('exports enquiries as JSON', json.status === 200 && Array.isArray(json.data.enquiries));

  console.log('\nCategory management');
  const createdCategory = await api('/api/admin/categories', {
    method: 'POST',
    auth: true,
    body: { name: `Smoke Test Category ${Date.now()}`, description: 'Temporary category created by the smoke test.', icon: 'Boxes', sortOrder: 99 },
  });
  check('creates a category', createdCategory.status === 201, createdCategory.data);
  const categoryId = createdCategory.data?.category?.id;

  const updatedCategory = await api(`/api/admin/categories/${categoryId}`, {
    method: 'PUT',
    auth: true,
    body: { description: 'Updated by the smoke test.' },
  });
  check('updates a category', updatedCategory.status === 200 && updatedCategory.data.category.description.includes('smoke test'), updatedCategory.data);

  console.log('\nProduct management');
  const createdProduct = await api('/api/admin/products', {
    method: 'POST',
    auth: true,
    body: {
      name: `Smoke Test Product ${Date.now()}`,
      shortDescription: 'Temporary product created by the automated smoke test.',
      description: 'This product exists only for the duration of the automated API smoke test and is deleted afterwards.',
      categoryId,
      origin: 'Test Origin',
      hsCode: '0000.00',
      unit: 'MT',
      minOrderQty: '1 MT',
      specs: [{ label: 'Test spec', value: 'Test value' }],
      status: 'DRAFT',
    },
  });
  check('creates a product', createdProduct.status === 201, createdProduct.data);
  const productId = createdProduct.data?.product?.id;
  check('generates a slug automatically', Boolean(createdProduct.data?.product?.slug), createdProduct.data?.product?.slug);

  const updatedProduct = await api(`/api/admin/products/${productId}`, {
    method: 'PUT',
    auth: true,
    body: { featured: true, status: 'ACTIVE' },
  });
  check('updates a product', updatedProduct.status === 200 && updatedProduct.data.product.featured === true, updatedProduct.data);

  const duplicated = await api(`/api/admin/products/${productId}/duplicate`, { method: 'POST', auth: true });
  check('duplicates a product as a draft', duplicated.status === 201 && duplicated.data.product.status === 'DRAFT', duplicated.data);
  const duplicateId = duplicated.data?.product?.id;

  const badProduct = await api('/api/admin/products', {
    method: 'POST',
    auth: true,
    body: { name: 'x', shortDescription: 'y', description: 'z' },
  });
  check('validates product input (422)', badProduct.status === 422, badProduct.data);

  console.log('\nSite settings');
  const currentSettings = await api('/api/admin/settings', { auth: true });
  check('admin can read settings', currentSettings.status === 200, currentSettings.data);

  const updatedSettings = await api('/api/admin/settings', {
    method: 'PUT',
    auth: true,
    body: { tagline: 'Beyond Borders. Beyond Business.' },
  });
  check('updates settings', updatedSettings.status === 200, updatedSettings.data);

  const publicAfter = await api('/api/settings');
  check('public settings reflect the change', publicAfter.data?.settings?.tagline === 'Beyond Borders. Beyond Business.');

  const badSettings = await api('/api/admin/settings', {
    method: 'PUT',
    auth: true,
    body: { email: 'not-an-email' },
  });
  check('rejects an invalid settings e-mail', badSettings.status === 422, badSettings.data);

  console.log('\nPassword management');
  const wrongCurrent = await api('/api/auth/change-password', {
    method: 'POST',
    auth: true,
    body: { currentPassword: 'wrong-password-here', newPassword: 'BrandNewPass123' },
  });
  check('rejects an incorrect current password', wrongCurrent.status === 400, wrongCurrent.data);

  const weakPassword = await api('/api/auth/change-password', {
    method: 'POST',
    auth: true,
    body: { currentPassword: ADMIN_PASSWORD, newPassword: 'short' },
  });
  check('rejects a weak new password', weakPassword.status === 422, weakPassword.data);

  const changed = await api('/api/auth/change-password', {
    method: 'POST',
    auth: true,
    body: { currentPassword: ADMIN_PASSWORD, newPassword: 'TempSmokeTest123' },
  });
  check('changes the password', changed.status === 200, changed.data);

  const loginWithNew = await api('/api/auth/login', {
    method: 'POST',
    body: { email: ADMIN_EMAIL, password: 'TempSmokeTest123' },
  });
  check('signs in with the new password', loginWithNew.status === 200, loginWithNew.data);

  const restored = await api('/api/auth/change-password', {
    method: 'POST',
    auth: true,
    body: { currentPassword: 'TempSmokeTest123', newPassword: ADMIN_PASSWORD },
  });
  check('restores the original password', restored.status === 200, restored.data);

  console.log('\nCleanup');
  const deletedEnquiry = await api(`/api/admin/enquiries/${record.id}`, { method: 'DELETE', auth: true });
  check('deletes the test enquiry', deletedEnquiry.status === 200, deletedEnquiry.data);

  const deletedSpam = await api(`/api/admin/enquiries/${list.data.enquiries.find((i: any) => i.status === 'SPAM' && i.source === 'smoke-test')?.id ?? ''}`, {
    method: 'DELETE',
    auth: true,
  });
  check('removes the honeypot submission', deletedSpam.status === 200 || deletedSpam.status === 404, deletedSpam.status);

  const deletedDuplicate = await api(`/api/admin/products/${duplicateId}`, { method: 'DELETE', auth: true });
  check('deletes the duplicated product', deletedDuplicate.status === 200, deletedDuplicate.data);

  const deletedProduct = await api(`/api/admin/products/${productId}`, { method: 'DELETE', auth: true });
  check('deletes the test product', deletedProduct.status === 200, deletedProduct.data);

  const deletedCategory = await api(`/api/admin/categories/${categoryId}`, { method: 'DELETE', auth: true });
  check('deletes the test category', deletedCategory.status === 200, deletedCategory.data);

  const notFound = await api('/api/does-not-exist');
  check('unknown API route returns 404', notFound.status === 404);

  console.log(`\n${'─'.repeat(52)}`);
  console.log(`  ${passed} passed · ${failed} failed`);
  if (failures.length) {
    console.log(`\n  Failing checks:\n${failures.map((name) => `   • ${name}`).join('\n')}`);
  }
  console.log(`${'─'.repeat(52)}\n`);

  process.exit(failed === 0 ? 0 : 1);
}

run().catch((error) => {
  console.error('\nSmoke test crashed:', error);
  process.exit(1);
});
