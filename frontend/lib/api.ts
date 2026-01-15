// API Configuration and Client
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Types
export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  position: string;
  face_images_count: number;
  created_at: string;
}

export interface AttendanceRecord {
  id: string;
  employee_id: string;
  employee_name: string;
  department: string;
  check_in_time: string;
  status: "present" | "late";
  date: string;
  confidence_score: number;
}

export interface AttendanceStats {
  total_employees: number;
  present: number;
  late: number;
  absent: number;
  total_marked: number;
  attendance_rate: number;
}

export interface AttendanceResponse {
  success: boolean;
  message: string;
  employee_id?: string;
  employee_name?: string;
  check_in_time?: string;
  status?: string;
  confidence_score?: number;
}

export interface IdentifyResponse {
  success: boolean;
  message: string;
  employee_id?: string;
  employee_name?: string;
  department?: string;
  position?: string;
  confidence_score?: number;
  already_marked: boolean;
}

// API Client Class
class APIClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
        const errorMessage = typeof error.detail === 'object' 
          ? JSON.stringify(error.detail) 
          : (error.detail || `HTTP ${response.status}`);
        throw new Error(errorMessage);
      }

      return await response.json();
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error);
      throw error;
    }
  }

  // Attendance APIs
  async markAttendance(imageData: string): Promise<AttendanceResponse> {
    return this.request<AttendanceResponse>('/api/attendance/mark', {
      method: 'POST',
      body: JSON.stringify({ image: imageData }),
    });
  }

  async identifyEmployee(imageData: string): Promise<IdentifyResponse> {
    return this.request<IdentifyResponse>('/api/attendance/identify', {
      method: 'POST',
      body: JSON.stringify({ image: imageData }),
    });
  }

  async getTodayAttendance(): Promise<AttendanceRecord[]> {
    return this.request<AttendanceRecord[]>('/api/attendance/today');
  }

  async getAttendanceByDate(date: string): Promise<AttendanceRecord[]> {
    return this.request<AttendanceRecord[]>(`/api/attendance/date/${date}`);
  }

  async getEmployeeAttendance(employeeId: string, limit: number = 30): Promise<AttendanceRecord[]> {
    return this.request<AttendanceRecord[]>(`/api/attendance/employee/${employeeId}?limit=${limit}`);
  }

  async getTodayStats(): Promise<AttendanceStats> {
    return this.request<AttendanceStats>('/api/attendance/stats/today');
  }

  async getDateStats(date: string): Promise<AttendanceStats> {
    return this.request<AttendanceStats>(`/api/attendance/stats/date/${date}`);
  }

  // Employee APIs
  async registerEmployee(data: {
    name: string;
    email: string;
    department: string;
    position: string;
    face_images: string[];
  }): Promise<Employee> {
    return this.request<Employee>('/api/employees/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getAllEmployees(): Promise<Employee[]> {
    return this.request<Employee[]>('/api/employees');
  }

  async getEmployee(employeeId: string): Promise<Employee> {
    return this.request<Employee>(`/api/employees/${employeeId}`);
  }

  async updateEmployee(
    employeeId: string,
    data: Partial<{
      name: string;
      email: string;
      department: string;
      position: string;
    }>
  ): Promise<Employee> {
    return this.request<Employee>(`/api/employees/${employeeId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteEmployee(employeeId: string): Promise<void> {
    return this.request<void>(`/api/employees/${employeeId}`, {
      method: 'DELETE',
    });
  }

  async addFaceImages(employeeId: string, faceImages: string[]): Promise<Employee> {
    return this.request<Employee>(`/api/employees/${employeeId}/add-faces`, {
      method: 'POST',
      body: JSON.stringify({ face_images: faceImages }),
    });
  }

  // Reports APIs
  async getDailyReport(date: string) {
    return this.request(`/api/reports/daily/${date}`);
  }

  async getWeeklyReport(startDate?: string) {
    const query = startDate ? `?start_date=${startDate}` : '';
    return this.request(`/api/reports/weekly${query}`);
  }

  async getMonthlyReport(month?: number, year?: number) {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request(`/api/reports/monthly${query}`);
  }

  async getDepartmentStats(date?: string) {
    const query = date ? `?date=${date}` : '';
    return this.request(`/api/reports/departments${query}`);
  }
}

// Export singleton instance
export const api = new APIClient(API_BASE_URL);
