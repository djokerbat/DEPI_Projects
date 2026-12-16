import { useContext } from 'react'
import { ClinicContext } from '@/context/clinicContext'

export function useClinic() {
  const ctx = useContext(ClinicContext)
  if (!ctx) {
    throw new Error('useClinic must be used within a <ClinicProvider>.')
  }
  return ctx
}
