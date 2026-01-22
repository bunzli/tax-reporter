# Buda Tax Reporter

Aplicación web para calcular ganancias y costos de operaciones de criptomonedas del exchange Buda, orientada a la declaración de impuestos en Chile.

## Características

- **Carga de Excel**: Sube el archivo exportado de Buda con operaciones de compra, venta y abonos
- **Tres métodos contables**: LIFO, FIFO y CPP (Costo Promedio Ponderado)
- **Detalle de asignaciones**: Ve exactamente cómo se calcula el costo de cada venta
- **Edición de precios**: Modifica el precio de mercado de los abonos
- **Reportería**: Resumen por período exportable a PDF
- **Responsive**: Funciona en desktop y mobile

## Stack Tecnológico

- **Frontend**: Vite, React 18, TypeScript, Tailwind CSS, shadcn/ui, Zustand
- **Backend**: Hono, TypeScript, Prisma, SQLite
- **Monorepo**: pnpm workspaces + Turbo

## Requisitos

- Node.js 18+
- pnpm 9+

## Instalación

```bash
# Instalar dependencias
pnpm install

# Generar cliente de Prisma y crear base de datos
pnpm db:generate
pnpm db:push

# Iniciar en desarrollo
pnpm all
```

Esto levantará:
- Frontend en http://localhost:5173
- Backend en http://localhost:3000

## Estructura del Proyecto

```
tax-reporter/
├── packages/
│   ├── web/                 # Frontend Vite + React
│   │   ├── src/
│   │   │   ├── components/  # Componentes reutilizables
│   │   │   ├── pages/       # Páginas principales
│   │   │   ├── hooks/       # Custom hooks
│   │   │   ├── stores/      # Zustand stores
│   │   │   └── lib/         # Utilidades
│   │   └── package.json
│   │
│   └── api/                 # Backend Hono
│       ├── src/
│       │   ├── routes/      # Endpoints
│       │   ├── services/    # Lógica de negocio
│       │   ├── calculators/ # LIFO, FIFO, CPP
│       │   └── prisma/      # Schema y cliente
│       └── package.json
│
├── package.json             # Workspace root
└── turbo.json               # Monorepo config
```

## Formato del Excel

El archivo Excel debe tener las siguientes columnas:

| Columna | Descripción |
|---------|-------------|
| Fecha | Fecha de la operación |
| Tipo | Compra, Venta o Abono |
| Criptomoneda | BTC, ETH, etc. |
| Cantidad | Cantidad de cripto |
| Precio Unitario | Precio por unidad en CLP |
| Monto Total | Total de la operación (opcional) |
| Comisión | Comisión de la operación (opcional) |

## Métodos Contables

### FIFO (First In, First Out)
Las primeras criptomonedas compradas son las primeras en venderse. Útil cuando los precios han subido consistentemente.

### LIFO (Last In, First Out)
Las últimas criptomonedas compradas son las primeras en venderse. Puede resultar en menores ganancias imponibles si los precios han subido.

### CPP (Costo Promedio Ponderado)
El costo se calcula como el promedio ponderado de todas las adquisiciones. Es el método más simple de entender.

## Desarrollo de Componentes

Cada componente incluye un método `.Demo` que permite visualizarlo de forma aislada:

```tsx
import { OperationCard } from '@/components/OperationCard'

// Para desarrollo/testing aislado
<OperationCard.Demo />
```

## API Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/sessions/:id/upload` | Subir Excel y procesar |
| GET | `/api/sessions/:id` | Obtener sesión |
| GET | `/api/sessions/:id/sales` | Listar ventas |
| GET | `/api/sessions/:id/acquisitions` | Listar compras/abonos |
| GET | `/api/sales/:id/allocations` | Detalle de asignaciones |
| PATCH | `/api/operations/:id/price` | Actualizar precio de abono |
| GET | `/api/sessions/:id/report` | Generar reporte |
| GET | `/api/sessions/:id/report/pdf` | Exportar PDF |

## Licencia

MIT
