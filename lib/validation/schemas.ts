import { z } from "zod/v3";

export const itemTypeValues = [
  "pet",
  "key",
  "bag",
  "wallet",
  "electronics",
  "documents",
  "bicycle", "laptop", "stroller", "other",
] as const;

export const onboardingSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, "Adınızı daxil edin")
    .max(50, "Ad maksimum 50 simvol ola bilər"),
  consented: z.literal(true, {
    errorMap: () => ({
      message: "Davam etmək üçün razılıq qutusunu işarələyin",
    }),
  }),
});

export const profileUpdateSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, "Adınızı daxil edin")
    .max(50, "Ad maksimum 50 simvol ola bilər"),
});

export const phoneRegex = /^\+994\d{9}$/;

export const itemSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Ad daxil edin")
      .max(50, "Ad maksimum 50 simvol ola bilər"),
    type: z.enum(itemTypeValues, {
      errorMap: () => ({ message: "Əşya növünü seçin" }),
    }),
    note: z
      .string()
      .trim()
      .max(200, "Qeyd maksimum 200 simvol ola bilər")
      .optional()
      .nullable(),
    phone: z
      .string()
      .trim()
      .optional()
      .nullable(),
    showCall: z.boolean().default(false),
    showWhatsapp: z.boolean().default(false),
    breed: z
      .string()
      .trim()
      .max(40, "Cins maksimum 40 simvol ola bilər")
      .optional()
      .nullable(),
    color: z
      .string()
      .trim()
      .max(40, "Rəng maksimum 40 simvol ola bilər")
      .optional()
      .nullable(),
    ageText: z
      .string()
      .trim()
      .max(20, "Yaş maksimum 20 simvol ola bilər")
      .optional()
      .nullable(),
    temperament: z
      .string()
      .trim()
      .max(200, "Xarakter qeydi maksimum 200 simvol ola bilər")
      .optional()
      .nullable(),
  })
  .superRefine((data, ctx) => {
    const cleanPhone = data.phone ? data.phone.replace(/\s+/g, "") : "";
    if ((data.showCall || data.showWhatsapp) && !cleanPhone) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["phone"],
        message: "Nömrəni +994XXXXXXXXX formatında yazın",
      });
      return;
    }
    if (cleanPhone && !phoneRegex.test(cleanPhone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["phone"],
        message: "Nömrəni +994XXXXXXXXX formatında yazın",
      });
    }
  });

export const lostModeSchema = z
  .object({
    isLost: z.boolean(),
    lostDate: z.string().optional().nullable(),
    lostMessage: z
      .string()
      .trim()
      .max(300, "Xüsusi mesaj maksimum 300 simvol ola bilər")
      .optional()
      .nullable(),
    rewardNote: z
      .string()
      .trim()
      .max(100, "Mükafat qeydi maksimum 100 simvol ola bilər")
      .optional()
      .nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.isLost) {
      if (!data.lostDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["lostDate"],
          message: "İtirildiyi tarixi seçin",
        });
        return;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(data.lostDate) || Number.isNaN(Date.parse(data.lostDate)) || new Date(data.lostDate).toISOString().slice(0, 10) !== data.lostDate) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["lostDate"], message: "Düzgün tarix seçin" });
        return;
      }
      const todayStr = new Date().toISOString().slice(0, 10);
      if (data.lostDate > todayStr) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["lostDate"],
          message: "Tarix gələcəkdə ola bilməz",
        });
      }
    }
  });

export const startConversationSchema = z.object({
  code: z.string().min(10),
  finderName: z
    .string()
    .trim()
    .max(50, "Ad maksimum 50 simvol ola bilər")
    .optional()
    .nullable(),
  body: z
    .string()
    .trim()
    .min(1, "Mesaj yazın")
    .max(500, "Mesaj maksimum 500 simvol ola bilər"),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  website: z.string().max(0).optional(), // honeypot
});

export const sendMessageSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Mesaj yazın")
    .max(500, "Mesaj maksimum 500 simvol ola bilər"),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
});
