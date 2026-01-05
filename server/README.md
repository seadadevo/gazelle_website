# Fashion E-commerce Admin Dashboard API

## 📋 نظرة عامة

واجهة برمجية RESTful كاملة لإدارة لوحة تحكم متجر أزياء نسائية. تم بناؤها باستخدام Node.js، Express.js، MongoDB، وMongoos e.

## 🚀 المميزات

### 🔐 المصادقة والصلاحيات

- تسجيل دخول آمن باستخدام JWT
- نوعان من المستخدمين: **User** (عملاء) و **Admin** (مدير)
- تسجيل جديد للعملاء عبر API
- المديرون يتم إنشاؤهم يدوياً في قاعدة البيانات
- حماية المسارات والتحكم بالصلاحيات

### 📊 لوحة التحكم (Dashboard)

- إحصائيات شاملة (KPIs)
- رسوم بيانية للطلبات والإيرادات
- المنتجات الأكثر مبيعاً
- تنبيهات المخزون المنخفض
- آخر الطلبات

### 🛍️ إدارة المنتجات

- CRUD كامل للمنتجات
- إدارة المخزون (الكميات، المقاسات، الألوان)
- تصنيف المنتجات
- البحث والفلترة المتقدمة
- المنتجات المميزة والجديدة

### 📦 إدارة الطلبات

- تتبع حالة الطلبات
- تحديث حالة الدفع
- إضافة معلومات الشحن والتتبع
- سجل تاريخي لحالات الطلب
- إحصائيات الطلبات

### 👥 إدارة العملاء

- قاعدة بيانات العملاء
- تتبع الطلبات والمشتريات
- عناوين الشحن المتعددة

### 🏷️ التصنيفات والمجموعات

- إدارة تصنيفات المنتجات
- مجموعات موسمية
- التصنيفات الفرعية

## 🛠️ التقنيات المستخدمة

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JWT
- **Security:** Helmet, CORS, Rate Limiting
- **Validation:** Mongoose Validators

## 📦 التثبيت

### المتطلبات

- Node.js >= 18.0.0
- MongoDB >= 6.0
- npm >= 9.0.0

### الخطوات

1. **استنساخ المشروع**

```bash
git clone <repository-url>
cd server
```

2. **تثبيت الحزم**

```bash
npm install
```

3. **إعداد ملف البيئة**

```bash
cp .env.example .env
# ثم قم بتعديل الملف وإضافة بياناتك
```

4. **تشغيل MongoDB**
   تأكد من تشغيل MongoDB محلياً أو استخدم MongoDB Atlas

5. **تشغيل الخادم**

```bash
# Development
npm run dev

# Production
npm start
```

## 🔧 الإعداد

