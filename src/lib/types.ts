export type Role = "admin" | "manager" | "sales" | "viewer";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  active: boolean;
  createdAt: string;
}

export interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  vin: string;
  color: string;
  status: "available" | "sold" | "reserved" | "maintenance";
  imageUrl?: string;
  description?: string;
  createdAt: string;
}

export interface Sale {
  id: string;
  carId: string;
  car?: Car;
  buyerName: string;
  buyerPhone: string;
  salePrice: number;
  soldBy: string;
  soldById: string;
  saleDate: string;
  notes?: string;
}

export interface RolePermissions {
  canViewInventory: boolean;
  canEditInventory: boolean;
  canViewSales: boolean;
  canCreateSales: boolean;
  canViewReports: boolean;
  canManageUsers: boolean;
}

export const ROLE_PERMISSIONS: Record<Role, RolePermissions> = {
  admin: {
    canViewInventory: true,
    canEditInventory: true,
    canViewSales: true,
    canCreateSales: true,
    canViewReports: true,
    canManageUsers: true,
  },
  manager: {
    canViewInventory: true,
    canEditInventory: true,
    canViewSales: true,
    canCreateSales: true,
    canViewReports: true,
    canManageUsers: false,
  },
  sales: {
    canViewInventory: true,
    canEditInventory: false,
    canViewSales: true,
    canCreateSales: true,
    canViewReports: true,
    canManageUsers: false,
  },
  viewer: {
    canViewInventory: true,
    canEditInventory: false,
    canViewSales: true,
    canCreateSales: false,
    canViewReports: true,
    canManageUsers: false,
  },
};
