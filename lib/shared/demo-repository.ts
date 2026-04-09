import { RepositoryRecord } from "@/lib/shared/types";

export const demoRepository: RepositoryRecord = {
  id: "demo-repo",
  name: "Pulse Commerce",
  sourceType: "demo",
  sourceUrl: "https://github.com/example/pulse-commerce",
  createdAt: "2026-04-08T12:00:00.000Z",
  tagline: "A modern commerce app with storefront, checkout, and background fulfillment services.",
  overview:
    "Pulse Commerce is organized around a Next.js storefront, a modular API layer, and asynchronous fulfillment workers. The codebase centers on order creation, authentication, inventory synchronization, and analytics tracking.",
  architecture:
    "The repository splits product concerns into app routes, domain services, infrastructure adapters, and shared UI primitives. Auth flows through middleware and session helpers, while checkout orchestrates server actions, payment gateways, and order persistence.",
  startHere: {
    headline: "Start with the purchase journey, then branch into auth and infrastructure.",
    summary:
      "New contributors should read the request lifecycle from app entry points into domain services. Most complexity sits in checkout orchestration, session validation, and fulfillment jobs.",
    entryPoints: [
      {
        title: "app/(shop)/layout.tsx",
        detail: "Top-level storefront shell, navigation, and provider composition."
      },
      {
        title: "app/api/checkout/route.ts",
        detail: "Main checkout endpoint that validates cart state and creates orders."
      },
      {
        title: "middleware.ts",
        detail: "Protects account and admin routes with session-aware redirects."
      }
    ],
    coreSystems: [
      {
        title: "lib/auth",
        detail: "Session parsing, token verification, and route-level access control."
      },
      {
        title: "lib/orders",
        detail: "Order creation, payment intent setup, and post-purchase side effects."
      },
      {
        title: "workers/fulfillment",
        detail: "Processes order events and syncs status to shipping providers."
      }
    ],
    suggestedReadingOrder: [
      "app/(shop)/page.tsx",
      "app/api/checkout/route.ts",
      "lib/orders/create-order.ts",
      "lib/auth/session.ts",
      "workers/fulfillment/process-order.ts"
    ],
    criticalPaths: [
      "Authentication is enforced by middleware before server actions resolve user state.",
      "Checkout fans out into payment, persistence, analytics, and fulfillment enqueueing.",
      "Inventory synchronization updates both product availability and order validation rules."
    ]
  },
  folders: [
    {
      id: "folder-app",
      path: "app",
      name: "app",
      summary: "User-facing routes, layouts, server actions, and API handlers.",
      fileIds: ["file-layout", "file-home", "file-checkout-route"]
    },
    {
      id: "folder-auth",
      path: "lib/auth",
      name: "auth",
      summary: "Authentication and session management utilities.",
      fileIds: ["file-middleware", "file-session"]
    },
    {
      id: "folder-orders",
      path: "lib/orders",
      name: "orders",
      summary: "Core order orchestration and payment integration.",
      fileIds: ["file-create-order"]
    },
    {
      id: "folder-workers",
      path: "workers/fulfillment",
      name: "fulfillment",
      summary: "Background job processing for order fulfillment events.",
      fileIds: ["file-process-order"]
    }
  ],
  files: [
    {
      id: "file-layout",
      path: "app/(shop)/layout.tsx",
      name: "layout.tsx",
      extension: "tsx",
      folderPath: "app/(shop)",
      language: "TypeScript React",
      content: "export default function ShopLayout({ children }) { return <Shell>{children}</Shell>; }",
      imports: ["components/shell.tsx", "lib/auth/session.ts"],
      exports: ["ShopLayout"],
      functions: ["ShopLayout"],
      summary: "Composes providers and shell chrome for storefront routes.",
      purpose: "This file is the storefront frame. It wraps product pages with shared navigation, session state, and brand styling.",
      relationships: ["Uses session helpers to hydrate authenticated state.", "Feeds global chrome to all shop pages."],
      importance: 0.88
    },
    {
      id: "file-home",
      path: "app/(shop)/page.tsx",
      name: "page.tsx",
      extension: "tsx",
      folderPath: "app/(shop)",
      language: "TypeScript React",
      content: "export default async function HomePage() { const products = await getFeaturedProducts(); return <Catalog products={products} />; }",
      imports: ["lib/catalog/get-featured-products.ts", "components/catalog.tsx"],
      exports: ["HomePage"],
      functions: ["HomePage"],
      summary: "Fetches featured inventory and renders the main storefront catalog.",
      purpose: "This is the main customer entry point. It introduces the product catalog and starts the purchase flow.",
      relationships: ["Calls catalog data loaders.", "Renders within the shared shop layout."],
      importance: 0.79
    },
    {
      id: "file-checkout-route",
      path: "app/api/checkout/route.ts",
      name: "route.ts",
      extension: "ts",
      folderPath: "app/api/checkout",
      language: "TypeScript",
      content: "export async function POST(request: Request) { return createOrder(await request.json()); }",
      imports: ["lib/orders/create-order.ts", "lib/auth/session.ts", "lib/analytics/track.ts"],
      exports: ["POST"],
      functions: ["POST"],
      summary: "Validates checkout requests and delegates order creation to domain services.",
      purpose: "This route is the operational center of the codebase. It turns cart data into a persisted order and triggers downstream systems.",
      relationships: ["Reads authenticated user state.", "Calls create-order service.", "Triggers analytics and fulfillment workflows."],
      importance: 0.97
    },
    {
      id: "file-middleware",
      path: "middleware.ts",
      name: "middleware.ts",
      extension: "ts",
      folderPath: ".",
      language: "TypeScript",
      content: "export function middleware(request: NextRequest) { return ensureSession(request); }",
      imports: ["lib/auth/session.ts"],
      exports: ["middleware"],
      functions: ["middleware"],
      summary: "Applies route protection and auth-aware redirects before page rendering.",
      purpose: "This is where access control begins. It decides whether a request can continue, redirect, or require sign-in.",
      relationships: ["Calls session validation helpers.", "Protects account and admin routes."],
      importance: 0.9
    },
    {
      id: "file-session",
      path: "lib/auth/session.ts",
      name: "session.ts",
      extension: "ts",
      folderPath: "lib/auth",
      language: "TypeScript",
      content: "export async function getSession(cookieStore: CookieStore) { return verifyToken(cookieStore.get('session')); }",
      imports: ["lib/auth/tokens.ts", "lib/users/get-user.ts"],
      exports: ["getSession", "requireSession", "ensureSession"],
      functions: ["getSession", "requireSession", "ensureSession"],
      summary: "Normalizes cookie parsing, token verification, and session fetching.",
      purpose: "This file centralizes authentication rules so the rest of the app can ask simple questions like 'who is the user?' or 'is this request allowed?'",
      relationships: ["Shared by middleware, layouts, and API handlers.", "Depends on token verification and user lookups."],
      importance: 0.93
    },
    {
      id: "file-create-order",
      path: "lib/orders/create-order.ts",
      name: "create-order.ts",
      extension: "ts",
      folderPath: "lib/orders",
      language: "TypeScript",
      content: "export async function createOrder(input: CheckoutInput) { const order = await saveOrder(input); await enqueueFulfillment(order.id); return order; }",
      imports: ["lib/payments/create-payment-intent.ts", "lib/db/orders.ts", "workers/fulfillment/enqueue.ts"],
      exports: ["createOrder"],
      functions: ["createOrder", "validateCart", "buildOrderPayload"],
      summary: "Coordinates checkout validation, payment preparation, and order persistence.",
      purpose: "This is the key business workflow. It translates UI checkout input into durable system state.",
      relationships: ["Called from checkout API handlers.", "Triggers payment, persistence, and fulfillment systems."],
      importance: 1
    },
    {
      id: "file-process-order",
      path: "workers/fulfillment/process-order.ts",
      name: "process-order.ts",
      extension: "ts",
      folderPath: "workers/fulfillment",
      language: "TypeScript",
      content: "export async function processOrder(job: Job) { const shipment = await createShipment(job.orderId); return updateOrderStatus(job.orderId, shipment.status); }",
      imports: ["lib/shipping/create-shipment.ts", "lib/db/orders.ts"],
      exports: ["processOrder"],
      functions: ["processOrder"],
      summary: "Consumes queued fulfillment jobs and syncs shipping state back to orders.",
      purpose: "This worker closes the loop after purchase by moving an order into downstream operations.",
      relationships: ["Runs asynchronously from the checkout request.", "Writes fulfillment status back to the database."],
      importance: 0.84
    }
  ],
  graph: {
    nodes: [
      {
        id: "folder-app",
        label: "Application",
        kind: "folder",
        path: "app",
        summary: "User-facing routes and API entry points.",
        importance: 0.8,
        group: "Platform",
        position: { x: 80, y: 80 }
      },
      {
        id: "folder-auth",
        label: "Auth",
        kind: "folder",
        path: "lib/auth",
        summary: "Session management and access control.",
        importance: 0.84,
        group: "Identity",
        position: { x: 420, y: 80 }
      },
      {
        id: "folder-orders",
        label: "Orders",
        kind: "folder",
        path: "lib/orders",
        summary: "Core commerce orchestration logic.",
        importance: 0.9,
        group: "Commerce",
        position: { x: 760, y: 80 }
      },
      {
        id: "folder-workers",
        label: "Workers",
        kind: "folder",
        path: "workers/fulfillment",
        summary: "Background job handling and fulfillment processing.",
        importance: 0.74,
        group: "Operations",
        position: { x: 1100, y: 80 }
      },
      {
        id: "file-home",
        label: "Storefront",
        kind: "entry",
        path: "app/(shop)/page.tsx",
        summary: "Main shopping entry point.",
        importance: 0.78,
        group: "Experience",
        position: { x: 100, y: 310 }
      },
      {
        id: "file-layout",
        label: "Shop Layout",
        kind: "feature",
        path: "app/(shop)/layout.tsx",
        summary: "Shared shell and providers.",
        importance: 0.82,
        group: "Experience",
        position: { x: 340, y: 310 }
      },
      {
        id: "file-middleware",
        label: "Route Guard",
        kind: "entry",
        path: "middleware.ts",
        summary: "Enforces access control before route rendering.",
        importance: 0.9,
        group: "Identity",
        position: { x: 540, y: 310 }
      },
      {
        id: "file-session",
        label: "Session Service",
        kind: "service",
        path: "lib/auth/session.ts",
        summary: "Session lookup and route protection.",
        importance: 0.92,
        group: "Identity",
        position: { x: 760, y: 310 }
      },
      {
        id: "file-checkout-route",
        label: "Checkout API",
        kind: "entry",
        path: "app/api/checkout/route.ts",
        summary: "Transforms carts into orders.",
        importance: 0.97,
        group: "Commerce",
        position: { x: 420, y: 560 }
      },
      {
        id: "file-create-order",
        label: "Order Orchestrator",
        kind: "service",
        path: "lib/orders/create-order.ts",
        summary: "Validates, persists, and fans out order work.",
        importance: 1,
        group: "Commerce",
        position: { x: 820, y: 560 }
      },
      {
        id: "file-process-order",
        label: "Fulfillment Worker",
        kind: "service",
        path: "workers/fulfillment/process-order.ts",
        summary: "Processes order jobs off-request.",
        importance: 0.84,
        group: "Operations",
        position: { x: 1150, y: 560 }
      }
    ],
    edges: [
      {
        id: "edge-folder-app-home",
        source: "folder-app",
        target: "file-home",
        label: "contains",
        type: "contains",
        strength: 0.6
      },
      {
        id: "edge-folder-app-layout",
        source: "folder-app",
        target: "file-layout",
        label: "contains",
        type: "contains",
        strength: 0.6
      },
      {
        id: "edge-folder-auth-middleware",
        source: "folder-auth",
        target: "file-middleware",
        label: "contains",
        type: "contains",
        strength: 0.6
      },
      {
        id: "edge-folder-auth-session",
        source: "folder-auth",
        target: "file-session",
        label: "contains",
        type: "contains",
        strength: 0.6
      },
      {
        id: "edge-folder-orders-checkout",
        source: "folder-orders",
        target: "file-checkout-route",
        label: "contains",
        type: "contains",
        strength: 0.6
      },
      {
        id: "edge-folder-orders-create",
        source: "folder-orders",
        target: "file-create-order",
        label: "contains",
        type: "contains",
        strength: 0.6
      },
      {
        id: "edge-folder-workers-process",
        source: "folder-workers",
        target: "file-process-order",
        label: "contains",
        type: "contains",
        strength: 0.6
      },
      {
        id: "edge-layout-entry",
        source: "file-layout",
        target: "file-home",
        label: "renders",
        type: "contains",
        strength: 0.64
      },
      {
        id: "edge-layout-auth",
        source: "file-layout",
        target: "file-session",
        label: "reads session",
        type: "imports",
        strength: 0.78
      },
      {
        id: "edge-middleware-auth",
        source: "file-middleware",
        target: "file-session",
        label: "guards routes",
        type: "imports",
        strength: 0.88
      },
      {
        id: "edge-checkout-auth",
        source: "file-checkout-route",
        target: "file-session",
        label: "validates user",
        type: "imports",
        strength: 0.85
      },
      {
        id: "edge-checkout-orders",
        source: "file-checkout-route",
        target: "file-create-order",
        label: "delegates order creation",
        type: "entry",
        strength: 1
      },
      {
        id: "edge-home-checkout",
        source: "file-home",
        target: "file-checkout-route",
        label: "starts purchase flow",
        type: "entry",
        strength: 0.72
      },
      {
        id: "edge-orders-fulfillment",
        source: "file-create-order",
        target: "file-process-order",
        label: "queues job",
        type: "data-flow",
        strength: 0.76
      }
    ]
  }
};
