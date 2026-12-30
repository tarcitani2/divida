// Vem antes dos contratos: sem isto, o Zod testa se pode gerar código, e a política de segurança da página acusa.
import { z } from 'zod'

z.config({ jitless: true })
