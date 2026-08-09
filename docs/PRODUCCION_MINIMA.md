# Guia de produccion minima

Esta guia documenta el paso a paso especifico para publicar `realstatify` como una primera salida a produccion liviana.

Referencia central: `mauricio-acuna/directToProd` mantiene el roadmap general y la version transversal de esta guia. Esta copia vive dentro del proyecto para que el despliegue pueda ejecutarse sin salir del repositorio.

## Decision recomendada

Usar Cloudflare Pages como primera salida a produccion.

Motivos:

- El proyecto es estatico: build `npm run build`, salida `dist`.
- No requiere backend, base de datos externa ni variables de entorno al inicio.
- Cloudflare Pages integra GitHub, SSL, previews y dominio propio con poca configuracion.
- El service worker actual registra `/sw.js` y cachea rutas raiz como `/`, `/index.html`, `/manifest.json`, `/icon.svg`. Esto funciona mejor si el sitio vive en la raiz de un dominio o subdominio, por ejemplo `https://realstatify.pages.dev` o `https://realstatify.tudominio.com`.
- GitHub Pages tambien sirve, pero si se publica como `https://mauricio-acuna-labs.github.io/realstatify/`, hay que ajustar rutas base y service worker para subcarpeta.

## Produccion minima aceptada

No se considera listo hasta cumplir:

- `main` esta actualizado.
- `npm ci` funciona.
- `npm run lint` funciona o sus errores estan documentados.
- `npm run test` funciona o sus errores estan documentados.
- `npm run build` genera `dist`.
- `npm run preview` permite revisar localmente el build.
- La app esta publicada en una URL HTTPS.
- El service worker no rompe la carga inicial.
- La app funciona en movil.
- La captura de ubicacion pide permisos correctamente.
- Los datos guardados localmente sobreviven al refresh.
- Existe un procedimiento de rollback simple.
- El costo esperado es USD 0, salvo dominio.

## 1. Preparar ambiente local

Requisitos:

- Node.js 20 LTS o superior.
- npm.
- Git.
- Acceso al repo `mauricio-acuna/realstatify`.
- Cuenta Cloudflare si se usara Cloudflare Pages.

Clonar:

```powershell
git clone https://github.com/mauricio-acuna-labs/realstatify.git
cd realstatify
```

Instalar dependencias:

```powershell
npm ci
```

Si falla, verificar:

```powershell
node --version
npm --version
```

## 2. Validar calidad minima

Ejecutar:

```powershell
npm run lint
npm run test
npm run build
```

Reglas:

- Si falla `build`, no se despliega.
- Si falla `test` o `lint`, se corrige o se documenta la deuda antes del deploy.

Probar build local:

```powershell
npm run preview
```

Abrir:

```text
http://localhost:4173
```

Validar:

- La app carga sin pantalla en blanco.
- No hay errores criticos en consola.
- Se puede crear un paseo o registro.
- Se puede guardar una nota.
- Se puede refrescar y conservar datos.
- Se puede exportar reporte HTML, CSV o JSON si la funcion esta disponible.

## 3. Revisar PWA antes de publicar

Archivos relevantes:

```text
public/sw.js
public/manifest.json
public/icon.svg
src/main.ts
```

Puntos criticos:

- `src/main.ts` registra `/sw.js`.
- `public/sw.js` cachea `/`, `/index.html`, `/manifest.json`, `/icon.svg`.

Conclusion:

- En Cloudflare Pages con dominio raiz o subdominio dedicado no hace falta tocar esto.
- En GitHub Pages bajo `/realstatify/`, si no se ajusta, el service worker puede intentar cachear rutas incorrectas.

## 4. Deploy recomendado en Cloudflare Pages

En Cloudflare:

1. Entrar a Cloudflare Dashboard.
2. Ir a `Workers & Pages`.
3. Seleccionar `Create application`.
4. Elegir `Pages`.
5. Elegir `Connect to Git`.
6. Conectar GitHub si no esta conectado.
7. Seleccionar `mauricio-acuna/realstatify`.
8. Configurar:

