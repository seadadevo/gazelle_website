# 🚀 Fashion E-commerce Admin API - Quick Start Guide

## ✅ الخادم يعمل بنجاح!

Your production-ready Fashion E-commerce Admin Dashboard API is now running on **http://localhost:5000**

---

## 🔑 Admin Credentials (Default)

**Email:** `admin@gazelle.com`  
**Password:** `admin123456`

⚠️ **مهم:** غيّر كلمة المرور بعد أول تسجيل دخول!

---

## 🧪 اختبار API

### 1. Health Check

```bash
curl http://localhost:5000/health
```

**Expected Response:**

```json
{
  "status": "success",
  "message": "النظام يعمل بشكل صحيح",
  "timestamp": "2026-01-04T...",
  "environment": "development"
}
```

---

### 2. تسجيل الدخول (Login)

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@gazelle.com",
    "password": "admin123456"
  }'
```

**Expected Response:**

```json
{
  "status": "success",
  "message": "تم تسجيل الدخول بنجاح",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "user": {
      "_id": "...",
      "name": "مدير النظام",
      "email": "admin@gazelle.com",
      "role": "admin",
      "isActive": true
    }
  }
}
```

**احفظ الـ token** للاستخدام في الطلبات القادمة!

---

### 3. الحصول على إحصائيات لوحة التحكم

```bash
curl http://localhost:5000/api/dashboard/stats \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected Response:**

```json
{
  "status": "success",
  "data": {
    "kpis": {
      "products": { "total": 150, "active": 145, "lowStock": 12 },
      "orders": { "total": 450, "today": 15, "growth": 12.5 },
      "revenue": { "total": 125000, "thisMonth": 45000, "growth": 8.3 },
      "customers": { "total": 380 }
    },
    "charts": {
      "ordersPerMonth": [...],
      "revenuePerMonth": [...],
      "ordersByStatus": [...]
    },
    "lists": {
      "topSellingProducts": [...],
      "lowStockProducts": [...],
      "recentOrders": [...]
    }
  }
}
```

---

### 4. الحصول على جميع المنتجات

```bash
curl "http://localhost:5000/api/products?page=1&limit=10&sort=-createdAt" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

### 5. إنشاء منتج جديد

```bash
curl -X POST http://localhost:5000/api/products \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "فستان صيفي أنيق",
    "description": "فستان صيفي بتصميم عصري",
    "price": 199.99,
    "discountPrice": 149.99,
    "category": "CATEGORY_ID_HERE",
    "stockQuantity": 50,
    "sizes": [
      {"size": "S", "stock": 15},
      {"size": "M", "stock": 20},
      {"size": "L", "stock": 15}
    ],
    "colors": [
      {"name": "أبيض", "hexCode": "#FFFFFF", "stock": 25},
      {"name": "أسود", "hexCode": "#000000", "stock": 25}
    ],
    "isActive": true,
    "isFeatured": true
  }'
```

---

### 6. تحديث حالة طلب

```bash
curl -X PATCH http://localhost:5000/api/orders/ORDER_ID/status \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "orderStatus": "shipped",
    "note": "تم الشحن عبر شركة الشحن السريع"
  }'
```

---

## 📋 API Endpoints Summary

| Method | Endpoint                 | Description             | Auth         |
| ------ | ------------------------ | ----------------------- | ------------ |
| POST   | `/api/auth/login`        | تسجيل الدخول            | Public       |
| GET    | `/api/auth/me`           | معلومات المستخدم الحالي | Private      |
| GET    | `/api/dashboard/stats`   | إحصائيات لوحة التحكم    | Private      |
| GET    | `/api/products`          | جميع المنتجات           | Private      |
| POST   | `/api/products`          | إنشاء منتج              | Admin/Editor |
| PATCH  | `/api/products/:id`      | تحديث منتج              | Admin/Editor |
| DELETE | `/api/products/:id`      | حذف منتج                | Admin        |
| GET    | `/api/orders`            | جميع الطلبات            | Private      |
| PATCH  | `/api/orders/:id/status` | تحديث حالة طلب          | Admin/Editor |
| GET    | `/api/categories`        | جميع التصنيفات          | Private      |
| GET    | `/api/collections`       | جميع المجموعات          | Private      |
| GET    | `/api/customers`         | جميع العملاء            | Private      |
| GET    | `/api/users`             | جميع المستخدمين         | Admin Only   |

---

## 🎯 Next Steps

### 1. إنشاء المستخدم الإداري

```bash
npm run seed:admin
```

### 2. إنشاء بيانات تجريبية

```bash
npm run seed:data
```

### 3. استخدام Postman أو Insomnia

قم بتنزيل Postman واستيراد المجموعة من المستندات

---

## 🔐 الصلاحيات (Roles)

### Admin (مدير)

- ✅ الوصول الكامل
- ✅ إدارة المستخدمين
- ✅ حذف أي بيانات

### Editor (محرر)

- ✅ إدارة المنتجات
- ✅ إدارة الطلبات
- ✅ إدارة العملاء
- ❌ إدارة المستخدمين

### Viewer (مشاهد)

- ✅ قراءة البيانات فقط
- ❌ لا يمكنه التعديل

---

## 🛠️ Scripts المفيدة

```bash
# تشغيل الخادم (Development)
npm run dev

# تشغيل الخادم (Production)
npm start

# إنشاء مستخدم إداري
npm run seed:admin

# إنشاء بيانات تجريبية
npm run seed:data
```

---

## 📊 Dashboard Features

### KPIs (مؤشرات الأداء)

- إجمالي المنتجات
- إجمالي الطلبات
- إجمالي الإيرادات
- إجمالي العملاء
- المنتجات منخفضة المخزون

### Charts (الرسوم البيانية)

- الطلبات خلال آخر 6 أشهر
- الإيرادات الشهرية
- المنتجات الأكثر مبيعاً
- توزيع الطلبات حسب الحالة

### Quick Stats

- طلبات اليوم
- الطلبات قيد الانتظار
- تنبيهات المخزون
- الإيرادات الحالية

---

## 🌐 Frontend Integration

### React/Next.js Example

```javascript
// Login
const login = async (email, password) => {
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  localStorage.setItem("token", data.token);
  return data;
};

// Get Dashboard Stats
const getDashboardStats = async () => {
  const token = localStorage.getItem("token");
  const response = await fetch("http://localhost:5000/api/dashboard/stats", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return await response.json();
};
```

---

## ✨ Features Implemented

✅ JWT Authentication  
✅ Role-Based Access Control  
✅ Products CRUD  
✅ Orders Management  
✅ Dashboard Analytics  
✅ Inventory Tracking  
✅ Customer Management  
✅ Search & Filtering  
✅ Pagination  
✅ Error Handling  
✅ Rate Limiting  
✅ Security (Helmet, CORS, Sanitization)  
✅ MongoDB Aggregations  
✅ Arabic Responses

---

## 📞 Support

للمساعدة أو الاستفسارات، راجع الملف README.md الكامل

**Happy Coding! 🚀**
