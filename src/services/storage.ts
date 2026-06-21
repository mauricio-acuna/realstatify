import localforage from 'localforage';

export interface GeoPoint {
  id: string;
  walkId: string;
  sequence: number;
  lat: number;
  lng: number;
  accuracyMeters: number;
  capturedAt: string;
  capturedAtLocal: string;
  radiusKm: number;
  note: string;
  source: string;
}

export interface Walk {
  id: string;
  date: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  points: GeoPoint[];
}

const STORAGE_KEY = 'geoPropertyScout.walks';

localforage.config({
  name: 'GeoPropertyScout',
  storeName: 'walks'
});

const readWalks = async (): Promise<Walk[]> => {
  const value = await localforage.getItem<Walk[]>(STORAGE_KEY);
  return value ?? [];
};

const writeWalks = async (walks: Walk[]) => {
  await localforage.setItem(STORAGE_KEY, walks);
};

const createId = () => crypto.randomUUID();

const getToday = () => new Date().toISOString().slice(0, 10);

const formatLocalDateTime = (date: Date) => {
  return date.toLocaleString('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const getWalks = async (): Promise<Walk[]> => {
  return await readWalks();
};

export const savePoint = async (): Promise<GeoPoint> => {
  const position = await new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0
    });
  });

  const { latitude, longitude, accuracy } = position.coords;
  if (latitude === null || longitude === null) {
    throw new Error('No se ha podido obtener la geolocalización.');
  }

  const walks = await readWalks();
  const today = getToday();
  let walk = walks.find((item) => item.date === today);

  if (!walk) {
    walk = {
      id: createId(),
      date: today,
      title: `Paseo ${today}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      points: []
    };
    walks.push(walk);
  }

  const point: GeoPoint = {
    id: createId(),
    walkId: walk.id,
    sequence: walk.points.length + 1,
    lat: latitude,
    lng: longitude,
    accuracyMeters: Math.round(accuracy ?? 0),
    capturedAt: new Date().toISOString(),
    capturedAtLocal: formatLocalDateTime(new Date()),
    radiusKm: 10,
    note: '',
    source: 'manual_button'
  };

  walk.points.push(point);
  walk.updatedAt = new Date().toISOString();

  await writeWalks(walks);
  return point;
};

export const deletePointById = async (walkId: string, pointId: string): Promise<void> => {
  const walks = await readWalks();
  const walk = walks.find((item) => item.id === walkId);
  if (!walk) return;

  walk.points = walk.points.filter((point) => point.id !== pointId);
  walk.updatedAt = new Date().toISOString();

  await writeWalks(walks);
};
