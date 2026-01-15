import type { AttendanceRecord, Employee, DailyStats } from "./types"

export const mockEmployees: Employee[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    email: "sarah.johnson@company.com",
    department: "Engineering",
    position: "Senior Developer",
    avatar: "/professional-woman-diverse.png",
    faceImages: ["img1", "img2", "img3", "img4", "img5"],
    createdAt: "2024-01-15",
  },
  {
    id: "2",
    name: "Michael Chen",
    email: "michael.chen@company.com",
    department: "Design",
    position: "UI/UX Designer",
    avatar: "/professional-asian-man.png",
    faceImages: ["img1", "img2", "img3", "img4", "img5", "img6"],
    createdAt: "2024-02-20",
  },
  {
    id: "3",
    name: "Emily Davis",
    email: "emily.davis@company.com",
    department: "Marketing",
    position: "Marketing Manager",
    avatar: "/professional-blonde-woman.png",
    faceImages: ["img1", "img2", "img3"],
    createdAt: "2024-03-10",
  },
  {
    id: "4",
    name: "James Wilson",
    email: "james.wilson@company.com",
    department: "Engineering",
    position: "Backend Developer",
    avatar: "/professional-man-beard.png",
    faceImages: [],
    createdAt: "2024-01-25",
  },
  {
    id: "5",
    name: "Lisa Anderson",
    email: "lisa.anderson@company.com",
    department: "HR",
    position: "HR Specialist",
    avatar: "/professional-woman-glasses.png",
    faceImages: ["img1", "img2", "img3", "img4", "img5", "img6"],
    createdAt: "2024-04-05",
  },
]

export const mockAttendanceRecords: AttendanceRecord[] = [
  {
    id: "1",
    employeeId: "1",
    employeeName: "Sarah Johnson",
    employeeAvatar: "/professional-woman-diverse.png",
    department: "Engineering",
    checkInTime: "08:45 AM",
    status: "present",
    date: new Date().toISOString().split("T")[0],
  },
  {
    id: "2",
    employeeId: "2",
    employeeName: "Michael Chen",
    employeeAvatar: "/professional-asian-man.png",
    department: "Design",
    checkInTime: "09:15 AM",
    status: "late",
    date: new Date().toISOString().split("T")[0],
  },
  {
    id: "3",
    employeeId: "3",
    employeeName: "Emily Davis",
    employeeAvatar: "/professional-blonde-woman.png",
    department: "Marketing",
    checkInTime: "08:30 AM",
    status: "present",
    date: new Date().toISOString().split("T")[0],
  },
  {
    id: "4",
    employeeId: "5",
    employeeName: "Lisa Anderson",
    employeeAvatar: "/professional-woman-glasses.png",
    department: "HR",
    checkInTime: "08:55 AM",
    status: "present",
    date: new Date().toISOString().split("T")[0],
  },
]

export const mockDailyStats: DailyStats[] = [
  { date: "Mon", present: 42, late: 5, absent: 3, total: 50 },
  { date: "Tue", present: 45, late: 3, absent: 2, total: 50 },
  { date: "Wed", present: 40, late: 6, absent: 4, total: 50 },
  { date: "Thu", present: 44, late: 4, absent: 2, total: 50 },
  { date: "Fri", present: 38, late: 7, absent: 5, total: 50 },
  { date: "Sat", present: 15, late: 2, absent: 33, total: 50 },
  { date: "Sun", present: 10, late: 1, absent: 39, total: 50 },
]

export const weeklyStats = {
  totalEmployees: 50,
  presentToday: 38,
  lateToday: 8,
  absentToday: 4,
  avgCheckInTime: "08:52",
  attendanceRate: 92,
}

export const monthlyStats = [
  { month: "Jan", present: 920, late: 45, absent: 35 },
  { month: "Feb", present: 880, late: 50, absent: 70 },
  { month: "Mar", present: 950, late: 30, absent: 20 },
  { month: "Apr", present: 900, late: 55, absent: 45 },
  { month: "May", present: 940, late: 35, absent: 25 },
  { month: "Jun", present: 910, late: 48, absent: 42 },
]

export const departmentStats = [
  { department: "Engineering", present: 85, late: 10, absent: 5, total: 100 },
  { department: "Design", present: 42, late: 5, absent: 3, total: 50 },
  { department: "Marketing", present: 28, late: 4, absent: 3, total: 35 },
  { department: "HR", present: 18, late: 2, absent: 0, total: 20 },
  { department: "Sales", present: 38, late: 6, absent: 6, total: 50 },
]

export const recentActivity = [
  { id: 1, employee: "Sarah Johnson", action: "Checked in", time: "08:45 AM", status: "on-time" },
  { id: 2, employee: "Michael Chen", action: "Checked in", time: "09:15 AM", status: "late" },
  { id: 3, employee: "Emily Davis", action: "Checked out", time: "05:30 PM", status: "on-time" },
  { id: 4, employee: "James Wilson", action: "Checked in", time: "09:30 AM", status: "late" },
  { id: 5, employee: "Lisa Anderson", action: "Checked in", time: "08:55 AM", status: "on-time" },
]
