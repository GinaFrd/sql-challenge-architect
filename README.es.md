# SQL Trainer AI (Versión en Español)

[![React Badge](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![TypeScript Badge](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS Badge](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Gemini API Badge](https://img.shields.io/badge/Gemini_API-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![Firebase Badge](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)

Una aplicación interactiva diseñada para hacer que el aprendizaje de SQL sea una experiencia atractiva, personalizada e impulsada por IA. Va más allá de simples ejercicios para ofrecer múltiples modalidades de aprendizaje, incluyendo un entorno de práctica aislado (sandbox), rutas de carrera guiadas y tarjetas de conceptos. Actúa como un tutor personal de SQL que se adapta a tu nivel de habilidad e intereses.

## 📖 Sobre el Proyecto

SQL Trainer AI transforma la práctica de SQL de una tarea estática y genérica a un viaje dinámico y personalizado. Actúa como un tutor personal de SQL que se adapta a tu nivel de habilidad e intereses.

### Cómo Funciona: El Viaje del Usuario

1.  **Elige tu Camino:** El usuario comienza eligiendo cómo quiere aprender. Puede sumergirse en el **Entorno de Práctica Libre (Sandbox)** seleccionando un dominio de negocio y una dificultad, seguir una **Ruta de Aprendizaje** estructurada para un rol laboral específico, o reforzar sus conocimientos con **Tarjetas de Sintaxis y Conceptos de Negocio**.

2.  **Recibe un Escenario Realista:** Para ofrecer una ruta de aprendizaje estructurada y consistente, **eliminando al mismo tiempo los costos de API para la creación de ejercicios**, la aplicación sirve todos los desafíos exclusivamente desde un gran **banco de preguntas local** incorporado. Si un usuario completa todas las preguntas de una categoría, se le notifica y se le anima a probar otra categoría o a reiniciar su progreso.

3.  **Resuelve en el Entorno de Pruebas:** Los usuarios escriben su consulta SQL en un editor integrado con resaltado de sintaxis y formato legible. Pueden ejecutar su consulta contra una base de datos segura en el navegador (potenciada por `sql.js`) para un ciclo de retroalimentación instantáneo.

4.  **Obtén Retroalimentación Inteligente:** La consulta del usuario se envía a la API de Google Gemini para su validación. Para **prevenir el uso excesivo de la API y gestionar los costos**, la aplicación incluye un limitador de velocidad. Si un usuario excede el límite de solicitudes, la aplicación le informa de manera elegante que lo intente más tarde, asegurando una práctica ininterrumpida mientras se mantiene el control sobre los gastos de la API.

5.  **Aprende, Progresa y Compite:** A medida que los usuarios resuelven desafíos, desbloquean logros, se les anima a mantener rachas de práctica y pueden seguir su progreso detallado en un panel de control completo. Dominar un nivel de dificultad para una industria específica desbloquea el siguiente, creando un camino estructurado de principiante a avanzado.

Todo este ciclo se basa en un modelo freemium, que ofrece a los usuarios una muestra de las características avanzadas y un camino claro para convertirse en un miembro premium.

---

## ✨ Características Clave

*   **🧠 Banco de Ejercicios Local-First y Económico:** Todos los ejercicios se sirven desde un gran y completo **banco de preguntas local**, categorizado por industria y dificultad. Este enfoque **elimina las llamadas a la API para la generación de ejercicios**, proporcionando una experiencia de aprendizaje sin costos, funcional sin conexión y consistente.

*   **🚀 Sandbox de SQL Interactivo:** Utiliza **`sql.js` (WebAssembly)** para ejecutar un motor de base de datos SQL completo en el navegador. Esto permite la ejecución instantánea de consultas del lado del cliente sin carga en el servidor y una experiencia de usuario altamente receptiva.

*   **🤖 Validación por IA con Control de Costos:** Aprovecha la **API de Google Gemini** para proporcionar retroalimentación contextual y similar a la humana en las consultas de los usuarios.
    *   **Límite de Velocidad Integrado:** Incluye un limitador de velocidad del lado del cliente (simulado para la demo) para gestionar los costos y prevenir el abuso de la API, notificando al usuario de manera elegante cuando se alcanza el límite.

*   **📈 Opciones de Aprendizaje Estructurado:**
    *   **Práctica Libre (Sandbox):** Crea ejercicios personalizados eligiendo entre 9 contextos de industria y 3 niveles de dificultad para practicar a tu propio ritmo.
    *   **🎓 Rutas de Aprendizaje Guiadas:** Sigue currículos estructurados basados en roles populares del mundo de los datos como Analista de Datos. Cada ruta consiste en módulos con ejercicios preseleccionados para desarrollar progresivamente habilidades listas para el trabajo.

*   **🛠️ Herramientas de Práctica Diversas:**
    *   **Tarjetas de Sintaxis:** Repasa la sintaxis y los conceptos clave de SQL con tarjetas interactivas para construir una base sólida.
    *   **Conceptos de Negocio:** Ve más allá de la sintaxis para entender el "porqué" detrás de la consulta. Aprende cómo se utiliza SQL para resolver problemas de negocio del mundo real e impulsar decisiones.

*   **🏆 Sistema de Gamificación y Progresión:**
    *   **Logros:** Gana insignias por hitos como completar el primer desafío, usar un `JOIN` correctamente o dominar un nivel de dificultad. Los desbloqueos se celebran con un modal animado.
    *   **Rachas:** Notificaciones oportunas animan a los usuarios a mantener su racha de práctica y construir un hábito de aprendizaje constante.
    *   **Panel de Control Completo:** Un panel detallado visualiza métricas clave (tasa de éxito, tiempo total de práctica), grafica la actividad semanal, sigue el progreso por dificultad e incluso incluye una sección de "Errores Recientes" para una revisión específica.

*   **💾 Autenticación y Sincronización de Progreso:**
    *   **Modo Invitado:** Los nuevos usuarios pueden comenzar a practicar de inmediato. El progreso de los primeros 10 ejercicios se guarda localmente en el `localStorage` del navegador.
    *   **Aviso de Inicio de Sesión:** Después de completar 10 ejercicios, se pide a los invitados que inicien sesión para guardar su progreso.
    *   **Sincronización en la Nube (Simulada):** Los usuarios que han iniciado sesión guardan su progreso en un backend simulado en la nube (Firebase/Firestore). Cualquier progreso local de invitado se fusiona automáticamente en el primer inicio de sesión.

*   **💰 Modelo Freemium y Monetización:**
    *   **Acceso por Niveles:** Los ejercicios de nivel Principiante son siempre gratuitos para animar a los nuevos usuarios.
    *   **Prueba Gratuita de 30 Días:** Todos los usuarios (invitados o registrados) obtienen automáticamente una prueba gratuita de 30 días para los ejercicios premium de nivel `Intermedio` y `Avanzado`. El estado de la prueba se guarda en `localStorage` para los invitados y se sincroniza con la nube para los usuarios registrados.
    *   **Muro de Pago (Paywall):** Después de que expira la prueba, a los usuarios no premium que intentan acceder a un ejercicio premium se les muestra un modal de pago, instándolos a suscribirse.

*   **📊 Analíticas Profundas del Producto y Seguimiento de Eventos:**
    *   **Listo para Analíticas:** La aplicación está completamente instrumentada para enviar eventos clave (`inicio_prueba`, `bloqueo_muro_pago`, `conversion_exitosa`) a un servicio de análisis (actualmente simulado en la consola).
    *   **Visualización de Embudos:** Este enfoque basado en eventos permite la creación de embudos de conversión detallados para analizar todo el viaje del usuario.
    *   **Panel de Analíticas en la App:** Un panel dedicado de "Análisis" visualiza métricas clave de conversión de invitado a usuario registrado, incluyendo la tasa de enganche (% de usuarios que completan 10 ejercicios), la tasa de conversión y el tiempo promedio hasta el registro.

*   **🌐 Soporte Multilingüe:** Toda la interfaz de usuario, junto con todo el contenido de los ejercicios, está disponible tanto en inglés como en español.

> ⚠️ **Aviso:** Este proyecto utiliza la API de Google Gemini. Asegúrate de cumplir con los Términos de Servicio de IA Generativa de Google al desplegar y utilizar esta aplicación.

---

## 💎 Flujo de Lógica Freemium y de Prueba

La aplicación sigue una lógica clara para determinar si un usuario puede acceder a un desafío. Este flujo asegura que los usuarios gratuitos tengan una gran experiencia mientras se crean oportunidades para convertirlos en miembros premium.

```mermaid
graph TD
    A[El usuario selecciona un desafío <br> (Empresa y Dificultad)] --> B{¿La dificultad es 'Principiante'?};
    B -->|Sí| C[Acceso Permitido];
    B -->|No| D{¿El usuario es `isPremium`?};
    D -->|Sí| C;
    D -->|No| E{¿La prueba está activa? <br> (Date.now() < trialEndDate)};
    E -->|Sí| C;
    E -->|No| F[Acceso Denegado <br> Mostrar Modal de Pago];
```

---

## 🧰 Stack Tecnológico

| Capa | Tecnología |
|---|---|
| **Frontend** | React, TypeScript, Tailwind CSS |
| **Sandbox SQL en el Navegador** | `sql.js` (SQLite vía WebAssembly) |
| **Backend (Recomendado)** | Firebase Functions (Node.js) |
| **Base de Datos (Recomendada)** | Firestore |
| **Motor de IA** | API de Google Gemini |
| **Alojamiento** | Firebase Hosting |

---

## 🧩 Vista General de la Arquitectura

### Arquitectura Actual (Desarrollo/Demo)

Actualmente, la aplicación está configurada para ejecutarse **completamente en el lado del cliente** para facilitar el desarrollo y la demostración sin necesidad de configurar un backend.

*   **SQL en el Navegador:** Utiliza **`sql.js`** para crear una base de datos en memoria y aislada para la ejecución de consultas.
*   **Llamadas Directas a la API:** La aplicación llama directamente a la API de Google Gemini desde el frontend. **Nota:** Esto requiere una clave de API en el entorno local y **no es seguro para producción**.
*   **Backend y Persistencia Simulados:** La autenticación de usuarios, el almacenamiento en base de datos (Firebase Auth/Firestore) y servicios como la limitación de velocidad están **simulados** (`src/services/*.ts`). Esta configuración simulada utiliza el **`localStorage`** del navegador para simular sesiones de usuario y persistencia de datos.

### Arquitectura de Producción Recomendada

Para un despliegue en producción, es crucial proteger tu clave de API y gestionar los datos de los usuarios de forma segura. La siguiente arquitectura utiliza Firebase para crear una aplicación segura y escalable.

```mermaid
graph TD
    Usuario --> AppReact[App de React en Firebase Hosting];
    AppReact --> FuncionFirebase[Función de Firebase <br> (Proxy de API)];
    FuncionFirebase --> APIGemini[API de Google Gemini];
    AppReact --> Firestore[Firestore <br> (Progreso de Usuario, Estado Premium, etc.)];
    AppReact --> FirebaseAuth[Autenticación de Firebase];
```

---

## 📂 Estructura de Carpetas

El proyecto sigue una arquitectura estándar basada en componentes de React.

```
/
├── public/                # Activos estáticos
├── src/
│   ├── components/        # Componentes de React (Vistas, Modales, etc.)
│   │   ├── common/        # Componentes de UI reutilizables (Botón, Tarjeta, etc.)
│   │   └── icons/         # Componentes de iconos SVG
│   ├── hooks/             # Hooks de React personalizados (ej. useLocalStorage)
│   ├── learning-paths/    # Componentes y datos para la funcionalidad de Rutas de Aprendizaje
│   ├── services/          # Servicios para APIs externas (Gemini, Firebase Simulado)
│   ├── questionBank/      # Ejercicios predefinidos por industria/dificultad
│   ├── utils/             # Funciones de utilidad (ejecución de SQL, exportaciones)
│   ├── App.tsx            # Componente principal de la aplicación y lógica de estado
│   ├── achievements.ts    # Definiciones para el sistema de logros/insignias
│   ├── businessConceptsBank.ts # Datos para las tarjetas de conceptos de negocio
│   ├── constants.ts       # Constantes, textos de UI y prompts
│   ├── flashcardBank.ts   # Datos para las tarjetas de sintaxis
│   └── types.ts           # Definiciones de tipos de TypeScript
├── .env                   # Variables de entorno (Clave de API para desarrollo local)
├── index.html             # Archivo HTML principal
└── README.es.md           # Este archivo
```

---

## 🔥 Desarrollo Local y Despliegue a Producción

Este proyecto está configurado para dos modos principales: un modo de desarrollo local simple, solo del lado del cliente, y un despliegue a producción robusto y seguro.

### Ejecutar Localmente (Solo Lado del Cliente)

El código actual está listo para ejecutarse localmente sin ninguna configuración de backend.

1.  **Proporciona una Clave de API:** Debes tener una clave de API de Google Gemini. Crea un archivo llamado `.env` en la raíz del proyecto y añade tu clave:
    ```
    API_KEY=TU_CLAVE_DE_API_DE_GEMINI
    ```
2.  **Ejecuta el Servidor de Desarrollo:** Este proyecto está configurado para ejecutarse en un entorno de desarrollo web como StackBlitz o utilizando un servidor local que pueda manejar módulos ES. Simplemente abre el proyecto y se servirá automáticamente.

La aplicación utilizará el servicio simulado de Firebase (`src/services/firebase.ts`), que simula la autenticación de usuarios y el almacenamiento de datos utilizando el `localStorage` de tu navegador. Esto te permite probar todas las características de la aplicación, incluidos los estados de invitado y de usuario autenticado, sin una conexión de red a Firebase.

### Despliegue a Producción Recomendado (con Firebase)

Para pasar de la configuración local simulada a un entorno de producción seguro y escalable, deberías usar Firebase. Esta guía explica cómo desplegar la aplicación de forma segura utilizando Firebase Hosting para el frontend y Firebase Functions para proteger tu clave de API de Gemini.

#### Prerrequisitos

*   Un proyecto de Firebase. Crea uno en la [Consola de Firebase](https://console.firebase.google.com/).
*   Actualiza tu proyecto de Firebase al plan **Blaze (Pago por uso)**. Esto es necesario para usar Firebase Functions con secretos.
*   Instala la CLI de Firebase: `npm install -g firebase-tools`
*   Inicia sesión en Firebase: `firebase login`

#### Paso 1: Reactivar Firebase

1.  **Descomenta los SDKs de Firebase:** En `index.html`, descomenta las etiquetas de script de Firebase.
2.  **Restaura el Servicio de Firebase:** Reemplaza el contenido de `src/services/firebase.ts` con tu código de configuración real de Firebase que interactúa con los servicios en vivo de Firebase Auth y Firestore.

#### Paso 2: Inicializar Firebase en tu Proyecto

1.  En el directorio raíz de tu proyecto, ejecuta:
    ```sh
    firebase init
    ```
2.  Selecciona las siguientes características:
    *   `Hosting: Configure files for Firebase Hosting and (optionally) set up GitHub Action deploys.`
    *   `Functions: Configure a Cloud Functions directory and its dependencies.`
3.  Sigue las indicaciones:
    *   Vincula a tu proyecto de Firebase existente.
    *   **Hosting:**
        *   ¿Qué quieres usar como tu directorio público? `dist` (Esta es la salida de compilación predeterminada para Vite/herramientas de compilación modernas).
        *   ¿Configurar como una aplicación de una sola página (single-page app)? `Sí`.
        *   ¿Configurar compilaciones y despliegues automáticos con GitHub? `No` (para esta guía).
    *   **Functions:**
        *   ¿Qué lenguaje te gustaría usar? `TypeScript`.
        *   ¿Quieres usar ESLint? `Sí`.
        *   ¿Quieres instalar dependencias con npm ahora? `Sí`.

Esto creará un archivo `firebase.json` y un directorio `functions`.

#### Paso 3: Asegurar tu Clave de API de Gemini

Nunca expongas tu clave de API en el lado del cliente. Usaremos Firebase Functions para hacer llamadas a la API desde un entorno de backend seguro.

1.  Establece la clave de API de Gemini como un secreto en Firebase:
    ```sh
    firebase functions:secrets:set GEMINI_API_KEY
    ```
    Pega tu clave de API cuando se te solicite. Esto la almacena de forma segura.

2.  Concede a tu función acceso al secreto en `functions/src/index.ts`:
    ```typescript
    // Al principio de tu archivo functions/src/index.ts
    import {defineSecret} from "firebase-functions/v2/params";
    const GEMINI_API_KEY = defineSecret("GEMINI_API_KEY");
    ```

#### Paso 4: Crear la Cloud Function

1.  Reemplaza el contenido de `functions/src/index.ts` con una función que llame a la API de Gemini. Esta función actuará como un proxy.

    *Ejemplo de `functions/src/index.ts`:*
    ```typescript
    import {onRequest} from "firebase-functions/v2/https";
    import * as logger from "firebase-functions/logger";
    import {GoogleGenAI} from "@google/genai";

    // Define el secreto
    import {defineSecret} from "firebase-functions/v2/params";
    const GEMINI_API_KEY = defineSecret("GEMINI_API_KEY");

    export const generateGeminiContent = onRequest(
        {secrets: [GEMINI_API_KEY], cors: true}, // Habilita CORS fácilmente
        async (req, res) => {
            if (req.method === "OPTIONS") {
                res.status(204).send("");
                return;
            }

            try {
                // Inicializa Gemini AI dentro de la solicitud para obtener el valor de la clave
                const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY.value() });
                const {model, contents, config} = req.body;

                if (!contents) {
                    res.status(400).send("Falta 'contents' en el cuerpo de la solicitud");
                    return;
                }

                const response = await ai.models.generateContent({
                    model: model || "gemini-2.5-flash",
                    contents,
                    config,
                });

                res.status(200).json(response);
            } catch (error) {
                logger.error("Error al llamar a la API de Gemini:", error);
                res.status(500).send("Error Interno del Servidor");
            }
        },
    );
    ```

2.  **Modifica tu servicio de frontend (`src/services/geminiService.ts`)** para llamar a esta nueva Cloud Function en lugar de a la API de Gemini directamente. Necesitarás reemplazar las llamadas directas a `ai.models.generateContent` con llamadas `fetch` a la URL de tu función.

#### Paso 5: Compilar y Desplegar

1.  **Compila la App de React:**
    ```sh
    npm run build
    ```
    Esto crea la carpeta `dist`.

2.  **Despliega todo a Firebase:**
    ```sh
    firebase deploy
    ```
    ¡Este comando despliega tus archivos de Hosting, Cloud Function y configuraciones de secretos. Después del despliegue, obtendrás una URL para tu aplicación en vivo!

---

## 🛠️ Solución de Problemas

*   **El despliegue de Firebase falla con un error de permisos:**
    *   Asegúrate de que tu proyecto esté en el plan **Blaze (Pago por uso)**.
    *   Asegúrate de haber iniciado sesión con la cuenta correcta (`firebase login`).
    *   Verifica los permisos de IAM en la Consola de Google Cloud para tu proyecto de Firebase.

*   **Las llamadas a la API de Gemini fallan desde la función desplegada:**
    *   Verifica que el secreto esté configurado correctamente ejecutando `firebase functions:secrets:get GEMINI_API_KEY`.
    *   Revisa los registros de la función en la Consola de Firebase (`Functions` -> `Logs`) para ver mensajes de error detallados.
    *   Asegúrate de que la "Generative Language API" esté habilitada en tu proyecto de Google Cloud.

*   **Errores de CORS al ejecutar localmente:**
    *   La Cloud Function de ejemplo incluye cabeceras CORS. Para producción, deberías restringir esto a la URL de tu hosting para mayor seguridad.

---

## 🗺️ Hoja de Ruta y Mejoras Futuras

Este proyecto es una base sólida, ¡pero siempre hay espacio para crecer!

*   [x] **Explicaciones Impulsadas por IA:** Utiliza la API de Gemini para proporcionar una explicación personalizada de por qué la consulta *incorrecta* de un usuario falló.
*   [ ] **Tabla de Clasificación:** Añadir un elemento competitivo con una tabla de clasificación para los ejercicios completados.
*   [ ] **Más Tipos de Empresas:** Ampliar la variedad de escenarios de negocio.
*   [ ] **Soporte para Más Dialectos de SQL:** Añadir desafíos específicos para PostgreSQL, SQL Server, etc.