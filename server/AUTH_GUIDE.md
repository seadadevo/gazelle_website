# 🔐 نظام المصادقة والصلاحيات

## 📋 نظرة عامة

تم تصميم النظام ليكون لديه نوعان من المستخدمين فقط:

### 👤 User (مستخدم/عميل)

- **الاستخدام:** العملاء الذين يستخدمون الموقع الرئيسي للتسوق
- **التسجيل:** يمكنهم التسجيل عبر API (`/api/auth/register`)
- **الصلاحيات:** تصفح المنتجات، إنشاء طلبات، إدارة حسابهم الشخصي

### 👨‍💼 Admin (مدير)

- **الاستخدام:** مدير النظام الذي يدير لوحة التحكم
- **التسجيل:** يتم إنشاؤه يدوياً في قاعدة البيانات فقط
- **الصلاحيات:** صلاحيات كاملة على جميع الموارد

---

## 🆕 تسجيل مستخدم جديد (User Registration)

### Endpoint

```
POST /api/auth/register
```

### Request Body

```json
{
  "name": "أحمد محمد",
  "email": "ahmed@example.com",
  "password": "SecurePass123",
  "confirmPassword": "SecurePass123"
}
```

### Response (Success - 201)

```json
{
  "status": "success",
  "message": "تم إنشاء الحساب بنجاح",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "user": {
      "_id": "65abc123...",
      "name": "أحمد محمد",
      "email": "ahmed@example.com",
      "role": "user",
      "isActive": true,
      "createdAt": "2026-01-04T..."
    }
  }
}
```

### Response (Error - 400)

```json
{
  "status": "error",
  "message": "البريد الإلكتروني مستخدم بالفعل"
}
```

### Validation Rules

- ✅ `name`: مطلوب، نص
- ✅ `email`: مطلوب، صيغة بريد إلكتروني صحيحة، فريد
- ✅ `password`: مطلوب، 8 أحرف على الأقل
- ✅ `confirmPassword`: مطلوب، يجب أن يطابق password
- ✅ `role`: تلقائياً "user" (لا يمكن تغييره عبر API)

### cURL Example

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "أحمد محمد",
    "email": "ahmed@example.com",
    "password": "SecurePass123",
    "confirmPassword": "SecurePass123"
  }'
```

### JavaScript Example

```javascript
const register = async (userData) => {
  const response = await fetch("http://localhost:5000/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (data.status === "success") {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.data.user));
  }

  return data;
};

// Usage
const newUser = {
  name: "أحمد محمد",
  email: "ahmed@example.com",
  password: "SecurePass123",
  confirmPassword: "SecurePass123",
};

register(newUser)
  .then((data) => console.log("تم التسجيل بنجاح:", data))
  .catch((err) => console.error("خطأ في التسجيل:", err));
```

---

## 🔑 تسجيل الدخول (Login)

### Endpoint

```
POST /api/auth/login
```

### يستخدم لكل من Users و Admins

### Request Body

```json
{
  "email": "ahmed@example.com",
  "password": "SecurePass123"
}
```

### Response (Success - 200)

```json
{
  "status": "success",
  "message": "تم تسجيل الدخول بنجاح",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "user": {
      "_id": "65abc123...",
      "name": "أحمد محمد",
      "email": "ahmed@example.com",
      "role": "user",
      "isActive": true,
      "lastLogin": "2026-01-04T..."
    }
  }
}
```

### cURL Example

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ahmed@example.com",
    "password": "SecurePass123"
  }'
```

---

## 👨‍💼 إنشاء Admin (يدوياً فقط)

### Option 1: Using Seed Script

```bash
npm run seed:admin
```

هذا سينشئ admin بالمعلومات التالية:

- **Email:** `admin@gazelle.com`
- **Password:** `Admin@123456`
- **Role:** `admin`

### Option 2: MongoDB Shell

```javascript
// Connect to MongoDB
use gazelle_fashion_admin

// Create admin user manually
db.users.insertOne({
  name: "مدير النظام",
  email: "admin@gazelle.com",
  password: "$2a$12$hashed_password_here", // Hash with bcrypt
  role: "admin",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

### Option 3: Using API (Admin Only)

فقط Admin موجود يمكنه إنشاء admin آخر:

```bash
curl -X POST http://localhost:5000/api/users \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "مدير جديد",
    "email": "newadmin@gazelle.com",
    "password": "SecurePass123",
    "role": "admin"
  }'
