"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useDropzone } from "react-dropzone";
import { productsApi, categoriesApi, collectionsApi, Product } from "@/lib/api/dashboard";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  X,
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Save,
  ArrowRight,
  Package,
  Palette,
  Ruler,
  ImageIcon,
  Tag,
  DollarSign,
  Sparkles,
} from "lucide-react";

// Available size options
const AVAILABLE_SIZES = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL", "One Size"];

// --- Schema Definition ---
const productSchema = z.object({
  title: z.string().min(3, "اسم المنتج يجب أن يكون 3 أحرف على الأقل"),
  description: z.string().min(10, "الوصف يجب أن يكون 10 أحرف على الأقل"),
  price: z.coerce.number().min(1, "السعر يجب أن يكون أكبر من 0"),
  discountPrice: z.coerce.number().optional(),
  stockQuantity: z.coerce.number().min(0, "الكمية يجب أن تكون 0 أو أكثر"),
  sku: z.string().optional(),
  category: z.string().min(1, "الرجاء اختيار التصنيف"),
  collectionId: z.string().optional(),
  sizes: z.array(z.string()).min(1, "يجب إضافة مقاس واحد على الأقل"),
  colors: z.array(z.string()).optional(),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});

type ProductFormData = z.infer<typeof productSchema>;

interface ProductFormProps {
  initialData?: Product;
  isEditing?: boolean;
}

