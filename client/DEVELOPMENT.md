# 📚 دليل التطوير - غازيل Frontend

## 🏗️ معمارية المشروع

### Structure Overview

```
client/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root Layout (Arabic RTL)
│   ├── page.tsx           # Home (Auto-redirect)
│   ├── globals.css        # Global Styles + Theme
│   │
│   ├── login/             # 🔐 Authentication
│   │   └── page.tsx       # Login Form
│   │
│   ├── register/          # 📝 Registration
│   │   └── page.tsx       # Register Form
│   │
│   ├── user/              # 👤 User Area
│   │   └── home/
│   │       └── page.tsx   # User Homepage (Placeholder)
│   │
│   └── admin/             # 👔 Admin Dashboard
│       ├── layout.tsx     # Admin Layout (Sidebar + Navbar)
│       ├── page.tsx       # Dashboard Home (Stats)
│       ├── products/      # 📦 Products CRUD
│       ├── orders/        # 🛒 Orders Management
│       ├── categories/    # 📁 Categories CRUD
│       ├── collections/   # 🎨 Collections (Placeholder)
│       ├── users/         # 👥 Users (Placeholder)
│       ├── inventory/     # 📊 Inventory (Placeholder)
│       └── settings/      # ⚙️ Settings (Theme Toggle)
│
├── components/
│   ├── admin/             # Admin Components
│   │   ├── sidebar.tsx    # Collapsible Sidebar
│   │   └── navbar.tsx     # Top Navbar
│   │
│   ├── ui/                # shadcn/ui Components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   ├── table.tsx
│   │   ├── dialog.tsx
│   │   ├── switch.tsx
│   │   └── badge.tsx
│   │
│   └── providers.tsx      # React Query + Theme Provider
│
├── lib/
│   ├── api-client.ts      # Axios Instance + Interceptors
│   ├── utils.ts           # Utility Functions (cn, formatters)
│   │
│   └── api/               # API Functions
│       ├── auth.ts        # Auth APIs
│       └── dashboard.ts   # Dashboard APIs
│
├── store/
│   ├── auth-store.ts      # Zustand: User + Token
│   └── sidebar-store.ts   # Zustand: Sidebar State
│
└── public/                # Static Assets
```

---

## 🎨 Theming System

### Color Palette

#### Light Mode

```css
--background: 0 0% 100%        /* White */
--foreground: 0 0% 3.9%        /* Almost Black */
--primary: 0 72% 51%           /* Gazelle Red */
--secondary: 0 0% 96.1%        /* Light Gray */
--muted: 0 0% 96.1%            /* Muted Gray */
--border: 0 0% 89.8%           /* Border Gray */
```

#### Dark Mode (Luxury Gazelle)

```css
--background: 0 20% 8%         /* Deep Dark Red */
--foreground: 0 0% 98%         /* Almost White */
--primary: 0 72% 51%           /* Gazelle Red */
--card: 0 15% 10%              /* Dark Card */
--secondary: 0 10% 15%         /* Dark Secondary */
--border: 0 10% 18%            /* Dark Border */
```

### Usage

```tsx
// Component
<div className="bg-background text-foreground">
  <Card className="border-border">
    <Button variant="default">Primary Action</Button>
  </Card>
</div>;

// Theme Toggle
import { useTheme } from "next-themes";

const { theme, setTheme } = useTheme();
setTheme(theme === "dark" ? "light" : "dark");
```

---

## 🔐 Authentication Flow

### Login Process

```typescript
// 1. User submits login form
const loginMutation = useMutation({
  mutationFn: authApi.login,
  onSuccess: (data) => {
    // 2. Store user + token
    setUser(data.data.user);
    setToken(data.token);

    // 3. Redirect based on role
    if (data.data.user.role === "admin") {
      router.push("/admin");
    } else {
      router.push("/user/home");
    }
  },
});
```

### Protected Routes

```typescript
// app/admin/layout.tsx
useEffect(() => {
  if (!isAuthenticated) {
    router.push("/login");
  } else if (user?.role !== "admin") {
    router.push("/user/home");
  }
}, [isAuthenticated, user, router]);
```

### API Client Interceptors

```typescript
// Request Interceptor
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor (Auto-logout on 401)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      logout();
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);
```

---

## 📊 Data Fetching with React Query

### Query Example

```typescript
// Get Dashboard Stats
const { data, isLoading } = useQuery({
  queryKey: ["dashboard-stats"],
  queryFn: dashboardApi.getStats,
});

// Get Products with Filters
const { data } = useQuery({
  queryKey: ["products", { search, page }],
  queryFn: () => productsApi.getAll({ search, page, limit: 10 }),
});
```

### Mutation Example

```typescript
// Delete Product
const deleteMutation = useMutation({
  mutationFn: productsApi.delete,
  onSuccess: () => {
    // Invalidate cache
    queryClient.invalidateQueries({ queryKey: ["products"] });
  },
});

// Usage
await deleteMutation.mutateAsync(productId);
```

