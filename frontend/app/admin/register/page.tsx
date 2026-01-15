"use client"

import type React from "react"

import { useState, Suspense } from "react"
import { useRouter } from "next/navigation"
import { AdminSidebar } from "@/components/admin-sidebar"
import { FaceCaptureGrid } from "@/components/face-capture-grid"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Save, Loader2, UserPlus, Camera } from "lucide-react"

const departments = ["Engineering", "Design", "Marketing", "HR", "Sales", "Finance", "Operations"]

export default function RegisterEmployeePage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
    position: "",
    phone: "",
  })
  const [faceImages, setFaceImages] = useState<string[]>(Array(6).fill(""))

  const capturedCount = faceImages.filter((img) => img !== "").length

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Filter out empty strings from faceImages
      const validFaceImages = faceImages.filter(img => img !== "")
      
      if (validFaceImages.length < 1) {
        alert("Please capture at least 1 face image")
        setIsSubmitting(false)
        return
      }

      // Import API client dynamically to avoid server-side issues
      const api = (await import("@/lib/api")).api
      
      await api.registerEmployee({
        name: formData.name,
        email: formData.email,
        department: formData.department,
        position: formData.position,
        face_images: validFaceImages
      })

      console.log("Employee registered successfully")
      alert("Employee registered successfully!")
      router.push("/admin/employees")
    } catch (error: any) {
      console.error("Registration failed:", error)
      alert(error.message || "Failed to register employee. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const updateFormData = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={null}>
        <AdminSidebar />
      </Suspense>
      <main className="pl-64">
        <div className="p-8">
          <div className="mb-8">
            <Button
              variant="ghost"
              onClick={() => router.back()}
              className="mb-4 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Employees
            </Button>
            <h1 className="text-2xl font-bold text-foreground">Register New Employee</h1>
            <p className="text-muted-foreground">Add employee details and capture face images for recognition</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-foreground flex items-center gap-2">
                    <UserPlus className="h-5 w-5" />
                    Employee Information
                  </CardTitle>
                  <CardDescription className="text-muted-foreground">
                    Enter the employee&apos;s personal and work details
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-foreground">
                      Full Name *
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => updateFormData("name", e.target.value)}
                      placeholder="Enter full name"
                      required
                      className="bg-secondary border-border"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-foreground">
                      Email Address *
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateFormData("email", e.target.value)}
                      placeholder="employee@company.com"
                      required
                      className="bg-secondary border-border"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-foreground">
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => updateFormData("phone", e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="bg-secondary border-border"
                    />
                  </div>

                  <Separator className="bg-border" />

                  <div className="space-y-2">
                    <Label htmlFor="department" className="text-foreground">
                      Department *
                    </Label>
                    <Select value={formData.department} onValueChange={(value) => updateFormData("department", value)}>
                      <SelectTrigger className="bg-secondary border-border">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border">
                        {departments.map((dept) => (
                          <SelectItem key={dept} value={dept}>
                            {dept}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="position" className="text-foreground">
                      Position *
                    </Label>
                    <Input
                      id="position"
                      value={formData.position}
                      onChange={(e) => updateFormData("position", e.target.value)}
                      placeholder="e.g. Senior Developer"
                      required
                      className="bg-secondary border-border"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-foreground flex items-center gap-2">
                    <Camera className="h-5 w-5" />
                    Face Registration
                  </CardTitle>
                  <CardDescription className="text-muted-foreground">
                    Capture {capturedCount}/6 face images for attendance recognition
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <FaceCaptureGrid images={faceImages} onImagesChange={setFaceImages} maxImages={6} />
                </CardContent>
              </Card>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                className="border-border bg-transparent"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  isSubmitting || !formData.name || !formData.email || !formData.department || capturedCount < 1
                }
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Registering...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Register Employee
                  </>
                )}
              </Button>
            </div>

            {capturedCount < 1 && (
              <p className="mt-2 text-sm text-chart-4 text-right">
                Please capture at least 1 face image before registering
              </p>
            )}
          </form>
        </div>
      </main>
    </div>
  )
}
