import type { ItemType } from "@/lib/types";
import { messages } from "@/lib/i18n";

export const ITEM_TYPE_META: Record<
  ItemType,
  { label: string; icon: string }
> = {
  pet: { label: messages.itemTypes.pet, icon: "pets" },
  key: { label: messages.itemTypes.key, icon: "key" },
  bag: { label: messages.itemTypes.bag, icon: "backpack" },
  wallet: { label: messages.itemTypes.wallet, icon: "wallet" },
  electronics: { label: messages.itemTypes.electronics, icon: "headphones" },
  documents: { label: messages.itemTypes.documents, icon: "folder" },
  bicycle: { label: "Velosiped", icon: "pedal_bike" },
  laptop: { label: "Noutbuk", icon: "laptop" },
  stroller: { label: "Uşaq arabası", icon: "stroller" },
  other: { label: "Digər", icon: "category" },
};
