export interface User {
  id: number;
  username: string;
  email: string;
  full_name: string;
  avatar_color: string;
}

export interface Meeting {
  id: number;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  created_by: number;
  username: string;
  full_name: string;
  creator_avatar: string;
  created_at: string;
}

export interface Note {
  id: number;
  meeting_id: number;
  user_id: number;
  content: string;
  username: string;
  full_name: string;
  avatar_color: string;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
