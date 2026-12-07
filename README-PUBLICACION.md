# Clic Seguro — publicación de cuatro interfaces

Este paquete reúne las cuatro aplicaciones exportadas de Google AI Studio y prepara su publicación como un único sitio en GitHub Pages.

## Estructura

- `index.html`: página inicial con los cuatro enlaces.
- `web/`: Centro de Control.
- `crm/`: interfaz CRM.
- `erp/`: interfaz ERP.
- `presentacion/`: presentación interactiva del Plan de Evaluación.
- `.github/workflows/deploy-pages.yml`: construye las aplicaciones y publica el sitio automáticamente.

## Cómo integrarlo en tu repositorio

1. Descarga y descomprime este paquete.
2. Abre tu repositorio `clic-seguro` en GitHub: https://github.com/Alfredo-2026/clic-seguro
3. Sube **el contenido** de esta carpeta a la raíz del repositorio. Deben quedar `index.html`, las carpetas `web`, `crm`, `erp`, `presentacion` y `.github` al mismo nivel. No subas la carpeta contenedora `clic-seguro-deploy` como un nivel adicional.
4. Confirma los cambios en la rama `main`.
5. En GitHub entra a **Settings → Pages** y en **Build and deployment → Source** selecciona **GitHub Actions**.
6. Abre la pestaña **Actions** y espera a que termine el flujo **Publicar interfaces en GitHub Pages** (marca verde).
7. La dirección general será `https://alfredo-2026.github.io/clic-seguro/` y las interfaces quedarán en:
   - `/web/`
   - `/crm/`
   - `/erp/`
   - `/presentacion/`

> Si tu repositorio usa una rama principal distinta de `main`, cambia `branches: [main]` en `.github/workflows/deploy-pages.yml` para que coincida.

## Importante

- Los visitantes solo necesitan un navegador; no necesitan Node.js ni instalar React.
- GitHub Actions instala las dependencias y genera las versiones listas para publicar.
- Las interfaces conservan sus datos de demostración. La publicación estática no crea por sí sola una base de datos, un servidor, autenticación real ni comunicación con los dispositivos LoRa.
- No publiques claves privadas ni archivos `.env` con secretos. El paquete no incluye credenciales privadas.