export function ProductForm({
  initialData,
  isEditing = false,
}: ProductFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  // --- State ---
  const [previewImages, setPreviewImages] = useState<string[]>(
    initialData?.images || []
  );
  const [newImages, setNewImages] = useState<File[]>([]);

  // Local state for interactive inputs
  const [tempSize, setTempSize] = useState("");
  const [tempColor, setTempColor] = useState("#000000"); // Default to black for picker

  // --- Queries ---
  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: categoriesApi.getAll,
  });

  const { data: collectionsData } = useQuery({
    queryKey: ["collections"],
    queryFn: () => collectionsApi.getAll({ isActive: true }),
  });

  const collections = collectionsData?.data?.collections || [];

  // --- Form Hook ---
  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    trigger,
    formState: { errors, isDirty },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: initialData?.title || "",
      description: initialData?.description || "",
      price: initialData?.price || 0,
      discountPrice: initialData?.discountPrice,
      stockQuantity: initialData?.stockQuantity || 0,
      sku: initialData?.sku || "",
      category: initialData?.category?._id || "",
      collectionId: initialData?.collection?._id || "",
      sizes: initialData?.sizes || [],
      colors: initialData?.colors || [],
      isActive: initialData?.isActive ?? true,
      isFeatured: initialData?.isFeatured ?? false,
    },
  });

  const currentSizes = watch("sizes");
  const currentColors = watch("colors") || [];

  // --- Handlers ---

  // 1. Image Handling
  const onDrop = useCallback((acceptedFiles: File[]) => {
    setNewImages((prev) => [...prev, ...acceptedFiles]);
    const newPreviews = acceptedFiles.map((file) => URL.createObjectURL(file));
    setPreviewImages((prev) => [...prev, ...newPreviews]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp"] },
    maxSize: 5242880, // 5MB
  });

  const removeImage = (index: number) => {
    setPreviewImages((prev) => prev.filter((_, i) => i !== index));
    // Complex logic to handle existing vs new images omitted for brevity,
    // normally you'd track IDs of deleted existing images.
    if (index >= (initialData?.images?.length || 0)) {
      const newIndex = index - (initialData?.images?.length || 0);
      setNewImages((prev) => prev.filter((_, i) => i !== newIndex));
    }
  };

  // 2. Size Handling (Tag System)
  const handleAddSize = (e?: React.KeyboardEvent) => {
    if (e && e.key !== "Enter") return;
    e?.preventDefault();

    const sizeToAdd = tempSize.trim().toUpperCase();
    if (sizeToAdd && !currentSizes.includes(sizeToAdd)) {
      setValue("sizes", [...currentSizes, sizeToAdd], { shouldValidate: true });
      setTempSize("");
    }
  };

  const removeSize = (sizeToRemove: string) => {
    setValue(
      "sizes",
      currentSizes.filter((s) => s !== sizeToRemove),
      { shouldValidate: true }
    );
  };

  // 3. Color Handling (Visual Picker)
  const handleAddColor = () => {
    if (!currentColors.includes(tempColor)) {
      setValue("colors", [...currentColors, tempColor], { shouldDirty: true });
    }
  };

  const removeColor = (colorToRemove: string) => {
    setValue(
      "colors",
      currentColors.filter((c) => c !== colorToRemove),
      { shouldDirty: true }
    );
  };

  // 4. Submission
  const mutation = useMutation({
    mutationFn: async (data: ProductFormData) => {
      // Build the product data object - only include discountPrice if it's valid and less than price
      const discountPrice = data.discountPrice && data.discountPrice > 0 && data.discountPrice < data.price 
        ? data.discountPrice 
        : undefined;
      
      // Generate variants from sizes and colors
      // Backend requires at least one variant
      const generateVariants = () => {
        const variants: Array<{
          size: string;
          color: string;
          colorCode: string;
          sku: string;
          stock: number;
          price: number;
          isActive: boolean;
        }> = [];
        
        const sizes = data.sizes?.length ? data.sizes : ['One Size'];
        const colors = data.colors?.length ? data.colors : [{ name: 'Default', hex: '#000000' }];
        const stockPerVariant = Math.floor((data.stockQuantity || 0) / (sizes.length * colors.length)) || 1;
        const titleSlug = data.title.replace(/\s+/g, '-').toUpperCase().slice(0, 10);
        
        sizes.forEach(size => {
          colors.forEach(color => {
            const colorName = typeof color === 'string' ? color : color.name;
            const colorCode = typeof color === 'string' ? '#000000' : color.hex;
            const sku = `${titleSlug}-${colorName.slice(0, 3).toUpperCase()}-${size}-${Date.now().toString(36).toUpperCase()}`;
            
            variants.push({
              size,
              color: colorName,
              colorCode,
              sku,
              stock: stockPerVariant,
              price: data.price,
              isActive: true
            });
          });
        });
        
        return variants;
      };
      
      const productData: Record<string, any> = {
        title: data.title,
        description: data.description,
        price: data.price,
        category: data.category,
        variants: generateVariants(),
        isActive: data.isActive,
        isFeatured: data.isFeatured,
        // Images will be handled separately when we add image upload support
        images: previewImages.filter(img => !img.startsWith('blob:')).map(url => ({ url, alt: data.title })),
      };

      // Only add optional fields if they have valid values
      if (discountPrice) productData.discountPrice = discountPrice;
      if (data.sku) productData.sku = data.sku;
      if (data.collectionId) productData.collection = data.collectionId;

      console.log('Sending product data:', JSON.stringify(productData, null, 2));

      if (isEditing && initialData?._id) {
        return productsApi.update(initialData._id, productData);
      }
      return productsApi.create(productData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      router.push("/admin/products");
    },
    onError: (error: unknown) => {
      // Better error logging
      const err = error as { response?: { data?: { message?: string } }; message?: string }
      const errorMessage = err.response?.data?.message || err.message || 'Unknown error'
      console.error('Error creating product:', errorMessage, error);
    },
  });

  const onSubmit = (data: ProductFormData) => mutation.mutate(data);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 pb-20">
      {/* --- Header Actions --- */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-l from-primary/10 via-primary/5 to-transparent border p-6 mb-8">
        <div className="absolute top-0 left-0 w-32 h-32 bg-primary/10 rounded-full -translate-x-16 -translate-y-16 blur-2xl" />
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary/10 rounded-xl">
                <Package className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  {isEditing ? `تعديل: ${initialData?.title}` : "إضافة منتج جديد"}
                </h1>
                <p className="text-sm text-muted-foreground">
                  قم بتعبئة التفاصيل بعناية لضمان أفضل عرض للمنتج
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" onClick={() => router.back()} className="gap-2">
              <X className="w-4 h-4" />
              إلغاء
            </Button>
            <Button
              type="submit"
              size="lg"
              disabled={mutation.isPending}
              className="min-w-[160px] gap-2 shadow-lg shadow-primary/20"
            >
              {mutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {isEditing ? "حفظ التعديلات" : "نشر المنتج"}
            </Button>
          </div>
        </div>

        {/* Error Message */}
        {mutation.isError && (
          <div className="mt-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
            <div>
              <p className="font-medium text-destructive">حدث خطأ أثناء حفظ المنتج</p>
              <p className="text-sm text-muted-foreground">
                {(mutation.error as any)?.response?.data?.message || 'يرجى المحاولة مرة أخرى'}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* === Left Column: Main Info === */}
        <div className="lg:col-span-2 space-y-8">
          {/* Basic Details */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-primary" />
                تفاصيل المنتج
              </CardTitle>
              <CardDescription>العنوان والوصف الأساسي للمنتج</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-base font-medium">
                  اسم المنتج <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  placeholder="مثال: قميص كتان صيفي"
                  {...register("title")}
                  className="text-lg"
                />
                {errors.title && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="font-medium">الوصف <span className="text-destructive">*</span></Label>
                <Textarea
                  id="description"
                  placeholder="اكتب وصفاً جذاباً ومفصلاً للمنتج..."
                  className="min-h-[160px] resize-none leading-relaxed"
                  {...register("description")}
                />
                {errors.description && (
                  <p className="text-sm text-destructive flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    {errors.description.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Pricing & Inventory */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-primary" />
                البيانات المالية والمخزون
              </CardTitle>
              <CardDescription>تحديد الأسعار وكمية المخزون</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="price" className="font-medium">السعر الأساسي <span className="text-destructive">*</span></Label>
                  <div className="relative">
                    <Input
                      id="price"
                      type="number"
                      min="0"
                      step="0.01"
                      {...register("price")}
                      className="pl-16 text-lg font-semibold"
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold text-sm bg-muted px-2 py-0.5 rounded">
                      EGP
                    </span>
                  </div>
                  {errors.price && (
                    <p className="text-sm text-destructive flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" />
                      {errors.price.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="discountPrice" className="font-medium flex items-center gap-2">
                    سعر الخصم
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">اختياري</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="discountPrice"
                      type="number"
                      min="0"
                      step="0.01"
                      {...register("discountPrice")}
                      className="pl-16"
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold text-sm bg-muted px-2 py-0.5 rounded">
                      EGP
                    </span>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="stock">الكمية المتاحة</Label>
                  <Input
                    id="stock"
                    type="number"
                    min="0"
                    {...register("stockQuantity")}
                  />
                  {errors.stockQuantity && (
                    <p className="text-sm text-destructive flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" />
                      {errors.stockQuantity.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sku" className="font-medium flex items-center gap-2">
                    رمز المنتج (SKU)
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">اختياري</span>
                  </Label>
                  <Input
                    id="sku"
                    {...register("sku")}
                    placeholder="مثال: GZL-SHIRT-001"
                    className="uppercase font-mono"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Variants (Sizes & Colors) - IMPROVED */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Ruler className="w-5 h-5 text-primary" />
                الخيارات والمتغيرات
              </CardTitle>
              <CardDescription>
                تخصيص الألوان والمقاسات المتاحة لهذا المنتج
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* Sizes Section - Improved */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    <Ruler className="w-4 h-4" />
                    المقاسات المتاحة
                    <span className="text-destructive">*</span>
                  </Label>
                  <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                    {currentSizes.length} مقاس محدد
                  </span>
                </div>

                {/* Quick Size Buttons */}
                <div className="p-4 bg-gradient-to-br from-muted/30 to-muted/10 rounded-xl border">
                  <p className="text-xs text-muted-foreground mb-3">اضغط لإضافة أو إزالة المقاس:</p>
                  <div className="flex flex-wrap gap-2">
                    {AVAILABLE_SIZES.map((size) => {
                      const isSelected = currentSizes.includes(size);
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              removeSize(size);
                            } else {
                              setValue("sizes", [...currentSizes, size], { shouldValidate: true });
                            }
                          }}
                          className={`
                            relative px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                            ${isSelected 
                              ? "bg-primary text-primary-foreground shadow-md ring-2 ring-primary/30 scale-105" 
                              : "bg-card hover:bg-secondary border border-border hover:border-primary/50 text-muted-foreground hover:text-foreground"
                            }
                          `}
                        >
                          {isSelected && (
                            <CheckCircle2 className="w-3 h-3 absolute -top-1 -right-1 text-primary-foreground bg-primary rounded-full" />
                          )}
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Size Input */}
                <div className="flex gap-2 items-center">
                  <div className="flex-1 relative">
                    <Input
                      value={tempSize}
                      onChange={(e) => setTempSize(e.target.value.toUpperCase())}
                      onKeyDown={handleAddSize}
                      placeholder="أضف مقاس مخصص..."
                      className="pl-10"
                    />
                    <Plus className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => handleAddSize()}
                    disabled={!tempSize.trim()}
                    className="shrink-0"
                  >
                    <Plus className="w-4 h-4 ml-1" />
                    إضافة
                  </Button>
                </div>

                {/* Selected Sizes Display */}
                {currentSizes.length > 0 && (
                  <div className="p-4 bg-card rounded-xl border shadow-sm">
                    <p className="text-xs text-muted-foreground mb-3">المقاسات المحددة (اضغط على × للحذف):</p>
                    <div className="flex flex-wrap gap-2">
                      {currentSizes.map((size) => (
                        <div
                          key={size}
                          className="group flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1.5 rounded-full text-sm font-medium border border-primary/20"
                        >
                          <span>{size}</span>
                          <button
                            type="button"
                            onClick={() => removeSize(size)}
                            className="opacity-60 hover:opacity-100 hover:text-destructive transition-all"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {errors.sizes && (
                  <p className="text-sm text-destructive flex items-center gap-1.5 bg-destructive/10 px-3 py-2 rounded-lg">
                    <AlertCircle className="w-4 h-4" />
                    {errors.sizes.message}
                  </p>
                )}
              </div>

              <Separator />

              {/* Colors Section - Improved */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    <Palette className="w-4 h-4" />
                    الألوان المتاحة
                  </Label>
                  <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                    {currentColors.length} لون محدد
                  </span>
                </div>

                {/* Color Picker */}
                <div className="flex items-center gap-3 p-4 bg-gradient-to-br from-muted/30 to-muted/10 rounded-xl border">
                  <div className="relative">
                    <div className="h-12 w-12 rounded-xl border-2 border-border shadow-md overflow-hidden cursor-pointer hover:scale-105 transition-transform">
                      <input
                        type="color"
                        value={tempColor}
                        onChange={(e) => setTempColor(e.target.value)}
                        className="h-[200%] w-[200%] -translate-x-1/4 -translate-y-1/4 cursor-pointer"
                        title="اختر لون"
                      />
                    </div>
                  </div>
                  <div className="flex-1">
                    <Input
                      value={tempColor}
                      onChange={(e) => setTempColor(e.target.value)}
                      placeholder="#000000"
                      className="font-mono uppercase"
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={handleAddColor}
                    disabled={currentColors.includes(tempColor)}
                    className="shrink-0"
                  >
                    <Plus className="w-4 h-4 ml-1" />
                    إضافة اللون
                  </Button>
                </div>

                {/* Colors Display */}
                <div className="min-h-[60px] p-4 bg-card rounded-xl border shadow-sm">
                  {currentColors.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-2">
                      لم يتم إضافة ألوان بعد. استخدم منتقي الألوان أعلاه لإضافة ألوان.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-3">
                      {currentColors.map((color, index) => (
                        <div
                          key={index}
                          className="group relative flex items-center gap-2 bg-background border pl-2 pr-3 py-2 rounded-xl shadow-sm hover:shadow-md transition-shadow"
                        >
                          <div
                            className="w-8 h-8 rounded-lg border-2 shadow-inner"
                            style={{ backgroundColor: color }}
                          />
                          <span className="text-xs font-mono uppercase text-muted-foreground">
                            {color}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeColor(color)}
                            className="ml-1 p-1 rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* === Right Column: Sidebar Settings === */}
        <div className="space-y-6">
          {/* Status Card - Redesigned */}
          <Card className="border-l-4 border-l-primary shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">حالة النشر</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border">
                <div className="space-y-0.5">
                  <Label className="text-base">تفعيل المنتج</Label>
                  <p className="text-xs text-muted-foreground">
                    عرض المنتج في المتجر
                  </p>
                </div>
                <Controller
                  control={control}
                  name="isActive"
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border">
                <div className="space-y-0.5">
                  <Label className="text-base flex items-center gap-1">
                    مميز <CheckCircle2 className="w-3 h-3 text-yellow-500" />
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    تثبيت في الصفحة الرئيسية
                  </p>
                </div>
                <Controller
                  control={control}
                  name="isFeatured"
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Organization */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">التنظيم</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>التصنيف</Label>
                <Controller
                  control={control}
                  name="category"
                  render={({ field }) => (
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="اختر التصنيف" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories?.data?.categories?.map((cat: any) => (
                          <SelectItem key={cat._id} value={cat._id}>
                            {cat.name}
                          </SelectItem>
                        )) || (
                          <div className="p-2 text-sm text-muted-foreground">
                            جاري التحميل...
                          </div>
                        )}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.category && (
                  <p className="text-sm text-destructive">
                    {errors.category.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>المجموعة (اختياري)</Label>
                <Controller
                  control={control}
                  name="collectionId"
                  render={({ field }) => (
                    <Select
                      onValueChange={(value) => field.onChange(value === "none" ? "" : value)}
                      defaultValue={field.value || "none"}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="-- بدون مجموعة --" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">-- بدون مجموعة --</SelectItem>
                        {collections.length > 0 ? (
                          collections.map((col: any) => (
                            <SelectItem key={col._id} value={col._id}>
                              {col.name} ({col.year})
                            </SelectItem>
                          ))
                        ) : (
                          <div className="p-2 text-sm text-muted-foreground text-center">
                            لا توجد مجموعات. أضف مجموعة من صفحة المجموعات.
                          </div>
                        )}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Media Upload - Visual Improvement */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">صور المنتج</CardTitle>
            </CardHeader>
            <CardContent>
              <div
                {...getRootProps()}
                className={`
                                    relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ease-in-out
                                    ${
                                      isDragActive
                                        ? "border-primary bg-primary/5 scale-[0.99]"
                                        : "border-muted-foreground/20 hover:border-primary/50 hover:bg-muted/30"
                                    }
                                `}
              >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center gap-3">
                  <div className="p-3 bg-background rounded-full shadow-sm border">
                    <Upload className="h-6 w-6 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium text-sm">
                      اضغط للرفع أو اسحب الصور هنا
                    </p>
                    <p className="text-xs text-muted-foreground">
                      يدعم PNG, JPG, WEBP
                    </p>
                  </div>
                </div>
              </div>

              {/* Image Grid */}
              {previewImages.length > 0 && (
                <div className="grid grid-cols-2 gap-3 mt-6">
                  {previewImages.map((src, index) => (
                    <div
                      key={index}
                      className="group relative aspect-square rounded-lg overflow-hidden border bg-background shadow-sm"
                    >
                      <img
                        src={src}
                        alt={`Preview ${index}`}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="h-8 w-8 rounded-full"
                          onClick={() => removeImage(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      {index === 0 && (
                        <div className="absolute top-2 right-2 bg-primary/90 text-primary-foreground text-[10px] px-2 py-0.5 rounded-full shadow-sm">
                          الرئيسية
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
