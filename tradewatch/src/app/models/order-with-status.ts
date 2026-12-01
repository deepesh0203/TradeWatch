export interface OrderWithStatus {
  orderId: string;
  instrumentId: string;
  quantity: number;
  targetPrice: number;
  direction: string;
  clientId: string;
  status: string;
}