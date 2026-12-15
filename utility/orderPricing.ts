import type { CartItem } from "@/context/CartContext";

export const SERVICE_FEE_RATE = 0.0075;

export type PricedCartExtra = {
  key: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type PricedCartItem = {
  key: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
  extras: PricedCartExtra[];
};

export type CartPricing =
  | {
      valid: true;
      items: PricedCartItem[];
      subtotal: number;
      serviceFee: number;
      total: number;
    }
  | {
      valid: false;
      error: string;
    };

const parsePrice = (value: string | number): number | null => {
  const normalized =
    typeof value === "number" ? value : Number(value.replace(/[₦,\s]/g, ""));
  return Number.isFinite(normalized) && normalized >= 0 ? normalized : null;
};

export const calculateServiceFee = (subtotal: number): number =>
  Math.round((subtotal * SERVICE_FEE_RATE + Number.EPSILON) * 100) / 100;

export const formatNaira = (amount: number): string =>
  `₦${amount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const calculateCartPricing = (
  cartItems: readonly CartItem[],
): CartPricing => {
  const items: PricedCartItem[] = [];

  for (const [index, item] of cartItems.entries()) {
    const unitPrice = parsePrice(item.price);
    if (unitPrice === null) {
      return {
        valid: false,
        error: `A valid price is unavailable for ${item.name}.`,
      };
    }
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      return {
        valid: false,
        error: `A valid quantity is unavailable for ${item.name}.`,
      };
    }

    const groupedExtras = new Map<string, Omit<PricedCartExtra, "total">>();
    for (const [extraIndex, extra] of item.extras.entries()) {
      const extraPrice = parsePrice(extra.price);
      if (extraPrice === null) {
        return {
          valid: false,
          error: `A valid price is unavailable for an extra on ${item.name}.`,
        };
      }

      const name = extra.name?.trim() || extra.label?.trim() || "Extra";
      const key = `${name}-${extraPrice}`;
      const existing = groupedExtras.get(key);
      groupedExtras.set(key, {
        key: `${item.id}-${index}-extra-${extraIndex}`,
        name,
        quantity: (existing?.quantity ?? 0) + 1,
        unitPrice: extraPrice,
      });
    }

    const extras = [...groupedExtras.values()].map((extra) => ({
      ...extra,
      quantity: extra.quantity * item.quantity,
      total: extra.unitPrice * extra.quantity * item.quantity,
    }));
    const extraUnitTotal = [...groupedExtras.values()].reduce(
      (sum, extra) => sum + extra.unitPrice * extra.quantity,
      0,
    );

    items.push({
      key: `${item.id}-${index}`,
      name: item.name,
      quantity: item.quantity,
      unitPrice,
      total: (unitPrice + extraUnitTotal) * item.quantity,
      extras,
    });
  }

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const serviceFee = calculateServiceFee(subtotal);

  return {
    valid: true,
    items,
    subtotal,
    serviceFee,
    total: subtotal + serviceFee,
  };
};
