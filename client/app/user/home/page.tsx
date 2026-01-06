'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function UserHomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 p-8">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl text-center">
              مرحباً بك في غازيل
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center py-12">
            <div className="space-y-4">
              <p className="text-xl text-muted-foreground">
                متجر الأزياء الفاخرة
              </p>
              <p className="text-muted-foreground">
                قريباً... سيتم إطلاق المتجر الإلكتروني
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
