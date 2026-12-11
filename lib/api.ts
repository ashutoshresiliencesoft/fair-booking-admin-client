
const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export interface Shop {
    _id: string;
    shopCode: string;
    dimensions: {
        length: number;
        width: number;
        unit: string;
    };
    description?: string;
    status: "available" | "reserved";
}

export interface Reservation {
    _id: string;
    shopId: Shop | string;
    customerName: string;
    phone: string;
    email: string;
    status: "pending" | "approved" | "rejected";
}

export interface Admin {
    id: string;
    username: string;
}

export interface ApiResponse<T> {
    success: boolean;
    count?: number;
    data?: T;
    admin?: Admin;
    message?: string;
}

export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
        },
        cache: "no-store",
    });

    const result: ApiResponse<T> = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(result.message || "API request failed");
    }

    return result.data as T;
}

// Use this when you need the complete response,
// such as admin login.
export async function apiRequestRaw<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<ApiResponse<T>> {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
        },
        cache: "no-store",
    });

    const result: ApiResponse<T> = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(result.message || "API request failed");
    }

    return result;
}