### متغيرات البيئة (.env)

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/gazelle_fashion_admin
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d
JWT_COOKIE_EXPIRES_IN=7
CORS_ORIGIN=http://localhost:3000
```

## 📚 API Endpoints

### Authentication

```
POST   /api/auth/login              - تسجيل الدخول
POST   /api/auth/logout             - تسجيل الخروج
GET    /api/auth/me                 - معلومات المستخدم الحالي
PATCH  /api/auth/update-password    - تحديث كلمة المرور
PATCH  /api/auth/update-profile     - تحديث الملف الشخصي
```

### Dashboard

```
GET    /api/dashboard/stats         - إحصائيات لوحة التحكم الكاملة
GET    /api/dashboard/quick-stats   - إحصائيات سريعة
```

### Products

```
GET    /api/products                - جميع المنتجات (مع فلترة وبحث)
GET    /api/products/:id            - منتج واحد
POST   /api/products                - إنشاء منتج جديد
PATCH  /api/products/:id            - تحديث منتج
DELETE /api/products/:id            - حذف منتج
PATCH  /api/products/:id/stock      - تحديث المخزون
GET    /api/products/low-stock      - المنتجات منخفضة المخزون
GET    /api/products/stats          - إحصائيات المنتجات
```

### Orders

```
GET    /api/orders                  - جميع الطلبات
GET    /api/orders/:id              - طلب واحد
POST   /api/orders                  - إنشاء طلب
PATCH  /api/orders/:id              - تحديث طلب
DELETE /api/orders/:id              - حذف طلب
PATCH  /api/orders/:id/status       - تحديث حالة الطلب
PATCH  /api/orders/:id/payment      - تحديث حالة الدفع
PATCH  /api/orders/:id/tracking     - تحديث معلومات التتبع
GET    /api/orders/stats            - إحصائيات الطلبات
```

### Categories

```
GET    /api/categories              - جميع التصنيفات
GET    /api/categories/:id          - تصنيف واحد
POST   /api/categories              - إنشاء تصنيف
PATCH  /api/categories/:id          - تحديث تصنيف
DELETE /api/categories/:id          - حذف تصنيف
```

### Collections

```
GET    /api/collections             - جميع المجموعات
GET    /api/collections/:id         - مجموعة واحدة
POST   /api/collections             - إنشاء مجموعة
PATCH  /api/collections/:id         - تحديث مجموعة
DELETE /api/collections/:id         - حذف مجموعة
```

### Customers

```
GET    /api/customers               - جميع العملاء
GET    /api/customers/:id           - عميل واحد
POST   /api/customers               - إنشاء عميل
PATCH  /api/customers/:id           - تحديث عميل
DELETE /api/customers/:id           - حذف عميل
GET    /api/customers/stats         - إحصائيات العملاء
```

### Users (Admin only)

```
GET    /api/users                   - جميع المستخدمين
GET    /api/users/:id               - مستخدم واحد
POST   /api/users                   - إنشاء مستخدم
PATCH  /api/users/:id               - تحديث مستخدم
DELETE /api/users/:id               - حذف مستخدم
PATCH  /api/users/:id/toggle-active - تفعيل/إلغاء تفعيل
PATCH  /api/users/:id/change-role   - تغيير الصلاحية
GET    /api/users/stats             - إحصائيات المستخدمين
```

## 🔒 الصلاحيات

### Admin (مدير)

- الوصول الكامل لجميع المسارات
- إدارة المستخدمين والصلاحيات
- حذف أي بيانات

### Editor (محرر)

- إدارة المنتجات والطلبات والعملاء
- تحديث حالات الطلبات
- لا يمكنه إدارة المستخدمين

### Viewer (مشاهد)

- قراءة البيانات فقط
- عرض الإحصائيات
- لا يمكنه التعديل أو الحذف

## 📊 نماذج البيانات

### المنتج (Product)

- المعلومات الأساسية: عنوان، وصف، سعر
- الصور والمقاسات والألوان
- المخزون والكميات
- التصنيف والمجموعة
- حالات: نشط، مميز، جديد، الأكثر مبيعاً

### الطلب (Order)

- معلومات العميل
- المنتجات المطلوبة
- عنوان الشحن
- حالة الطلب والدفع
- معلومات التتبع
- سجل تاريخي للحالات

### العميل (Customer)

- المعلومات الشخصية
- عناوين الشحن المتعددة
- إجمالي الطلبات والمشتريات

### المستخدم (User)

- معلومات المصادقة
- الصلاحيات
- آخر تسجيل دخول

## 🎯 المميزات المتقدمة

### Aggregation Pipelines

جميع الإحصائيات تستخدم MongoDB Aggregation لأداء محسّن:

- إحصائيات لوحة التحكم
- الإيرادات الشهرية
- المنتجات الأكثر مبيعاً
- توزيع الطلبات

### API Features

- **Filtering**: فلترة متقدمة مع معاملات مقارنة
- **Searching**: بحث نصي في حقول متعددة
- **Sorting**: ترتيب متعدد الحقول
- **Pagination**: صفحات مع معلومات تفصيلية
- **Field Limiting**: اختيار حقول محددة

### الأمان

- حماية ضد NoSQL Injection
- Rate Limiting متدرج
- CORS محدد
- Helmet للأمان العام
- تشفير كلمات المرور
- JWT آمن

## 🚦 حالات HTTP

- **200** - نجاح
- **201** - تم الإنشاء
- **400** - خطأ في البيانات
- **401** - غير مصرح
- **403** - ممنوع
- **404** - غير موجود
- **500** - خطأ في الخادم

## 📝 الاستجابة القياسية

### نجاح

```json
{
  "status": "success",
  "message": "رسالة بالعربية",
  "data": {
    // البيانات
  }
}
```

### خطأ

```json
{
  "status": "error",
  "message": "وصف الخطأ بالعربية"
}
```

## 🧪 الاختبار

```bash
# Health Check
curl http://localhost:5000/health

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}'
```

## 📈 الأداء

- Indexes محسّنة على الحقول الأكثر استعلاماً
- Aggregation Pipelines للإحصائيات
- Compression للاستجابات
- Connection Pooling لقاعدة البيانات

## 🤝 المساهمة

هذا مشروع تجاري جاهز للإنتاج. للمساهمة:

1. Fork المشروع
2. إنشاء فرع للميزة الجديدة
3. Commit التغييرات
4. Push للفرع
5. فتح Pull Request

## 📄 الترخيص

هذا المشروع مملوك ومحمي بحقوق النشر.

## ✨ ملاحظات

- جميع الرسائل والاستجابات بالعربية
- جاهز للاستخدام مع Next.js أو React
- يدعم MongoDB Atlas للاستضافة السحابية
- معد للنشر على Vercel, Heroku, أو AWS

---

Built with ❤️ for Fashion E-commerce
