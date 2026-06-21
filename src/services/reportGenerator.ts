import type { Walk } from './storage';

const createLink = (label: string, url: string) => `<a href="${url}" target="_blank" rel="noreferrer">${label}</a>`;

export const createHtmlReport = (walk: Walk): Blob => {
  const rows = walk.points
    .map(
      (point) => `<tr>
        <td>${point.sequence}</td>
        <td>${point.lat.toFixed(6)}</td>
        <td>${point.lng.toFixed(6)}</td>
        <td>${point.capturedAtLocal}</td>
        <td>±${point.accuracyMeters} m</td>
      </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Reporte ${walk.title}</title>
    <style>
      body { font-family: Arial, sans-serif; padding: 16px; color: #111827; background: #f8fafc; }
      table { width: 100%; border-collapse: collapse; margin-top: 16px; }
      th, td { border: 1px solid #d1d5db; padding: 10px; text-align: left; }
      th { background: #e2e8f0; }
      a { color: #0a4f7a; text-decoration: none; }
    </style>
  </head>
  <body>
    <h1>Reporte ${walk.title}</h1>
    <p>Fecha: ${walk.date}</p>
    <p>Puntos: ${walk.points.length}</p>
    <table>
      <thead>
        <tr>
          <th>Punto</th>
          <th>Latitud</th>
          <th>Longitud</th>
          <th>Hora</th>
          <th>Precisión</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  </body>
</html>`;

  return new Blob([html], { type: 'text/html;charset=utf-8' });
};
