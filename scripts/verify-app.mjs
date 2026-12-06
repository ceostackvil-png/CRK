const BASE = 'http://localhost:3000';

const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/advocates',
  '/advocates/principal-advocate-placeholder',
  '/practice-areas',
  '/practice-areas/civil-law',
  '/insights',
  '/legal-library',
  '/legal-library/supreme-court-of-india',
  '/legal-updates',
  '/court-directory',
  '/contact',
  '/disclaimer',
  '/privacy-policy',
  '/terms',
  '/te',
  '/te/about',
  '/te/advocates',
  '/te/advocates/principal-advocate-placeholder',
  '/te/practice-areas',
  '/te/practice-areas/civil-law',
  '/te/insights',
  '/te/legal-library',
  '/te/legal-library/supreme-court-of-india',
  '/te/legal-updates',
  '/te/court-directory',
  '/te/contact',
  '/te/disclaimer',
  '/te/privacy-policy',
  '/te/terms',
];

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function run() {
  console.log('1. Verifying all 30 bilingual public routes + SEO tags...');
  for (const route of PUBLIC_ROUTES) {
    const res = await fetch(`${BASE}${route}`);
    assert(res.status === 200, `${route} returned ${res.status}`);
    const html = await res.text();
    assert(html.includes('<title>'), `${route} missing <title>`);
    assert(html.includes('name="description"'), `${route} missing meta description`);
    assert(html.includes('rel="canonical"'), `${route} missing canonical link`);
    assert(html.includes('hrefLang="en-IN"'), `${route} missing en-IN hreflang`);
    assert(html.includes('hrefLang="te-IN"'), `${route} missing te-IN hreflang`);
    assert(!html.includes('DEMO-OS-2026-104'), `${route} leaked private demo case`);
  }
  console.log(`   PASS: All ${PUBLIC_ROUTES.length} public routes returned 200 with SEO & hreflang metadata.`);

  console.log('2. Verifying sitemap.xml, robots.txt, and search API...');
  const sitemapRes = await fetch(`${BASE}/sitemap.xml`);
  assert(sitemapRes.status === 200, 'sitemap.xml status');
  const sitemapXml = await sitemapRes.text();
  assert(sitemapXml.includes('/te/practice-areas/civil-law'), 'sitemap includes Telugu routes');
  assert(!sitemapXml.includes('/client/'), 'sitemap excludes /client/');
  assert(!sitemapXml.includes('/admin/'), 'sitemap excludes /admin/');

  const robotsRes = await fetch(`${BASE}/robots.txt`);
  const robotsTxt = await robotsRes.text();
  assert(robotsTxt.includes('Disallow: /client/'), 'robots disallows /client/');
  assert(robotsTxt.includes('Disallow: /admin/'), 'robots disallows /admin/');

  const searchRes = await fetch(`${BASE}/api/search?q=civil`);
  const searchJson = await searchRes.json();
  assert(searchJson.practiceAreas?.length >= 1, 'search returned civil law');
  assert((searchJson.articles?.length || 0) === 0, 'unpublished articles excluded from search');
  console.log('   PASS: sitemap.xml, robots.txt, and /api/search verified.');

  console.log('3. Verifying unauthenticated protection & X-Robots-Tag...');
  const unauthClient = await fetch(`${BASE}/client/dashboard`, { redirect: 'manual' });
  assert(unauthClient.status === 307, `unauth /client/dashboard expected 307 got ${unauthClient.status}`);
  assert(
    unauthClient.headers.get('x-robots-tag')?.includes('noindex'),
    'client routes carry noindex header'
  );

  const unauthAdminApi = await fetch(`${BASE}/api/admin/overview`);
  assert(unauthAdminApi.status === 401, 'unauth /api/admin/overview returns 401');
  console.log('   PASS: Unauthenticated protection verified.');

  console.log('4. Verifying Client Portal login, pages, RBAC, and expiring signed URL...');
  const clientLoginRes = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'client.demo@crklawchambers.example',
      password: 'ClientDemo#2026!',
      portal: 'client',
    }),
  });
  assert(clientLoginRes.status === 200, 'client login succeeded');
  const clientCookie = clientLoginRes.headers.get('set-cookie')?.split(';')[0];
  assert(clientCookie, 'client session cookie set');

  for (const p of ['/client/dashboard', '/client/cases', '/client/documents', '/client/calendar', '/client/messages', '/client/settings']) {
    const r = await fetch(`${BASE}${p}`, { headers: { Cookie: clientCookie } });
    assert(r.status === 200, `client route ${p} returned ${r.status}`);
  }

  // Verify client cannot access admin API
  const clientToAdmin = await fetch(`${BASE}/api/admin/overview`, {
    headers: { Cookie: clientCookie },
  });
  assert(clientToAdmin.status === 403, `client calling admin API expected 403 got ${clientToAdmin.status}`);

  // Verify messaging fetch
  const msgRes = await fetch(`${BASE}/api/messages`, { headers: { Cookie: clientCookie } });
  assert(msgRes.status === 200, 'client messages API succeeded');
  console.log('   PASS: Client Portal routes, signed auth, and RBAC verified.');

  console.log('5. Verifying Content Editor compliance gate & Super Admin CMS...');
  const editorLoginRes = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'editor@crklawchambers.example',
      password: 'ChambersEditor#2026!',
      portal: 'admin',
    }),
  });
  assert(editorLoginRes.status === 200, 'editor login succeeded');
  const editorCookie = editorLoginRes.headers.get('set-cookie')?.split(';')[0];

  const editorOverview = await fetch(`${BASE}/api/admin/overview`, {
    headers: { Cookie: editorCookie },
  });
  const editorData = await editorOverview.json();
  const sampleArticle = editorData.articles[0];

  // Editor attempting to APPROVE article must be blocked (403)
  const blockedApprove = await fetch(`${BASE}/api/admin/cms`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: editorCookie },
    body: JSON.stringify({
      action: 'saveArticle',
      payload: {
        id: sampleArticle.id,
        titleEn: sampleArticle.titleEn,
        publicationStatus: 'APPROVED',
      },
    }),
  });
  assert(blockedApprove.status === 403, `content editor approve expected 403 got ${blockedApprove.status}`);

  // Admin login & signed document test
  const adminLoginRes = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@crklawchambers.example',
      password: 'ChambersAdmin#2026!',
      portal: 'admin',
    }),
  });
  assert(adminLoginRes.status === 200, 'admin login succeeded');
  const adminCookie = adminLoginRes.headers.get('set-cookie')?.split(';')[0];

  const adminOv = await fetch(`${BASE}/api/admin/overview`, {
    headers: { Cookie: adminCookie },
  });
  assert(adminOv.status === 200, 'admin overview 200');
  const adminJson = await adminOv.json();
  assert(adminJson.practiceAreas.length === 14, '14 practice areas configured');
  assert(adminJson.articles.length === 15, '15 legal journal templates configured');
  assert(adminJson.documents.length >= 1, 'demo vault document present');

  const signRes = await fetch(`${BASE}/api/documents/sign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
    body: JSON.stringify({ documentId: adminJson.documents[0].id }),
  });
  assert(signRes.status === 200, 'signed URL issued');
  const { url: signedUrl } = await signRes.json();
  const dlRes = await fetch(`${BASE}${signedUrl}`, { headers: { Cookie: adminCookie } });
  assert(dlRes.status === 200, 'expiring signed download succeeded');
  const dlText = await dlRes.text();
  assert(dlText.includes('CRK LAW CHAMBERS'), 'downloaded vault document matches content');

  console.log('   PASS: Compliance gate, Admin CMS, 14 practice areas, 15 article templates, and signed vault download all verified.');
  console.log('ALL AUTOMATED FULL-STACK CHECKS PASSED!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
