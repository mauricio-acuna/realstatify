import { buildGoogleMapsUrl, buildIdealistaFallback, buildPortalSearchUrl } from '../src/services/portalProviders';

test('buildGoogleMapsUrl returns correct url', () => {
  expect(buildGoogleMapsUrl(41.0, 2.0)).toContain('query=41');
});

test('buildIdealistaFallback returns Google search url', () => {
  expect(buildIdealistaFallback(41.0, 2.0)).toContain('site%3Aidealista.com');
});

test('buildPortalSearchUrl returns fallback for fotocasa', () => {
  expect(buildPortalSearchUrl('fotocasa', 41.0, 2.0)).toContain('site%3Afotocasa.com');
});
