import { useEffect } from 'react'
import { useNetworkStore, type ConnectionType } from '@/stores/network.store'

export const useNetworkStatus = () => {
  const { setOffline, setLowBandwidth, setConnectionType, lowBandwidthManualOverride } =
    useNetworkStore()

  useEffect(() => {
    const handleOnline = () => {
      setOffline(false)
      console.log('📡 Back online')
    }

    const handleOffline = () => {
      setOffline(true)
      console.log('📴 Went offline')
    }

    const checkConnection = () => {
      const connection = (navigator as any).connection
      if (connection) {
        const effectiveType = connection.effectiveType as ConnectionType
        setConnectionType(effectiveType)

        const isLowBandwidth =
          lowBandwidthManualOverride || effectiveType === '3g' || effectiveType === '2g' || effectiveType === 'slow-2g'
        setLowBandwidth(isLowBandwidth)

        if (isLowBandwidth) {
          console.log(`📊 Low bandwidth detected: ${effectiveType}`)
        }
      }
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    const connection = (navigator as any).connection
    if (connection) {
      connection.addEventListener('change', checkConnection)
    }

    checkConnection()

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      if (connection) {
        connection.removeEventListener('change', checkConnection)
      }
    }
  }, [setOffline, setLowBandwidth, setConnectionType, lowBandwidthManualOverride])
}
