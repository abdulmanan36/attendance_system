"use client"

import { useState, Suspense } from "react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Save, Server, Clock, Bell } from "lucide-react"

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    apiEndpoint: "http://localhost:8000",
    recognitionThreshold: "0.8",
    workStartTime: "09:00",
    lateThreshold: "15",
    enableNotifications: true,
  })

  const handleSave = () => {
    console.log("Saving settings:", settings)
    alert("Settings saved successfully!")
  }

  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={null}>
        <AdminSidebar />
      </Suspense>
      <main className="pl-64">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-foreground">Settings</h1>
            <p className="text-muted-foreground">Configure system preferences and API connections</p>
          </div>

          <div className="grid gap-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center gap-2">
                  <Server className="h-5 w-5" />
                  API Configuration
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Configure your FastAPI backend connection
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="apiEndpoint" className="text-foreground">
                    API Endpoint URL
                  </Label>
                  <Input
                    id="apiEndpoint"
                    value={settings.apiEndpoint}
                    onChange={(e) => setSettings({ ...settings, apiEndpoint: e.target.value })}
                    placeholder="http://localhost:8000"
                    className="bg-secondary border-border"
                  />
                  <p className="text-xs text-muted-foreground">
                    The base URL for your FastAPI face recognition backend
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="threshold" className="text-foreground">
                    Recognition Confidence Threshold
                  </Label>
                  <Select
                    value={settings.recognitionThreshold}
                    onValueChange={(value) => setSettings({ ...settings, recognitionThreshold: value })}
                  >
                    <SelectTrigger className="bg-secondary border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      <SelectItem value="0.7">70% (More lenient)</SelectItem>
                      <SelectItem value="0.8">80% (Recommended)</SelectItem>
                      <SelectItem value="0.9">90% (Strict)</SelectItem>
                      <SelectItem value="0.95">95% (Very strict)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Minimum confidence score required for face recognition
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Attendance Rules
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Define working hours and late arrival thresholds
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="workStart" className="text-foreground">
                      Work Start Time
                    </Label>
                    <Input
                      id="workStart"
                      type="time"
                      value={settings.workStartTime}
                      onChange={(e) => setSettings({ ...settings, workStartTime: e.target.value })}
                      className="bg-secondary border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lateThreshold" className="text-foreground">
                      Late Threshold (minutes)
                    </Label>
                    <Input
                      id="lateThreshold"
                      type="number"
                      value={settings.lateThreshold}
                      onChange={(e) => setSettings({ ...settings, lateThreshold: e.target.value })}
                      className="bg-secondary border-border"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Notifications
                </CardTitle>
                <CardDescription className="text-muted-foreground">Configure alert preferences</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-foreground">Enable Notifications</Label>
                    <p className="text-xs text-muted-foreground">Receive alerts for late arrivals and absences</p>
                  </div>
                  <Switch
                    checked={settings.enableNotifications}
                    onCheckedChange={(checked) => setSettings({ ...settings, enableNotifications: checked })}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button onClick={handleSave} className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Save className="h-4 w-4 mr-2" />
                Save Settings
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
