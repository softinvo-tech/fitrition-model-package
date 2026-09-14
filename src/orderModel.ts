import mongoose, { Model, Schema, Types } from "mongoose";

export const ORDER_STATUSES = [
  "confirmed",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type PaymentMethod = "cod" | "online";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface IOrderItem {
  productId: Types.ObjectId;
  name: string;
  sku: string;
  image?: string;
  unit: string;
  quantity: number;
  price: number;
  originalPrice: number;
  lineTotal: number;
}

export interface IOrderStatusHistory {
  status: OrderStatus;
  at: Date;
  changedBy: Types.ObjectId;
  note?: string;
}

export interface IOrder {
  orderNumber: string;
  userId: Types.ObjectId;
  items: IOrderItem[];
  address: Types.ObjectId;
  subtotal: number;
  savings: number;
  deliveryFee: number;
  total: number;
  currency: "INR";
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  status: OrderStatus;
  statusHistory: IOrderStatusHistory[];
  customerNote?: string;
  cancelledAt?: Date;
  deliveredAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    sku: { type: String, required: true },
    image: { type: String },
    unit: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const statusHistorySchema = new Schema<IOrderStatusHistory>(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    at: { type: Date, required: true, default: Date.now },
    changedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    note: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: { type: [orderItemSchema], required: true },
    address: { type: Schema.Types.ObjectId, ref: "Address", required: true },
    subtotal: { type: Number, required: true, min: 0 },
    savings: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ["INR"], default: "INR", immutable: true },
    paymentMethod: { type: String, enum: ["cod", "online"], required: true },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    paymentReference: { type: String, trim: true },
    status: { type: String, enum: ORDER_STATUSES, default: "confirmed", index: true },
    statusHistory: { type: [statusHistorySchema], default: [] },
    customerNote: { type: String, trim: true, maxlength: 500 },
    cancelledAt: { type: Date },
    deliveredAt: { type: Date },
  },
  { timestamps: true, optimisticConcurrency: true }
);

orderSchema.index({ userId: 1, createdAt: -1 });

export const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>("Order", orderSchema);
