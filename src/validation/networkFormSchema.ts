import { z } from 'zod'
import ipAddressSchema from './ipAddressSchema'
import subnetSchema from './subnetSchema'
import cidrSchema from './cidrSchema'

const networkFormSchema = z.object({
  address: ipAddressSchema,
  mask: cidrSchema,
  subnets: z
    .array(subnetSchema)
    .min(1, { message: 'Ajoutez au moins un sous-réseau.' })
    .superRefine((subnets, ctx) => {
      const seen = new Map<string, number>()
      subnets.forEach((subnet, index) => {
        const key = subnet.name.trim().toLowerCase()
        if (seen.has(key)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Chaque nom doit être unique',
            path: [index, 'name'],
          })
        }
        seen.set(key, index)
      })
    }),
})

export default networkFormSchema

export type NetworkFormData = z.infer<typeof networkFormSchema>
