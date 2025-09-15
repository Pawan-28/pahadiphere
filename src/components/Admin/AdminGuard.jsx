'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminGuard({ children }) {
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('matAdminToken')
    if (!token) {
      router.replace('/')
      return
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      const role = payload.role

      if (role !== 'admin') {
        router.replace('/')
      }
    } catch (err) {
      console.error('Invalid token')
      router.replace('/')
    }
  }, [])

  return <>{children}</>
}
