import { z } from 'zod';

export const AssetSchema = z.object({
  title: z
    .string()
    .min(3, "Asset title must be at least 3 characters.")
    .max(100, "Asset title cannot exceed 100 characters."),
  
  description: z
    .string()
    .max(500, "Description is too long (max 500 characters).")
    .optional()
    .or(z.literal('')),
  
  category: z.enum(
    ['APPS', 'TOOLS', 'BRUSH', 'TEMPLATE', 'ICON', 'ART FOR SELL', 'OTHERS'] as const
  ).default('TOOLS'),

  fileFormat: z.enum(
    ['PSD', 'AI', 'EPS', 'ZIP', 'SVG', 'PNG', 'CLI'] as const
  ).default('ZIP'),

  badge: z.enum(['free', 'paid', 'premium'] as const).default('free'),
  
  price: z.coerce
    .number()
    .min(0, "Price must be greater than or equal to $0."),

  downloadUrl: z.string().optional().default('#'),
  requirements: z.string().optional().default(''),
});

export type AssetFormData = z.infer<typeof AssetSchema>;