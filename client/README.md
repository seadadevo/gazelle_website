# 🦌 غازيل - لوحة التحكم

نظام إدارة متكامل لمتجر الأزياء الفاخر غازيل

## ✨ المميزات

### 🔐 نظام المصادقة

- تسجيل الدخول للمسؤولين والمستخدمين
- تسجيل حساب جديد للمستخدمين
- JWT Authentication مع HTTP-only cookies
- حماية المسارات حسب الصلاحيات

### 👔 لوحة التحكم للمسؤول

- **الصفحة الرئيسية**: إحصائيات شاملة مع رسوم بيانية
- **إدارة المنتجات**: عرض/إضافة/تعديل/حذف
- **إدارة الطلبات**: متابعة حالة الطلبات والدفع
- **إدارة التصنيفات**: CRUD كامل للتصنيفات
- **صفحات إضافية**: Collections, Users, Inventory, Settings

### 🎨 المظهر

- **Dark Mode Luxury**: مظهر داكن فاخر باللون الأحمر العنابي
- **Light Mode**: مظهر فاتح أنيق
- واجهة عربية كاملة (RTL)
- تصميم متجاوب

## 🛠️ التقنيات

- Next.js 16 (App Router)
- TypeScript
- shadcn/ui
- Tailwind CSS
- Zustand
- React Query
- React Hook Form + Zod

## 🚀 التشغيل

```bash
npm install
npm run dev
```

التطبيق على: `http://localhost:3000`

## 🔐 تسجيل الدخول

Admin: `admin@gazelle.com` / `Admin@123456`

---

This is a [Next.js](https://nextjs.org) project.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
