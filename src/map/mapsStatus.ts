import { createContext, useContext } from 'react'

export type MapsStatus = 'no-key' | 'loading' | 'ready' | 'error'

export const MapsStatusContext = createContext<MapsStatus>('no-key')

export function useMapsStatus(): MapsStatus {
  return useContext(MapsStatusContext)
}
