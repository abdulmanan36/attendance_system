"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { AttendanceTable } from "@/components/attendance-table"
import { CameraModal } from "@/components/camera-modal"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScanFace, Users, Clock, ShieldCheck, Loader2, CheckCircle, AlertCircle } from "lucide-react"
import { api, type AttendanceRecord, type AttendanceStats, type IdentifyResponse } from "@/lib/api"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useToast } from "@/hooks/use-toast"

export default function AttendancePage() {
  const [cameraOpen, setCameraOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [marking, setMarking] = useState(false)
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [stats, setStats] = useState<AttendanceStats | null>(null)
  
  // Confirmation state
  const [identifiedEmployee, setIdentifiedEmployee] = useState<IdentifyResponse | null>(null)
  const [tempImage, setTempImage] = useState<string | null>(null)
  const [processingConfirm, setProcessingConfirm] = useState(false)
  const { toast } = useToast()

  const fetchData = async () => {
    try {
      setLoading(true)
      const [records, statsData] = await Promise.all([
        api.getTodayAttendance(),
        api.getTodayStats()
      ])
      setAttendanceRecords(records)
      setStats(statsData)
    } catch (error) {
      console.error("Error fetching data:", error)
      toast({
        title: "Error",
        description: "Failed to fetch attendance data. Make sure the backend is running.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAttendanceCapture = async (imageData: string) => {
    try {
      setMarking(true)
      const response = await api.identifyEmployee(imageData)
      
      if (response.success && response.employee_id) {
        // Employee identified
        if (response.already_marked) {
            toast({
                title: "Already Marked",
                description: `Attendance already marked for ${response.employee_name} today.`,
                variant: "destructive"
            })
            setCameraOpen(false)
        } else {
            // Show confirmation
            setTempImage(imageData)
            setIdentifiedEmployee(response)
            setCameraOpen(false)
        }
      } else {
        toast({
          title: "Not Recognized",
          description: response.message || "Could not identify employee. Please try again.",
          variant: "destructive"
        })
      }
    } catch (error: any) {
      console.error("Error identifying:", error)
      toast({
        title: "Error",
        description: "Failed to identify employee",
        variant: "destructive"
      })
    } finally {
      setMarking(false)
    }
  }

  const handleConfirmAttendance = async () => {
    if (!tempImage) return

    try {
      setProcessingConfirm(true)
      const response = await api.markAttendance(tempImage)

      if (response.success) {
        toast({
          title: "Success!",
          description: response.message,
        })
        setIdentifiedEmployee(null)
        setTempImage(null)
        // Refresh data
        await fetchData()
      } else {
        toast({
          title: "Failed",
          description: response.message,
          variant: "destructive"
        })
      }
    } catch (error: any) {
      console.error("Error marking attendance:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to mark attendance",
        variant: "destructive"
      })
    } finally {
      setProcessingConfirm(false)
    }
  }

  const todayDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <ScanFace className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">FaceAttend</h1>
              <p className="text-xs text-muted-foreground">Facial Attendance System</p>
            </div>
          </div>
          <Link href="/admin">
            <Button variant="outline" className="gap-2 bg-transparent">
              <ShieldCheck className="h-4 w-4" />
              Admin Panel
            </Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        {/* Date and Stats */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Clock className="h-4 w-4" />
            <span>{todayDate}</span>
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-6">Today&apos;s Attendance</h2>

          {/* Quick Stats */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-8">
              <Card className="bg-card border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Marked Today</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    <span className="text-3xl font-bold text-foreground">{stats?.total_marked || 0}</span>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Present</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-primary" />
                    <span className="text-3xl font-bold text-foreground">
                      {stats?.present || 0}
                    </span>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Absent</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-destructive" />
                    <span className="text-3xl font-bold text-foreground">
                      {stats?.absent || 0}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Attendance List */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-foreground mb-4">Attendance Records</h3>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <AttendanceTable records={attendanceRecords} />
          )}
        </div>

        {/* Mark Attendance Button */}
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2">
          <Button
            onClick={() => setCameraOpen(true)}
            size="lg"
            disabled={marking}
            className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25 px-8 py-6 text-lg gap-3"
          >
            {marking ? (
              <>
                <Loader2 className="h-6 w-6 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <ScanFace className="h-6 w-6" />
                Mark Attendance
              </>
            )}
          </Button>
        </div>
      </main>

      <CameraModal
        open={cameraOpen}
        onOpenChange={setCameraOpen}
        onCapture={handleAttendanceCapture}
        title="Mark Your Attendance"
        description="Position your face within the circle and click capture"
      />

      {/* Confirmation Dialog */}
      <Dialog open={!!identifiedEmployee} onOpenChange={(open) => !open && setIdentifiedEmployee(null)}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Confirm Identity</DialogTitle>
            <DialogDescription>
              Is this information correct?
            </DialogDescription>
          </DialogHeader>
          
          {identifiedEmployee && (
            <div className="flex flex-col items-center gap-4 py-4">
              <Avatar className="h-24 w-24 border-4 border-primary/20">
                <AvatarFallback className="text-2xl bg-primary/20 text-primary">
                    {(identifiedEmployee.employee_name || "U")
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              
              <div className="text-center space-y-1">
                <h3 className="text-xl font-bold text-foreground">{identifiedEmployee.employee_name}</h3>
                <p className="text-sm text-muted-foreground">{identifiedEmployee.position}</p>
                <div className="flex items-center justify-center gap-2 mt-2">
                    <span className="text-xs bg-secondary px-2 py-1 rounded-full text-foreground/80">
                        {identifiedEmployee.department}
                    </span>
                </div>
              </div>

              {identifiedEmployee.confidence_score && (
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      Match Confidence: {(identifiedEmployee.confidence_score * 100).toFixed(1)}%
                  </div>
              )}
            </div>
          )}

          <DialogFooter className="sm:justify-between gap-2">
            <Button
              variant="outline"
              onClick={() => {
                  setIdentifiedEmployee(null)
                  setTempImage(null)
              }}
              disabled={processingConfirm}
              className="bg-transparent border-border"
            >
              No, It's not me
            </Button>
            <Button
              onClick={handleConfirmAttendance}
              disabled={processingConfirm}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {processingConfirm ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Marking...
                </>
              ) : (
                "Yes, Mark Attendance"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
