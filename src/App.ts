import './styles.css';
import { savePoint, getWalks, deletePointById } from './services/storage';
import { buildGoogleMapsUrl } from './services/portalProviders';
import { createHtmlReport } from './services/reportGenerator';

const app = document.createElement('div');
app.className = 'app-shell';
app.innerHTML = `
  <header>
    <h1>GeoProperty Scout</h1>
    <p>Captura puntos, agrupa paseos y genera reportes.</p>
  </header>
  <main>
    <section class="capture-card">
      <button id="captureButton" class="capture-button">Guardar punto actual</button>
      <p id="statusMessage" class="status-message"></p>
    </section>
    <section id="walksContainer" class="summary-card"></section>
  </main>
`;

document.body.appendChild(app);

const captureButton = document.getElementById('captureButton') as HTMLButtonElement;
const statusMessage = document.getElementById('statusMessage') as HTMLParagraphElement;
const walksContainer = document.getElementById('walksContainer') as HTMLDivElement;

const renderWalks = async () => {
  const walks = await getWalks();
  if (!walks.length) {
    walksContainer.innerHTML = '<p>No hay puntos guardados todavía. Pulsa el botón para comenzar.</p>';
    return;
  }

  walksContainer.innerHTML = walks
    .map(
      (walk) => `
      <div class="walk-block">
        <div class="walk-header">
          <div>
            <strong>${walk.title}</strong>
            <p>${walk.points.length} puntos · ${walk.date}</p>
          </div>
          <button class="secondary-btn" data-walk-id="${walk.id}">Exportar HTML</button>
        </div>
        <ul class="point-list">
          ${walk.points
            .map(
              (point) => `
            <li class="point-item">
              <div>
                <strong>Punto ${point.sequence}</strong>
                <p>${point.lat.toFixed(6)}, ${point.lng.toFixed(6)} · ${point.capturedAtLocal}</p>
                <p>Precisión: ±${point.accuracyMeters} m</p>
              </div>
              <div class="point-actions">
                <button data-lat="${point.lat}" data-lng="${point.lng}">Maps</button>
                <button data-copy="${point.lat}, ${point.lng}">Copiar</button>
                <button data-delete="${point.id}" data-walk="${walk.id}">Eliminar</button>
              </div>
            </li>
          `
            )
            .join('')}
        </ul>
      </div>
    `
    )
    .join('');
};

const showStatus = (message: string) => {
  statusMessage.textContent = message;
};

const capturePoint = async () => {
  captureButton.disabled = true;
  showStatus('Registrando...');
  try {
    const point = await savePoint();
    showStatus(`Punto ${point.sequence} guardado con precisión ±${point.accuracyMeters} m`);
    await renderWalks();
  } catch (error) {
    showStatus(`Error: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    captureButton.disabled = false;
  }
};

captureButton.addEventListener('click', capturePoint);

walksContainer.addEventListener('click', async (event) => {
  const target = event.target as HTMLElement;
  if (!target) return;

  const walkId = target.getAttribute('data-walk-id');
  if (walkId) {
    const walks = await getWalks();
    const walk = walks.find((item) => item.id === walkId);
    if (walk) {
      const blob = createHtmlReport(walk);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Busqueda${walk.date.replace(/-/g, '')}.html`;
      a.click();
      URL.revokeObjectURL(url);
    }
    return;
  }

  const lat = target.getAttribute('data-lat');
  const lng = target.getAttribute('data-lng');
  if (lat && lng) {
    window.open(buildGoogleMapsUrl(Number(lat), Number(lng)), '_blank');
    return;
  }

  const copyValue = target.getAttribute('data-copy');
  if (copyValue) {
    await navigator.clipboard.writeText(copyValue);
    showStatus('Coordenadas copiadas al portapapeles');
    return;
  }

  const pointId = target.getAttribute('data-delete');
  const walkData = target.getAttribute('data-walk');
  if (pointId && walkData) {
    await deletePointById(walkData, pointId);
    showStatus('Punto eliminado');
    await renderWalks();
  }
});

renderWalks();
