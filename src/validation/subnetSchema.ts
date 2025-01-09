import { z } from 'zod'

const subnetSchema = z.object({
  name: z.string().trim().min(1, { message: 'Le nom est obligatoire.' }),
  size: z.coerce
    .number({ message: 'Entrez un nombre' })
    .int({ message: 'Entrez un nombre entier.' })
    .min(2, { message: 'Au moins 2 hôtes.' })
    .max(2 ** 31, { message: 'Trop d’hôtes.' }),
})

export type Subnet = z.infer<typeof subnetSchema>

export default subnetSchema
