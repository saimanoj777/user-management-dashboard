import { useState } from 'react'

export const useSortBy = () => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' })

  return [sortConfig, setSortConfig]
}