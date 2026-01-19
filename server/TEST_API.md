# 🧪 اختبار API - أمثلة سريعة

## ✅ تم التعديل: نظام User و Admin فقط

---

## 1️⃣ تسجيل مستخدم جديد (User Registration)

### ✨ NEW - للعملاء فقط

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "سارة أحمد",
    "email": "sara@example.com",
    "password": "Sara@123456",
    "confirmPassword": "Sara@123456"
  }'
```

**Expected Response:**

```json
{
  "status": "success",
  "message": "تم إنشاء الحساب بنجاح",
  "token": "eyJhbGc...",
  "data": {
    "user": {
      "_id": "...",
      "name": "سارة أحمد",
      "email": "sara@example.com",
      "role": "user",
      "isActive": true
    }
  }
}
```

---

## 2️⃣ تسجيل الدخول (Login) - Users & Admins

### For User:

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "sara@example.com",
    "password": "Sara@123456"
  }'
```

### For Admin:

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@gazelle.com",
    "password": "Admin@123456"
  }'
```

---

## 3️⃣ إنشاء Admin (يدوياً فقط)

### Using seed script:

```bash
npm run seed:admin
```

**Credentials created:**

- Email: `admin@gazelle.com`
- Password: `Admin@123456`
- Role: `admin`

---

## 4️⃣ الوصول لمسارات محمية

### Get current user info:

```bash
# احفظ الـ token من response التسجيل/الدخول
TOKEN="your_token_here"

curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

---

## 5️⃣ Admin Dashboard (Admin Only)

### Get Dashboard Stats:

```bash
# يجب استخدام admin token
ADMIN_TOKEN="admin_token_here"

curl http://localhost:5000/api/dashboard/stats \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**For User (will fail):**

```bash
USER_TOKEN="user_token_here"

curl http://localhost:5000/api/dashboard/stats \
  -H "Authorization: Bearer $USER_TOKEN"

# Response:
{
  "status": "error",
  "message": "You do not have permission to perform this action."
}
```

---

## 6️⃣ إدارة المنتجات (Admin Only)

### Get all products (Both users can see):

```bash
curl http://localhost:5000/api/products \
  -H "Authorization: Bearer $TOKEN"
```

### Create product (Admin only):

```bash
curl -X POST http://localhost:5000/api/products \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "فستان أنيق",
    "description": "فستان بتصميم عصري",
    "price": 299.99,
    "stockQuantity": 50,
    "category": "CATEGORY_ID",
    "isActive": true
  }'
```

---

## 🔐 Summary of Changes

| Action             | Old System            | New System                                    |
| ------------------ | --------------------- | --------------------------------------------- |
| User Types         | Admin, Editor, Viewer | **User, Admin**                               |
| User Registration  | ❌ Not available      | ✅ `POST /api/auth/register`                  |
| Admin Creation     | Via API               | ⚠️ **Manual only** (seed script or direct DB) |
| Dashboard Access   | Admin, Editor, Viewer | ✅ **Admin only**                             |
| Product Management | Admin, Editor         | ✅ **Admin only**                             |
| Order Management   | Admin, Editor         | ✅ **Admin only**                             |

---

## ✅ Test Workflow

### 1. Start Server

```bash
cd server
npm run dev
```

### 2. Create Admin

```bash
npm run seed:admin
```

### 3. Register a User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "أحمد محمد",
    "email": "ahmed@example.com",
    "password": "Ahmed@123",
    "confirmPassword": "Ahmed@123"
  }'
```

### 4. Login as User

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "ahmed@example.com",
    "password": "Ahmed@123"
  }'
# Save the token
```

### 5. Login as Admin

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@gazelle.com",
    "password": "Admin@123456"
  }'
# Save the admin token
```

### 6. Test User Access (Should Work)

```bash
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer USER_TOKEN"
```

### 7. Test User Dashboard Access (Should Fail)

```bash
curl http://localhost:5000/api/dashboard/stats \
  -H "Authorization: Bearer USER_TOKEN"

# Expected: 403 Forbidden
```

### 8. Test Admin Dashboard Access (Should Work)

```bash
curl http://localhost:5000/api/dashboard/stats \
  -H "Authorization: Bearer ADMIN_TOKEN"

# Expected: Success with data
```

---

## 📋 API Endpoints Summary

### Public (No Auth Required)

- ✅ `POST /api/auth/register` - تسجيل user جديد
- ✅ `POST /api/auth/login` - تسجيل دخول
- ✅ `GET /health` - فحص الخادم

### Protected (Auth Required - Both User & Admin)

- ✅ `GET /api/auth/me` - معلومات المستخدم
- ✅ `PATCH /api/auth/update-password` - تغيير كلمة المرور
- ✅ `PATCH /api/auth/update-profile` - تحديث الملف الشخصي
- ✅ `POST /api/auth/logout` - تسجيل خروج

### Admin Only

- ✅ `GET /api/dashboard/stats` - إحصائيات لوحة التحكم
- ✅ `POST /api/products` - إنشاء منتج
- ✅ `PATCH /api/products/:id` - تحديث منتج
- ✅ `DELETE /api/products/:id` - حذف منتج
- ✅ `POST /api/categories` - إنشاء تصنيف
- ✅ `POST /api/collections` - إنشاء مجموعة
- ✅ `GET /api/orders` - جميع الطلبات
- ✅ `PATCH /api/orders/:id/status` - تحديث حالة طلب
- ✅ `GET /api/customers` - جميع العملاء
- ✅ `GET /api/users` - جميع المستخدمين
- ✅ All CRUD operations on resources

---

## 🎯 Next Steps

1. ✅ إنشاء admin: `npm run seed:admin`
2. ✅ تسجيل user للاختبار
3. ✅ اختبار الوصول للمسارات المختلفة
4. ✅ ربط Frontend مع Backend
5. ✅ اختبار تدفق العمل الكامل

---

**System is ready for integration! 🚀**
