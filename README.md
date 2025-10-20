# 🏍️ MotoParts — PWA con Next.js 15

MotoParts es una aplicación web progresiva (PWA) desarrollada con **Next.js 15**, que permite gestionar productos, clientes, carritos y órdenes de venta.  
Está pensada para funcionar tanto **online como offline**, utilizando **IndexedDB** mediante **Dexie.js** como almacenamiento local para productos y sincroniza automáticamente los cambios cuando la conexión a internet se restaura.

---

## 🚀 Características principales

- 🔐 **Autenticación JWT** con refresh token (conectada a backend Django)
- 🧱 **Arquitectura modular** (módulos de auth, products, cart, orders, etc.)
- 💾 **Modo offline** con cache en IndexedDB mediante **Dexie.js**
- 🔄 **Sincronización automática** de cambios offline al volver a estar online.
- 🛒 **Gestión de carrito y órdenes** por cliente
- 🧠 **Zustand** para manejo de estado global
- 🌐 **Axios** con interceptores para control de tokens
- 🎨 **Material UI (MUI)** para la interfaz
- 📱 **PWA** instalable (manifest.json + service worker)
- ⚙️ **Next.js App Router** (estructura moderna y optimizada)

---

## 🧩 Tecnologías utilizadas

| Tecnología | Uso principal |
|-------------|----------------|
| [Next.js 15](https://nextjs.org/) | Framework base del frontend |
| [TypeScript](https://www.typescriptlang.org/) | Tipado estático |
| [Zustand](https://zustand-demo.pmnd.rs/) | Estado global ligero |
| [Axios](https://axios-http.com/) | Cliente HTTP con interceptores JWT |
| [Dexie.js](https://dexie.org/) | Wrapper para IndexedDB (cache local) |
| [Workbox](https://developers.google.com/web/tools/workbox) | Generación y manejo de service workers |
| [Notistack](https://notistack.com/getting-started) | Notificaciones tipo snackbar |
| [Material UI](https://mui.com/) | Componentes visuales |
| [PWA APIs](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps) | Soporte instalable y modo offline |

---

## ⚙️ Configuración del entorno

### 1️⃣ Variables de entorno

Crea un archivo `.env.local` en la raíz del proyecto con:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

### 2️⃣ Instalación de dependencias
```bash
npm install
npm run dev
# o
yarn dev
```
Luego abre http://localhost:3000 en tu navegador.

### 4️⃣ Compilar para producción
```bash
npm run build
npm run start
```

## 📦 Estructura del proyecto

```bash
src/
 ├── api/axios.ts                     # Configuración de Axios + interceptores JWT
 ├── app/                             # App Router (Next.js 15)
 ├── modules/
 │   ├── auth/                        # Autenticación JWT
 │   ├── products/                    # Productos, cache offline y sincronización
 │   ├── customers/                   # Gestión de clientes offline/online
 │   ├── cart/                        # Carritos de compra
 │   └── orders/                      # Órdenes de venta
 ├── lib/
 │   ├── db/                          # Configuración de Dexie
        ├── customers.db.ts
        ├── products.db.ts
 │   └── utils/syncOffline.ts         # Sincronización automática online/offline
 ├── types/                           # Tipos globales (Product, Customer, Order, etc.)
 └── public/                           # Imágenes, iconos y manifest.json PWA
```
## 💾 Modo Offline y Sincronización
1. **Al guardar un producto o cliente:**
    -  Si estás online, se envía directamente a la API y se guarda en Dexie como sincronizado.
    - Si estás offline, se guarda solo en Dexie con synced: false.
2. **Cuando vuelves a estar online:**
    - `setupOfflineSync()` detecta la conexión y ejecuta `syncOfflineChanges()` en los stores de productos y clientes.
    - Los datos pendientes en Dexie se envían a la API y se marcan como sincronizados.
3. **Service Worker con Workbox:**
    - Se genera automáticamente con:
    ```bash
    npx workbox generateSW workbox-config.js
    ```
    - Cachea archivos estáticos y rutas de la API según tus reglas.
    - Permite abrir la PWA offline y que siga funcionando con los datos guardados localmente.
## 👨‍💻 Autor
Juan Camilo Ordoñez Morea

Desarrollador Backend — Python / Django / Node.js

📧 juan.ordonez.dev@gmail.com

🌐  [LinkedIn](https://www.linkedin.com/in/juancamiloordonezmorea-desarrolladorfullstack) 