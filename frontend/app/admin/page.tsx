"use client"

import { Suspense, useEffect, useState } from "react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { StatsCards } from "@/components/stats-cards"
import { AttendanceChart } from "@/components/attendance-chart"
import { DepartmentBreakdown } from "@/components/department-breakdown"
import { RecentActivity } from "@/components/recent-activity"
import { api, type AttendanceStats, type AttendanceRecord } from "@/lib/api"
import { Loader2 } from "lucide-react"

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<AttendanceStats | null>(null)
  const [chartData, setChartData] = useState<any[]>([])
  const [departmentData, setDepartmentData] = useState<any[]>([])
  const [activities, setActivities] = useState<any[]>([])

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        
        // Fetch all required data in parallel
        const [todayStats, weeklyReport, deptStats, todayAttendance] = await Promise.all([
          api.getTodayStats(),
          api.getWeeklyReport(), // You might need to adjust this based on your API
          api.getDepartmentStats(),
          api.getTodayAttendance()
        ])

        setStats(todayStats)
        
        // Process chart data if API returns it, otherwise use empty array
        setChartData(Array.isArray(weeklyReport) ? weeklyReport : [])
        
        // Process department data
        setDepartmentData(Array.isArray(deptStats) ? deptStats : [])
        
        // Process recent activity from today's attendance
        const recent = todayAttendance.slice(0, 5).map(record => ({
          user: {
            name: record.employee_name,
            avatar: record.employee_avatar
          },
          action: `marked attendance as ${record.status}`,
          time: record.check_in_time,
          type: "attendance"
        }))
        setActivities(recent)

      } catch (error) {
        console.error("Failed to fetch dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={<div className="w-64" />}>
        <AdminSidebar />
      </Suspense>
      <main className="pl-64">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground">Overview of attendance metrics and activity</p>
          </div>

          <StatsCards
            totalEmployees={stats?.total_employees || 0}
            presentToday={stats?.present || 0}
            lateToday={stats?.late || 0}
            absentToday={stats?.absent || 0}
            attendanceRate={stats?.attendance_rate || 0}
          />

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <AttendanceChart
              data={chartData}
              xKey="date"
              title="Weekly Attendance"
              description="Attendance breakdown for this week"
            />
            <DepartmentBreakdown data={departmentData} />
          </div>

          <div className="mt-6">
            <RecentActivity activities={activities} />
          </div>
        </div>
      </main>
    </div>
  )
}