```

---

## 🔒 حماية المسارات

### Public Routes (لا تحتاج مصادقة)

```javascript
POST / api / auth / register; // تسجيل user جديد
POST / api / auth / login; // تسجيل دخول
GET / health; // فحص الخادم
```

### Protected Routes (تحتاج JWT Token)

```javascript
GET / api / auth / me;
PATCH / api / auth / update - password;
PATCH / api / auth / update - profile;
POST / api / auth / logout;
```

### Admin Only Routes

```javascript
GET    /api/dashboard/stats
POST   /api/products
PATCH  /api/products/:id
DELETE /api/products/:id
POST   /api/categories
PATCH  /api/categories/:id
DELETE /api/categories/:id
POST   /api/collections
PATCH  /api/collections/:id
DELETE /api/collections/:id
GET    /api/orders
PATCH  /api/orders/:id/status
GET    /api/customers
GET    /api/users
POST   /api/users
// ... جميع مسارات لوحة التحكم
```

---

## 🛡️ استخدام JWT Token

### في Headers

```javascript
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### JavaScript Example

```javascript
const getProtectedData = async () => {
  const token = localStorage.getItem("token");

  const response = await fetch("http://localhost:5000/api/auth/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return await response.json();
};
```

### في Cookies (تلقائياً)

يتم إرسال Token أيضاً كـ HTTP-only cookie تلقائياً عند تسجيل الدخول.

---

## ⚠️ رسائل الأخطاء الشائعة

### التسجيل

```json
{
  "status": "error",
  "message": "البريد الإلكتروني مستخدم بالفعل"
}
```

```json
{
  "status": "error",
  "message": "كلمة المرور وتأكيد كلمة المرور غير متطابقين"
}
```

```json
{
  "status": "error",
  "message": "كلمة المرور يجب أن تكون 8 أحرف على الأقل"
}
```

### تسجيل الدخول

```json
{
  "status": "error",
  "message": "البريد الإلكتروني أو كلمة المرور غير صحيحة"
}
```

```json
{
  "status": "error",
  "message": "تم تعطيل حسابك. الرجاء التواصل مع الدعم الفني"
}
```

### المصادقة

```json
{
  "status": "error",
  "message": "You are not logged in. Please log in to get access."
}
```

```json
{
  "status": "error",
  "message": "Your session has expired. Please log in again."
}
```

### الصلاحيات

```json
{
  "status": "error",
  "message": "You do not have permission to perform this action."
}
```

---

## 📊 تدفق المصادقة

### For Users (العملاء)

```
1. User → POST /api/auth/register
2. Backend → Create user with role='user'
3. Backend → Generate JWT token
4. Backend → Return token + user data
5. Frontend → Store token in localStorage/cookie
6. User → Use token for protected routes
```

### For Admins (المديرون)

```
1. Admin → Created manually in database
2. Admin → POST /api/auth/login
3. Backend → Verify credentials
4. Backend → Generate JWT token
5. Backend → Return token + admin data
6. Admin Dashboard → Store token
7. Admin → Access admin-only routes with token
```

---

## 🔐 الأمان

### Implemented Security Features

✅ Password hashing with bcrypt (12 rounds)  
✅ JWT tokens with expiration  
✅ HTTP-only cookies  
✅ Rate limiting on auth routes  
✅ Email uniqueness validation  
✅ Role-based access control  
✅ Token verification middleware  
✅ Protection against NoSQL injection

### Best Practices

- كلمات المرور مشفرة ولا يتم حفظها بشكل نصي
- JWT tokens صالحة لمدة 7 أيام (قابلة للتعديل)
- Rate limiting: 10 محاولات تسجيل دخول في الساعة
- Admins لا يمكن إنشاؤهم عبر API العام

---

## 🧪 اختبار المصادقة

### Test User Registration

```bash
# تسجيل user جديد
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "تست يوزر",
    "email": "test@example.com",
    "password": "Test@123456",
    "confirmPassword": "Test@123456"
  }'
```

### Test Login

```bash
# تسجيل دخول
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test@123456"
  }'
```

### Test Protected Route

```bash
# استخدام Token
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Test Admin Route

```bash
# محاولة الوصول لمسار admin (يجب أن يفشل للـ user)
curl http://localhost:5000/api/dashboard/stats \
  -H "Authorization: Bearer USER_TOKEN"

# يجب أن ينجح مع admin token
curl http://localhost:5000/api/dashboard/stats \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

---

## 📱 Frontend Integration Examples

### React Hook for Auth

```javascript
import { useState, useEffect } from "react";

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const register = async (userData) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    });

    const data = await res.json();

    if (data.status === "success") {
      localStorage.setItem("token", data.token);
      setUser(data.data.user);
    }

    return data;
  };

  const login = async (email, password) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (data.status === "success") {
      localStorage.setItem("token", data.token);
      setUser(data.data.user);
    }

    return data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return { user, loading, register, login, logout };
};
```

---

✅ **النظام جاهز للاستخدام!**
