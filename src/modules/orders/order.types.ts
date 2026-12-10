import {
  Order,
  OrderItem,
  OrderStatus,
  Prisma,
} from "@prisma/client";

export type CreateOrderInput = {
  addressId: string;
  notes?: string;
  couponCode?: string;
};

export type OrderWithItems = Prisma.OrderGetPayload<{
  include: {
    items: true;
    address: true;
    payment: true;
    shipping: true;
  };
}>;

export type OrderResponse = OrderWithItems;

export type OrderListResponse = {
  orders: OrderWithItems[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type OrderItemResponse = OrderItem;

export type OrderStatusType = OrderStatus;

export type OrderRecord = Order;