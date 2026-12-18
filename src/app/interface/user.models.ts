export interface User {
    _id: string
    username: string
    email: string
    role: string
    profile_image?: string
}

export interface UserRequest {
    username: string
    email: string
}

export interface LoginRequest {
    email: string
    password: string
}

export interface RegisterRequest {
    username: string
    email: string
    password: string
}

export interface ForgotPasswordRequest {
    email: string
}

export interface ResetPasswordRequest {
    token: string
    password: string
}

export interface ApiEmptyResponse {
    body: null
    message: string;
    success: boolean;
}

export interface TokenResponse {
    token: string
    user: User
}

export interface UserResponse extends User {
    created_at: string
    updated_at: string
}

export interface ApiUserResponse {
    body: UserResponse
    message: string;
    success: boolean;
}

export interface ApiAuthRespose {
    body: TokenResponse
    message: string;
    success: boolean;
}