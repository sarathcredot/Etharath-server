
import { UserRole } from "../types/userTypes"
import { KycType, VerifyType } from "../types/userTypes"


type OrderStatusType = {

  PENDING: 'pending';
  IN_PROGRESS: 'in-progress';
  DELIVERED: 'delivered';
  CANCELLED: 'cancelled';
  COMPLETED: 'completed';
}

// type ClaimStatusType = {
//   PENDING: 'pending';
//   APPROVED: 'approved';
//   REJECTED: 'rejected';
//   CANCELLED: 'cancelled';
//   COMPLETED: 'completed';

// }


export enum AgentKnowStatus {

  NEW = "new",
  ASSIGNED = "assigned",
  DROPPED = "dropped",
  DUPDATED = "dupdated"
}


const ROLES: UserRole = {

  ADMIN: "admin",
  VENDER: "vendor",
  RETAILER: "retailer",
  SALES_EXECUTIVE: "sales_executive",
  VENDOR_EMPLOYEE: "vendor_employee"
}

export const USER_ROLES = ROLES


export const KYC_STATUS: KycType = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};


export const VERIFY_STATUS: VerifyType = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};


export const OrderStatus: OrderStatusType = {

  PENDING: "pending",
  IN_PROGRESS: 'in-progress',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',


}


export enum ClaimStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in-progress',
  VERIFIED = 'verified',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}



export enum SubscriptionRelation {

  ADD_STOCK = "add_stock",
  ADD_PRODUCT = "add_product",
  PURCHASE_PRODUCT = "purchase_product",


}


export enum StockStatus {

  AVAILABLE = "Available",
  UNAVAILABLE = "Unavailable"

}


