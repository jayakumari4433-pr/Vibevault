export interface Coupon {
  code: string;
  description: string;
  type: "percent" | "flat";
  value: number; // percent (e.g. 10) or flat rupees (e.g. 50)
  minOrder: number; // minimum subtotal to apply
  active: boolean;
  uses: number;
}
