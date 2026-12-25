import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

// charge une liste et permet de la recharger
export function useData(url, setError) {
  const [data, setData] = useState([])

  const reload = useCallback(() => {
    if (!url) return setData([])
    api(url).then(setData).catch((e) => setError(e.message))
  }, [url, setError])

  useEffect(() => { reload() }, [reload])

  return [data, reload]
}
