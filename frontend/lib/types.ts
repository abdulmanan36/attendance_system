export interface Employee {
  id: string
  name: string
  email: string
  department: string
  position: string
  faceImages: string[]
  createdAt: string
}

export interface AttendanceRecord {
  id: string
  employee_id: string
  employee_name: string
  department: string
  check_in_time: string
  status: "present" | "late"
  date: string
}

export interface DailyStats {
  date: string
  present: number
  late: number
  absent: number
  total: number
}
