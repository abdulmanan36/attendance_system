"use client"

import { useState, Suspense, useEffect } from "react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { AttendanceChart } from "@/components/attendance-chart"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Download, FileSpreadsheet, Calendar } from "lucide-react"

export default function ReportsPage() {
  const [selectedMonth, setSelectedMonth] = useState("january")
  
  // State for real data
  const [dailyStats, setDailyStats] = useState<any>(null)
  const [weeklyStats, setWeeklyStats] = useState<any>(null)
  const [monthlyStats, setMonthlyStats] = useState<any>(null)
  const [todayRecords, setTodayRecords] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true)
        const dateStr = new Date().toISOString().split('T')[0]
        
        // Fetch specific API endpoints from api.ts
        const api = (await import("@/lib/api")).api
        
        const [daily, weekly, monthly, today] = await Promise.all([
          api.getDailyReport(dateStr),
          api.getWeeklyReport(),
          api.getMonthlyReport(),
          api.getAttendanceByDate(dateStr)
        ])

        setDailyStats(daily)
        setWeeklyStats(weekly)
        setMonthlyStats(monthly)
        setTodayRecords(today)
      } catch (error) {
        console.error("Failed to fetch reports:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchReports()
  }, [])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "present":
        return <Badge className="bg-primary/20 text-primary border-primary/30">Present</Badge>
      case "late":
        return <Badge className="bg-chart-4/20 text-chart-4 border-chart-4/30">Late</Badge>
      default:
        return null
    }
  }

  if (loading) {
    return <div className="p-8 text-center">Loading reports...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={null}>
        <AdminSidebar />
      </Suspense>
      <main className="pl-64">
        <div className="p-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Attendance Reports</h1>
              <p className="text-muted-foreground">Generate and view detailed attendance reports</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="border-border bg-transparent">
                <Calendar className="h-4 w-4 mr-2" />
                Custom Range
              </Button>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>

          <Tabs defaultValue="daily" className="space-y-6">
            <TabsList className="bg-card border border-border">
              <TabsTrigger
                value="daily"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                Daily
              </TabsTrigger>
              <TabsTrigger
                value="weekly"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                Weekly
              </TabsTrigger>
              <TabsTrigger
                value="monthly"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                Monthly
              </TabsTrigger>
            </TabsList>

            <TabsContent value="daily" className="space-y-6">
              <div className="grid gap-4 md:grid-cols-4">
                <Card className="bg-card border-border">
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground">Total Present</p>
                    <p className="text-2xl font-bold text-primary">{dailyStats?.present || 0}</p>
                  </CardContent>
                </Card>
                <Card className="bg-card border-border">
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground">Total Late</p>
                    <p className="text-2xl font-bold text-chart-4">{dailyStats?.late || 0}</p>
                  </CardContent>
                </Card>
                <Card className="bg-card border-border">
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground">Total Absent</p>
                    <p className="text-2xl font-bold text-destructive">{dailyStats?.absent || 0}</p>
                  </CardContent>
                </Card>
                <Card className="bg-card border-border">
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground">Attendance Rate</p>
                    <p className="text-2xl font-bold text-chart-2">
                        {dailyStats?.total > 0 
                            ? Math.round(((dailyStats.present + dailyStats.late) / dailyStats.total) * 100) 
                            : 0}%
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-foreground">Today&apos;s Detailed Report</CardTitle>
                  <CardDescription className="text-muted-foreground">
                    {new Date().toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border hover:bg-transparent">
                        <TableHead className="text-muted-foreground">Employee</TableHead>
                        <TableHead className="text-muted-foreground">Department</TableHead>
                        <TableHead className="text-muted-foreground">Check In</TableHead>
                        <TableHead className="text-muted-foreground">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                        {todayRecords.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center text-muted-foreground">No records found for today.</TableCell>
                            </TableRow>
                        ) : (
                          todayRecords.map((record) => (
                            <TableRow key={record.id} className="border-border hover:bg-secondary/50">
                              <TableCell className="font-medium text-foreground">{record.employee_name}</TableCell>
                              <TableCell className="text-muted-foreground">{record.department}</TableCell>
                              <TableCell className="text-foreground">
                                {new Date(record.check_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </TableCell>
                              <TableCell>{getStatusBadge(record.status)}</TableCell>
                            </TableRow>
                          ))
                        )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="weekly" className="space-y-6">
              {weeklyStats && (
                  <>
                  <AttendanceChart
                    data={weeklyStats.daily_stats}
                    xKey="date"
                    title="Weekly Attendance Overview"
                    description={`Week of ${weeklyStats.start_date}`}
                  />

                  <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div>
                        <CardTitle className="text-foreground">Weekly Summary</CardTitle>
                        <CardDescription className="text-muted-foreground">
                          Aggregated attendance data for the week
                        </CardDescription>
                      </div>
                      <Button variant="outline" size="sm" className="border-border bg-transparent">
                        <FileSpreadsheet className="h-4 w-4 mr-2" />
                        Export CSV
                      </Button>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow className="border-border hover:bg-transparent">
                            <TableHead className="text-muted-foreground">Day</TableHead>
                            <TableHead className="text-muted-foreground">Present</TableHead>
                            <TableHead className="text-muted-foreground">Late</TableHead>
                            <TableHead className="text-muted-foreground">Absent</TableHead>
                            <TableHead className="text-muted-foreground">Rate</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {weeklyStats.daily_stats.map((day: any) => (
                            <TableRow key={day.date} className="border-border hover:bg-secondary/50">
                              <TableCell className="font-medium text-foreground">{day.date}</TableCell>
                              <TableCell className="text-primary">{day.present}</TableCell>
                              <TableCell className="text-chart-4">{day.late}</TableCell>
                              <TableCell className="text-destructive">{day.absent}</TableCell>
                              <TableCell className="text-foreground">
                                {day.total > 0 ? Math.round((day.present / day.total) * 100) : 0}%
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                  </>
              )}
            </TabsContent>

            <TabsContent value="monthly" className="space-y-6">
              <div className="flex items-center gap-4 mb-4">
                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                  <SelectTrigger className="w-48 bg-card border-border">
                    <SelectValue placeholder="Select month" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    <SelectItem value="january">January 2025</SelectItem>
                    <SelectItem value="february">February 2025</SelectItem>
                    {/* Add more months as needed */}
                  </SelectContent>
                </Select>
              </div>

              {monthlyStats && (
                  <>
                  <AttendanceChart
                    data={monthlyStats.daily_stats}
                    xKey="date" // The API returns daily_stats for the month with 'date' field
                    title="Monthly Attendance Trend"
                    description={`Month: ${monthlyStats.month}`}
                  />

                  <Card className="bg-card border-border">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div>
                        <CardTitle className="text-foreground">Monthly Summary</CardTitle>
                        <CardDescription className="text-muted-foreground">
                          Month-by-month attendance breakdown
                        </CardDescription>
                      </div>
                      <Button variant="outline" size="sm" className="border-border bg-transparent">
                        <FileSpreadsheet className="h-4 w-4 mr-2" />
                        Export CSV
                      </Button>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow className="border-border hover:bg-transparent">
                            <TableHead className="text-muted-foreground">Date</TableHead>
                            <TableHead className="text-muted-foreground">Present</TableHead>
                            <TableHead className="text-muted-foreground">Late</TableHead>
                            <TableHead className="text-muted-foreground">Absent</TableHead>
                            <TableHead className="text-muted-foreground">Rate</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {monthlyStats.daily_stats.map((day: any) => (
                              <TableRow key={day.date} className="border-border hover:bg-secondary/50">
                                <TableCell className="font-medium text-foreground">{day.date}</TableCell>
                                <TableCell className="text-primary">{day.present}</TableCell>
                                <TableCell className="text-chart-4">{day.late}</TableCell>
                                <TableCell className="text-destructive">{day.absent}</TableCell>
                                <TableCell className="text-foreground">
                                  {day.total > 0 ? Math.round((day.present / day.total) * 100) : 0}%
                                </TableCell>
                              </TableRow>
                            ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                  </>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
