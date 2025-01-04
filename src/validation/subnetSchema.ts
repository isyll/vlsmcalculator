import { z } from 'zod'

const subnetSchema = z.object({
  name: z.string().trim().min(1, { message: "The subnet's name is required." }),
  size: z.coerce
    .number({ message: 'This field must be a number' })
    .int({ message: 'Hosts must be a whole number.' })
    .min(2, { message: 'Subnets must have at least 2 hosts.' })
    .max(2 ** 31, { message: 'Too many hosts.' }),
})

export type Subnet = z.infer<typeof subnetSchema>

export default subnetSchema
