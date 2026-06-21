<template>
  <div class="app-shell">
    <header>
      <h1>GeoProperty Scout</h1>
      <p>Captura puntos, agrupa paseos y genera reportes.</p>
    </header>

    <main>
      <section class="capture-card">
        <button class="capture-button" @click="capturePoint" :disabled="loading">
          {{ loading ? 'Registrando...' : 'Guardar punto actual' }}
        </button>
        <p class="status-message" v-if="statusMessage">{{ statusMessage }}</p>
      </section>

      <section class="summary-card" v-if="walks.length">
        <h2>Paseos</h2>
        <div v-for="walk in walks" :key="walk.id" class="walk-block">
          <div class="walk-header">
            <div>
              <strong>{{ walk.title }}</strong>
              <p>{{ walk.points.length }} puntos · {{ walk.date }}</p>
            </div>
            <button class="secondary-btn" @click="exportHtml(walk.id)">Exportar HTML</button>
          </div>

          <ul class="point-list">
            <li v-for="point in walk.points" :key="point.id" class="point-item">
              <div>
                <strong>Punto {{ point.sequence }}</strong>
                <p>{{ point.lat.toFixed(6) }}, {{ point.lng.toFixed(6) }} · {{ point.capturedAtLocal }}</p>
                <p>Precisión: ±{{ point.accuracyMeters }} m</p>
              </div>
              <div class="point-actions">
                <button @click="openMaps(point)">Maps</button>
                <button @click="copyCoords(point)">Copiar</button>
                <button @click="deletePoint(walk.id, point.id)">Eliminar</button>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <section class="empty-state" v-else>
        <p>No hay puntos guardados todavía. Pulsa el botón para comenzar.</p>
      </section>
    </main>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue';
import { getWalks, savePoint, deletePointById } from './services/storage';
import { buildGoogleMapsUrl, buildIdealistaFallback, buildPortalSearchUrl } from './services/portalProviders';
import { createHtmlReport } from './services/reportGenerator';

export default defineComponent({
  setup() {
    const walks = ref<Array<any>>([]);
    const statusMessage = ref('');
    const loading = ref(false);

    const loadWalks = async () => {
      walks.value = await getWalks();
    };

    const capturePoint = async () => {
      loading.value = true;
      statusMessage.value = '';

      try {
        const point = await savePoint();
        await loadWalks();
        statusMessage.value = `Punto ${point.sequence} guardado con precisión ±${point.accuracyMeters} m`;
      } catch (error) {
        statusMessage.value = `Error: ${error instanceof Error ? error.message : String(error)}`;
      } finally {
        loading.value = false;
      }
    };

    const deletePoint = async (walkId: string, pointId: string) => {
      await deletePointById(walkId, pointId);
      await loadWalks();
    };

    const openMaps = (point: any) => {
      window.open(buildGoogleMapsUrl(point.lat, point.lng), '_blank');
    };

    const copyCoords = async (point: any) => {
      await navigator.clipboard.writeText(`${point.lat}, ${point.lng}`);
      statusMessage.value = 'Coordenadas copiadas al portapapeles';
    };

    const exportHtml = async (walkId: string) => {
      const walk = walks.value.find((item) => item.id === walkId);
      if (walk) {
        const blob = createHtmlReport(walk);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Busqueda${walk.date.replace(/-/g, '')}.html`;
        a.click();
        URL.revokeObjectURL(url);
      }
    };

    onMounted(loadWalks);

    return {
      walks,
      statusMessage,
      loading,
      capturePoint,
      deletePoint,
      openMaps,
      copyCoords,
      exportHtml
    };
  }
});
</script>

<style>
:root {
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  color: #1f2937;
  background: #f8fafc;
}

body {
  margin: 0;
}

.app-shell {
  max-width: 760px;
  margin: 0 auto;
  padding: 20px;
}

header {
  margin-bottom: 24px;
}

.capture-card,
.summary-card,
.empty-state {
  background: #ffffff;
  border-radius: 18px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
  padding: 20px;
  margin-bottom: 20px;
}

.capture-button {
  width: 100%;
  border: none;
  border-radius: 14px;
  padding: 18px 16px;
  font-size: 1.05rem;
  background: #0a4f7a;
  color: white;
  cursor: pointer;
}

.capture-button:disabled {
  opacity: 0.6;
  cursor: progress;
}

.walk-block {
  border-top: 1px solid #e5e7eb;
  padding-top: 16px;
  margin-top: 16px;
}

.walk-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.point-list {
  list-style: none;
  padding: 0;
  margin: 16px 0 0;
}

.point-item {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f1f5f9;
}

.point-actions button,
.secondary-btn {
  border: 1px solid #0a4f7a;
  background: transparent;
  color: #0a4f7a;
  border-radius: 10px;
  padding: 8px 12px;
  cursor: pointer;
}

.status-message {
  margin-top: 12px;
  color: #0f172a;
}
</style>
