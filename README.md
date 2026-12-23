# WhatsApp Helpdesk

[![CI](https://github.com/maurolores92/multitenant-whatsapp-ai-helpdesk-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/maurolores92/multitenant-whatsapp-ai-helpdesk-frontend/actions/workflows/ci.yml)

Panel para atender clientes por WhatsApp con ayuda de IA. La IA responde las consultas, crea los tickets y deriva a una persona cuando hace falta; el equipo sigue todo desde un mismo lugar.

Está pensado para empresas de servicio técnico de impresoras: conoce a los clientes, sus equipos y el tipo de contrato que tiene cada uno.

La API está en [multitenant-whatsapp-ai-helpdesk-backend](https://github.com/maurolores92/multitenant-whatsapp-ai-helpdesk-backend) (NestJS, PostgreSQL, WhatsApp Cloud API y Gemini).

![Panel de Soporte Técnico con chats, tickets y conversaciones por día](docs/panel.png)

## Qué se puede hacer

- **Chats:** ver las conversaciones en tiempo real, tomar una para responder en persona y devolverla después a la IA. Se adapta al celular.
- **Tickets de soporte:** seguir los que crea la IA, con prioridad, equipo y motivo, y avisar al cliente por WhatsApp cuando tiene orden de servicio.
- **Pedidos de insumos:** gestionar las solicitudes de compra que llegan por chat.
- **Clientes y equipos:** consultar la ficha de cada cliente, sincronizada a diario con el ERP.
- **Contadores:** pedir cada mes las lecturas de las impresoras con mensajes programados y ver quién no respondió.
- **Clientes VIP:** marcar los contactos a los que siempre responde una persona.
- **Entrenamiento de la IA:** cargar reglas, conocimiento técnico y ejemplos, y probar las respuestas en un simulador.
- **Usuarios y permisos:** elegir qué módulos y acciones tiene cada operador.

Cada módulo, como Soporte Técnico o Contadores, tiene su propia línea de WhatsApp y su propia IA.

### El chat en el celular

<p>
  <img src="docs/chat-bandeja.png" alt="Bandeja de conversaciones en el celular" width="300">
  <img src="docs/chat-celular.png" alt="Conversación atendida por la IA que espera a un operador" width="300">
</p>

### Permisos por persona

![Edición de los permisos de un operador, agrupados por módulo](docs/permisos.png)

Las capturas usan datos inventados.

## Demo

**[Ver la demo](https://whatsapp-ai-helpdesk.vercel.app)**: el botón **Probar la demo** abre el panel completo en el navegador, sin registro ni backend, con datos inventados. Los cambios quedan solo en ese navegador y se pueden reiniciar desde el menú del usuario.

La demo no incluye el entrenamiento de la IA, la conexión con WhatsApp, la sincronización con el ERP ni los archivos Excel, porque dependen de servicios externos. Las respuestas de la IA que se ven en los chats son ejemplos.

## Tecnologías

Next.js 16 (Pages Router) · React 19 · TypeScript · MUI 9 · React Hook Form · Yup · CASL · Socket.IO · Recharts

La interfaz parte de la plantilla comercial [Vuexy](https://themeforest.net/item/vuexy-vuejs-html-laravel-admin-dashboard-template/23328599), adaptada a este proyecto. La uso con una licencia comprada; la plantilla no es de mi autoría y conserva su propia licencia.

## Ponerlo en marcha

Necesitas Node.js 26, pnpm y el [backend](https://github.com/maurolores92/multitenant-whatsapp-ai-helpdesk-backend) funcionando en el puerto 5000. Para verlo sin backend, elige **Probar la demo** en la pantalla de ingreso.

```bash
git clone https://github.com/maurolores92/multitenant-whatsapp-ai-helpdesk-frontend.git
cd multitenant-whatsapp-ai-helpdesk-frontend
cp .env.example .env
pnpm install
pnpm dev
```

Abre <http://localhost:3000> e ingresa con un usuario del backend.

| Variable              | Para qué sirve                    | Valor local                 |
| --------------------- | --------------------------------- | --------------------------- |
| `NEXT_PUBLIC_API_URL` | Dirección de la API               | `http://localhost:5000/api` |
| `NEXT_PUBLIC_WS_URL`  | Servidor de avisos en tiempo real | `http://localhost:5000`     |

Las dos se incorporan al compilar: si cambian, hay que volver a generar la aplicación. Si `NEXT_PUBLIC_API_URL` queda vacía, la versión compilada ofrece solo la demo.

### Con Docker

```bash
docker compose up --build
```

## Comandos

| Comando       | Qué hace                                |
| ------------- | --------------------------------------- |
| `pnpm dev`    | Inicia el entorno de desarrollo         |
| `pnpm build`  | Compila para producción                 |
| `pnpm start`  | Sirve la versión compilada              |
| `pnpm test`   | Ejecuta las pruebas                     |
| `pnpm lint`   | Revisa el código y corrige lo que puede |
| `pnpm format` | Da formato con Prettier                 |

## Estructura

```text
src/
├── @core/        Base de la plantilla: tema, layout y componentes genéricos
├── configs/      API, permisos y tema
├── context/      Sesión del usuario
├── demo/         API simulada en el navegador
├── hooks/        Sesión, datos remotos y conexión en tiempo real
├── navigation/   Menú
├── pages/        Rutas y permiso que exige cada una
└── views/
    ├── apps/       Chats, tickets, clientes, módulos y usuarios
    └── dashboard/  Paneles de Soporte Técnico y Contadores
```

Los permisos se definen en `src/configs/permissions.ts` y se aplican con CASL en el menú, las rutas y las acciones. El backend también los comprueba.

## Autor

Mauricio Lores · [codewithmauricio.tech](https://codewithmauricio.tech) · [LinkedIn](https://www.linkedin.com/in/mauriciolores/)
