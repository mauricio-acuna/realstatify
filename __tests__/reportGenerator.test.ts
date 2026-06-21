import { createHtmlReport } from '../src/services/reportGenerator';

test('createHtmlReport returns valid blob content', () => {
  const walk = {
    id: 'walk-1',
    date: '2026-06-21',
    title: 'Paseo 2026-06-21',
    createdAt: '2026-06-21T00:00:00.000Z',
    updatedAt: '2026-06-21T00:00:00.000Z',
    points: [
      {
        id: 'point-1',
        walkId: 'walk-1',
        sequence: 1,
        lat: 41.2266371,
        lng: 1.5286051,
        accuracyMeters: 18,
        capturedAt: '2026-06-21T17:42:10.000Z',
        capturedAtLocal: '21/06/2026 17:42',
        radiusKm: 10,
        note: '',
        source: 'manual_button'
      }
    ]
  };

  const blob = createHtmlReport(walk as any);
  expect(blob).toBeInstanceOf(Blob);
  expect(blob.type).toBe('text/html;charset=utf-8');
});
