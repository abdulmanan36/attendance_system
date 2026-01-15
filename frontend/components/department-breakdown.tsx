"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

interface DepartmentStat {
  department: string
  present: number
  late: number
  absent: number
  total: number
}

interface DepartmentBreakdownProps {
  data: DepartmentStat[]
}

export function DepartmentBreakdown({ data }: DepartmentBreakdownProps) {
  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-foreground">Department Breakdown</CardTitle>
        <CardDescription className="text-muted-foreground">Attendance by department today</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {data.map((dept) => {
          const attendanceRate = Math.round((dept.present / dept.total) * 100)
          return (
            <div key={dept.department} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-foreground font-medium">{dept.department}</span>
                <span className="text-muted-foreground">
                  {dept.present}/{dept.total} ({attendanceRate}%)
                </span>
              </div>
              <Progress value={attendanceRate} className="h-2" />
              <div className="flex gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  Present: {dept.present}
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-chart-4" />
                  Late: {dept.late}
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-destructive" />
                  Absent: {dept.absent}
                </span>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