```text
Project name: realstatify
Production branch: main
Framework preset: Vite
Build command: npm run build
Build output directory: dist
Root directory: /
Environment variables: ninguna al inicio
```

9. Click en `Save and Deploy`.

Resultado esperado:

```text
https://realstatify.pages.dev
```

## 5. Validacion post-deploy

Abrir la URL publica y revisar:

- Carga inicial.
- Navegacion.
- Permiso de ubicacion.
- Guardado local.
- Exportacion.
- Refresh.
- Uso desde movil.

En DevTools revisar:

```text
Application -> Service Workers
Application -> Storage
Console
Network
```

Debe cumplirse:

- No hay errores 404 para `sw.js`, `manifest.json` o `icon.svg`.
- El service worker queda registrado.
- La app funciona despues de refresh.
- HTTPS activo.

## 6. Dominio opcional

Si ya existe dominio:

1. En Cloudflare Pages, abrir el proyecto.
2. Ir a `Custom domains`.
3. Agregar subdominio:

```text
realstatify.tudominio.com
```

4. Si el dominio esta en Cloudflare DNS, Cloudflare puede crear el registro automaticamente.
5. Si el dominio esta fuera de Cloudflare, crear el CNAME indicado por Cloudflare.

Recomendacion:

```text
realstatify.tudominio.com -> realstatify.pages.dev
```

No usar todavia el dominio raiz principal si estas probando.

## 7. Rollback

Rollback simple en Cloudflare:

1. Entrar al proyecto en Cloudflare Pages.
2. Ir a `Deployments`.
3. Buscar el ultimo deploy bueno.
4. Seleccionar `Rollback to this deployment`.

Rollback por Git:

```powershell
git log --oneline
git revert <commit_malo>
git push origin main
```

Regla:

- Para aprender, preferir `git revert` en vez de reescribir historia.
- Cloudflare redeploya automaticamente al recibir el push.

## Alternativa: GitHub Pages

Usar solo si se quiere mantener todo dentro de GitHub.

Advertencia:

- Si se publica como `https://mauricio-acuna-labs.github.io/realstatify/`, Vite necesita `base: '/realstatify/'`.
- El service worker actual usa rutas absolutas (`/sw.js`, `/manifest.json`), por lo que tambien conviene ajustarlo para subcarpeta o usar un dominio propio en GitHub Pages.

### GitHub Pages con dominio propio

Si se usa dominio propio o subdominio apuntado a GitHub Pages, se puede mantener `base: '/'`.

Ejemplo:

```text
https://realstatify.tudominio.com
```

Pasos:

1. En GitHub, ir a `Settings -> Pages`.
2. En `Build and deployment`, elegir `GitHub Actions`.
3. Crear `.github/workflows/deploy.yml`.
4. Usar Node LTS, `npm ci`, `npm run build` y publicar `dist`.
5. Revisar `Actions`.
6. Revisar URL publicada.

## Checklist final

```md
## realstatify produccion minima

- Fecha:
- Repo:
- Branch:
- Commit:
- Plataforma:
- URL:
- Dominio propio:
- Build command:
- Output directory:
- Variables de entorno:
- Costo mensual esperado:
- Responsable:

### Validaciones

- npm ci:
- npm run lint:
- npm run test:
- npm run build:
- npm run preview:
- HTTPS:
- Service worker:
- Manifest:
- Movil:
- Geolocalizacion:
- Persistencia local:
- Exportacion:
- Rollback probado:
```

## Orden exacto recomendado

1. Clonar repo.
2. Ejecutar `npm ci`.
3. Ejecutar `npm run lint`.
4. Ejecutar `npm run test`.
5. Ejecutar `npm run build`.
6. Ejecutar `npm run preview`.
7. Revisar app en escritorio.
8. Revisar app en movil.
9. Crear proyecto Cloudflare Pages.
10. Conectar repo `realstatify`.
11. Configurar `npm run build` y `dist`.
12. Deploy.
13. Validar URL `pages.dev`.
14. Probar service worker, manifest y storage.
15. Agregar dominio opcional.
16. Documentar URL, commit y costo.
17. Definir rollback.
