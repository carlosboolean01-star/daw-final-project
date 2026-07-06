export interface User {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'USER';
  provider: 'LOCAL' | 'GOOGLE' | 'GITHUB';
  providerId: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Todo {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
  user?: User;
}

export interface AuthResponse {
  message: string;
  user: User;
  accessToken: string;
}

export interface ApiError {
  message: string;
  errors?: Array<{
    type: string;
    msg: string;
    path: string;
    location: string;
  }>;
}
