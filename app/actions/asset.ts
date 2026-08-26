// app/actions/asset.ts
'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { AssetSchema } from '@/lib/schemas'

export type FormState = {
  errors?: Record<string, string[] | undefined>
  message?: string | null
  success?: boolean
}

export async function createAsset(prevState: FormState | null, formData: FormData): Promise<FormState> {
  // 1. Validate form fields using Zod
  const rawData = {
    title: formData.get('title'),
    description: formData.get('description'),
    category: formData.get('category') || 'TOOLS',
    fileFormat: formData.get('fileFormat') || 'ZIP',
    price: formData.get('price') || 0,
    badge: formData.get('badge') || 'free',
  }

  const validatedFields = AssetSchema.safeParse(rawData)

  // 2. Return validation errors if parse fails
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Validation failed. Please check form inputs.',
      success: false,
    }
  }

  // 3. Save to data layer
  const { title, description, fileFormat, price, badge, category } = validatedFields.data

  try {
    await prisma.digitalAsset.create({
      data: {
        title,
        description: description || null,
        fileFormat,
        price,
        badge,
        categories: [category],
      },
    })
    
    revalidatePath('/')
    revalidatePath('/asset-list')
    return {
      message: 'Asset successfully added to Vault.',
      success: true,
    }
  } catch {
    return {
      message: 'Failed to save asset into the vault database.',
      success: false,
    }
  }
}