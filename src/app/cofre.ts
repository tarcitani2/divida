import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { safeStorage } from 'electron'

/** Lembra a senha da turma neste PC, cifrada pelo Windows para este usuário. */
export function cofreDaTurma(dados: string) {
  const arquivo = join(dados, 'turma.senha')
  return {
    le() {
      if (!existsSync(arquivo) || !safeStorage.isEncryptionAvailable()) return null
      try {
        return safeStorage.decryptString(readFileSync(arquivo))
      } catch {
        return null // outro usuário ou outro PC: pede de novo
      }
    },
    guarda(senha: string) {
      if (safeStorage.isEncryptionAvailable()) writeFileSync(arquivo, safeStorage.encryptString(senha))
    },
  }
}
