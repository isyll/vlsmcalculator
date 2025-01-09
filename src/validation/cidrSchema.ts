import { z } from 'zod'

const msg = 'Préfixe invalide, entre /0 et /32'

const cidrSchema = z.coerce
  .number({ message: msg })
  .int(msg)
  .min(0, msg)
  .max(32, msg)

export default cidrSchema