---

## 🗃️ State Management with Zustand

### Auth Store

```typescript
// store/auth-store.ts
interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
}

// Usage
const { user, setUser, logout } = useAuthStore();
```

### Sidebar Store

```typescript
// store/sidebar-store.ts
interface SidebarStore {
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
  open: () => void;
}

// Usage
const { isOpen, toggle } = useSidebarStore();
```

---

## 📝 Forms with React Hook Form + Zod

### Example: Login Form

```typescript
// 1. Define Schema
const loginSchema = z.object({
  email: z.string().email("البريد الإلكتروني غير صالح"),
  password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
});

type LoginFormData = z.infer<typeof loginSchema>;

// 2. Setup Form
const {
  register,
  handleSubmit,
  formState: { errors },
} = useForm<LoginFormData>({
  resolver: zodResolver(loginSchema),
});

// 3. Handle Submit
const onSubmit = (data: LoginFormData) => {
  loginMutation.mutate(data);
};

// 4. Render Form
<form onSubmit={handleSubmit(onSubmit)}>
  <Input {...register("email")} />
  {errors.email && <p>{errors.email.message}</p>}

  <Button type="submit">تسجيل الدخول</Button>
</form>;
```

---

## 🎯 Best Practices

### 1. Component Organization

```typescript
// ✅ Good: Separate concerns
// components/admin/sidebar.tsx
// components/ui/button.tsx

// ❌ Bad: Everything in one file
// components/all-components.tsx
```

### 2. API Calls

```typescript
// ✅ Good: Centralized API functions
// lib/api/dashboard.ts
export const dashboardApi = {
  getStats: async () => { ... },
  getProducts: async () => { ... },
}

// ❌ Bad: Inline API calls
fetch('/api/dashboard').then(...)
```

### 3. Type Safety

```typescript
// ✅ Good: Typed everything
interface Product {
  _id: string
  title: string
  price: number
}

// ❌ Bad: Using 'any'
const product: any = { ... }
```

### 4. Error Handling

```typescript
// ✅ Good: Show user-friendly errors
const [error, setError] = useState<string>("");

onError: (error: any) => {
  setError(error.response?.data?.message || "حدث خطأ");
};

// Display
{
  error && <div className="text-destructive">{error}</div>;
}
```

### 5. Loading States

```typescript
// ✅ Good: Show skeleton loaders
{
  isLoading ? (
    <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-16 bg-muted animate-pulse" />
      ))}
    </div>
  ) : (
    <Table>...</Table>
  );
}
```

---

## 🚀 Performance Tips

### 1. Code Splitting

```typescript
// Lazy load heavy components
import dynamic from "next/dynamic";

const HeavyChart = dynamic(() => import("./heavy-chart"), {
  loading: () => <Skeleton />,
  ssr: false,
});
```

### 2. Image Optimization

```typescript
// Use Next.js Image
import Image from "next/image";

<Image
  src={product.image}
  alt={product.title}
  width={100}
  height={100}
  className="rounded-lg"
/>;
```

### 3. Query Stale Time

```typescript
// Reduce unnecessary refetches
const { data } = useQuery({
  queryKey: ["products"],
  queryFn: productsApi.getAll,
  staleTime: 5 * 60 * 1000, // 5 minutes
});
```

---

## 🧪 Testing (Future)

### Unit Tests (Jest + React Testing Library)

```typescript
// __tests__/components/button.test.tsx
import { render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/button";

test("renders button with text", () => {
  render(<Button>Click me</Button>);
  expect(screen.getByText("Click me")).toBeInTheDocument();
});
```

### E2E Tests (Playwright)

```typescript
// e2e/login.spec.ts
test("admin can login", async ({ page }) => {
  await page.goto("/login");
  await page.fill('[name="email"]', "admin@gazelle.com");
  await page.fill('[name="password"]', "Admin@123456");
  await page.click('[type="submit"]');
  await expect(page).toHaveURL("/admin");
});
```

---

## 📦 Deployment

### Vercel (Recommended)

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Deploy
vercel --prod

# 3. Set Environment Variables in Vercel Dashboard
NEXT_PUBLIC_API_URL=https://api.gazelle.com/api
```

### Docker

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 🐛 Debugging

### React Query DevTools

```typescript
// Already included in providers.tsx
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

<ReactQueryDevtools initialIsOpen={false} />;
```

### Console Logs

```typescript
// Debug API responses
apiClient.interceptors.response.use((response) => {
  console.log("API Response:", response.data);
  return response;
});
```

---

## 📞 Support

للدعم التقني:

- Email: dev@gazelle.com
- Slack: #frontend-team
- Docs: https://docs.gazelle.com

---

**Happy Coding! 🚀**
