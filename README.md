# Portfolio de Alex Vicente López

Desarrollador Web Full-Stack Junior en Valencia. Este portfolio reúne mis proyectos, mi forma de trabajar, mi experiencia y mi CV, en español e inglés. [Portfolio](https://www.aleviclop.dev) · [LinkedIn](https://www.linkedin.com/in/aleviclop/) · [Contacto](mailto:alexviclop@gmail.com)

Cuatro proyectos tienen su caso de estudio:

- **LumaFlow Studio**, un CRM para estudios de foto y vídeo. [Código](https://github.com/AVL05/lumaflow-studio)
- **RaceFinder**, un buscador local de fotos de carreras por dorsal. [Código](https://github.com/AVL05/RaceFinder)
- **ECHO: The Awakening**, un escape room 3D en el navegador. [Código](https://github.com/AVL05/echo-the-awakening)
- **raw.vives**, mi archivo fotográfico. [Código](https://github.com/AVL05/raw.vives)

## Desarrollo local

Requiere Node.js 22 y pnpm 10.34.1. La web usa Next.js, React y Tailwind CSS.

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev --hostname 127.0.0.1 --port 3100
```

Abre [la versión local](http://127.0.0.1:3100/). La versión en inglés está en `/en`. Para servir una compilación de producción, ejecuta `pnpm build` y `pnpm start`.

El formulario envía con Resend desde el servidor. Usa `RESEND_API_KEY` y, si quieres otro destinatario, `CONTACT_TO_EMAIL`. Configúralas en `.env.local` únicamente para probar el envío real. `NEXT_PUBLIC_SITE_URL` permite cambiar el origen canónico y en producción debe ser `https://www.aleviclop.dev`.

## Mantenimiento

- `app/` contiene las rutas, los metadatos y la API de contacto. `components/` contiene las secciones.
- `lib/locales/` contiene los textos, con los casos en `cases.es.json` y `cases.en.json`. Actualiza el español y el inglés juntos. Las equivalencias de rutas se mantienen en `lib/i18n-paths.ts` y el SEO en `lib/seo.ts`.
- `components/corte/` contiene el nombre por capas, en CSS y en WebGL. Los dos leen su geometría de `lib/corte.ts`.
- `public/` contiene el CV, las capturas (`work/`) y las imágenes sociales (`og/`). Estas últimas se generan con `scripts/build-social-images.mjs`.
- Los criterios de contenido, diseño y trabajo se documentan en [PRODUCT.md](PRODUCT.md), [DESIGN.md](DESIGN.md) y [AGENTS.md](AGENTS.md).

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Las pruebas cubren el contacto con envío simulado, el SEO de todas las páginas, los casos de estudio, el cambio de idioma, la descarga del CV, el teclado, el movimiento reducido y la portada sin JavaScript.

## Publicación

GitHub Actions comprueba el código y ejecuta las pruebas. La publicación en Vercel se gestiona de forma explícita. Después de publicar, comprueba el dominio canónico, las páginas públicas de ambos idiomas, el sitemap, una redirección antigua y el formulario. Si una publicación rompe un recorrido principal, se puede volver al despliegue estable anterior en Vercel.

El código, el diseño y los contenidos están sujetos a todos los derechos reservados. [Licencia](LICENSE.md)
