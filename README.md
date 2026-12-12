# FORMA — Seguimiento de entrenamientos

Aplicación frontend React para descubrir rutinas, consultar sus ejercicios y calorías, y organizar el avance semanal.

La aplicación tiene pantallas independientes para **Entrenamientos**, **Mi plan** e **Informe**. En Entrenamientos se pueden seleccionar una o más rutinas y pulsar **Listo** para pasarlas a Mi plan. Allí, cada rutina se marca como lista; al completar todo, se selecciona **Terminar plan** para generar el comprobante diario y guardar el avance. Después se puede iniciar otro plan, conservando una copia del anterior. El informe muestra gráficos, actividad por día y acumulados mensuales; se puede cambiar el mes para revisar el historial. Los datos se conservan en el navegador.

## Arquitectura por servicios

El frontend se comunica con dos servicios desacoplados que representan microservicios del dominio Fitness:

- **Catálogo de entrenamientos (REST):** `GET /api/workouts`, título, duración, categoría y nivel.
- **Detalle de entrenamiento (GraphQL):** `POST /graphql`, ejercicios, series, repeticiones y calorías por identificador.

Los adaptadores viven separados en `src/services` y sus respuestas mock están agrupadas en `src/mocks`. El catálogo REST y los detalles GraphQL representan servicios independientes, como en la arquitectura modular de microservicios del trabajo anterior.

La carpeta `public` contiene únicamente `mockServiceWorker.js`, el archivo técnico generado por MSW que el navegador debe descargar para activar las simulaciones. Los handlers con los datos y contratos mock están en `src/mocks/handlers.js`; por eso la lógica mock pertenece al paquete `src/mocks` y no a `public`.

## Estructura del código

En la raíz, `scripts/verificar-calidad.ps1` agrupa las comprobaciones habituales de Windows. Dentro de `src` se mantiene esta organización:

```text
src/
├── components/  componentes visuales reutilizables
├── contexts/    estado compartido del plan semanal
├── data/        rutinas locales de respaldo
├── mocks/       handlers MSW para navegador y Jest
├── pages/       pantallas de entrenamientos, plan e informe
├── services/    clientes de los servicios REST y GraphQL
├── styles/      estilos globales
├── test/        pruebas unitarias y configuración de Jest
├── utils/       filtros y reglas del plan
├── App.jsx
└── main.jsx
```

Los comentarios agregados al código están en español. El archivo `public/mockServiceWorker.js` es código generado por MSW; se conserva tal como lo entrega la herramienta para poder actualizarlo correctamente.

## Abrir en IntelliJ IDEA

Abre la carpeta raíz `fitness-egor-llancapichun-pfy2202` en IntelliJ IDEA. Usa Node.js 20 o superior y ejecuta:

```bash
npm install
npm run dev
```

Abre la dirección que informa Vite (por defecto `http://localhost:5173`).

## Calidad y pruebas

En Windows, las comprobaciones unitarias y de compilación se pueden ejecutar juntas desde la carpeta raíz:

```powershell
.\scripts\verificar-calidad.ps1
```

Para Cypress, inicia primero `npm run dev` y en otra terminal ejecuta `npm run test:e2e`.

También puedes ejecutar los comandos por separado:

```bash
npm run lint
npm test
npm run build
```

## Publicación en GitHub Pages

El flujo `.github/workflows/deploy-pages.yml` publica automáticamente el sitio cuando se actualiza la rama `main`. En GitHub, habilita Pages desde **Settings → Pages → Build and deployment → GitHub Actions**. Una vez finalizada la ejecución del flujo, el sitio estará disponible en `https://egor-ll.github.io/Exp3_S8_FrontendII/`.

La versión publicada utiliza MSW para simular los servicios REST y GraphQL, por lo que no requiere un servidor backend.

Jest y React Testing Library prueban los servicios, componentes e interacciones. El umbral de cobertura está configurado en 90% para sentencias, funciones y líneas (y 85% para ramas). Cypress cubre seis flujos principales desde la perspectiva del usuario, incluida la navegación desde Informe a Mi plan.

## Entrega GitHub

Nombre sugerido solicitado por la pauta: `fitness-egor-llancapichun-pfy2202`. Crea el repositorio con ese nombre y publica esta carpeta para compartir la URL con el docente.
