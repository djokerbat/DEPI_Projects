import { useEffect, useState } from 'react'
import { AuthContext } from '@/context/authContext'
import { RESIDENTIAL_AREAS } from '@/data/mockData'
import {
  cleanupUserBookingsOnDelete,
  CURRENT_USER_KEY,
  syncPatientContactInQueues,
  USERS_STORAGE_KEY,
} from '@/utils/queueStore'

function readStoredJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function readSessionJSON(key, fallback) {
  try {
    const raw = window.sessionStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function getUsers() {
  const existing = readStoredJSON(USERS_STORAGE_KEY, [])
  return Array.isArray(existing) ? existing : []
}

function stripPassword(record) {
  const { password: _password, ...safeUser } = record
  return safeUser
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readSessionJSON(CURRENT_USER_KEY, null))

  useEffect(() => {
    if (user) {
      window.sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
    } else {
      window.sessionStorage.removeItem(CURRENT_USER_KEY)
    }
  }, [user])

  const register = ({
    role,
    name,
    phone,
    area,
    specialty,
    clinicAddress,
    fee,
    workFrom,
    workTo,
    password,
  }) => {
    const cleanPhone = phone.trim()
    const cleanName = name.trim()
    const storedUsers = getUsers()

    if (storedUsers.some((item) => item.phone === cleanPhone)) {
      return { error: 'This phone number is already registered. Please log in instead.' }
    }

    const generatedId = `${role === 'patient' ? 'patient' : 'doc'}-${Date.now()}`
    const formattedDoctorName = cleanName.startsWith('Dr.') ? cleanName : `Dr. ${cleanName}`

    const newRecord =
      role === 'patient'
        ? {
            id: generatedId,
            role: 'patient',
            name: cleanName,
            phone: cleanPhone,
            area: area || RESIDENTIAL_AREAS[0],
            password,
          }
        : {
            id: generatedId,
            role: 'assistant',
            name: formattedDoctorName,
            phone: cleanPhone,
            area: area || RESIDENTIAL_AREAS[0],
            specialty: specialty || 'باطنة',
            clinicAddress: clinicAddress?.trim() || '',
            fee: Number(fee) || 250,
            workFrom: workFrom || '16:00',
            workTo: workTo || '21:00',
            slotDuration: 15,
            onlineBookingEnabled: true,
            doctorId: generatedId,
            doctorName: formattedDoctorName,
            doctorLabel: `${formattedDoctorName} — (${specialty || 'باطنة'})`,
            password,
          }

    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([...storedUsers, newRecord]))
    const safeUser = stripPassword(newRecord)
    setUser(safeUser)
    return { user: safeUser }
  }

  const login = ({ phone, password }) => {
    const cleanPhone = phone.trim()
    const storedUsers = getUsers()
    const matched = storedUsers.find((item) => item.phone === cleanPhone)

    if (!matched) {
      return { error: 'No account found with this phone number. Please create an account first.' }
    }

    if (matched.password !== password) {
      return { error: 'Incorrect password. Please try again.' }
    }

    const safeUser = stripPassword(matched)
    setUser(safeUser)
    return { user: safeUser }
  }

  const updateProfile = (updates) => {
    if (!user) return { error: 'You must be logged in.' }

    const storedUsers = getUsers()
    const existingRecord = storedUsers.find((item) => item.id === user.id)
    if (!existingRecord) return { error: 'User account not found.' }

    const nextPhone = updates.phone ? updates.phone.trim() : existingRecord.phone
    if (
      nextPhone !== existingRecord.phone &&
      storedUsers.some((item) => item.id !== user.id && item.phone === nextPhone)
    ) {
      return { error: 'This phone number is already in use by another account.' }
    }

    const updatedRecord = {
      ...existingRecord,
      ...updates,
      phone: nextPhone,
      name: updates.name ? updates.name.trim() : existingRecord.name,
    }

    if (updatedRecord.role === 'assistant') {
      updatedRecord.doctorName = updatedRecord.name
      updatedRecord.doctorLabel = `${updatedRecord.name} — (${updatedRecord.specialty || 'باطنة'})`
    }

    const updatedUsers = storedUsers.map((item) =>
      item.id === user.id ? updatedRecord : item
    )
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers))

    if (updatedRecord.role === 'patient') {
      syncPatientContactInQueues(existingRecord.phone, updatedRecord.phone, updatedRecord.name)
    }

    const safeUser = stripPassword(updatedRecord)
    setUser(safeUser)
    return { user: safeUser }
  }

  const updateUserArea = (nextArea) => {
    if (!user) return
    updateProfile({ area: nextArea })
  }

  const changePassword = ({ currentPassword, newPassword, confirmNewPassword }) => {
    if (!user) return { error: 'You must be logged in.' }
    if (!currentPassword) return { error: 'Please enter your current password.' }
    if (!newPassword || newPassword.length < 6) {
      return { error: 'New password must be at least 6 characters.' }
    }
    if (newPassword !== confirmNewPassword) {
      return { error: 'New password and confirmation do not match.' }
    }

    const storedUsers = getUsers()
    const existingRecord = storedUsers.find((item) => item.id === user.id)
    if (!existingRecord) return { error: 'User account not found.' }
    if (existingRecord.password !== currentPassword) {
      return { error: 'Current password is incorrect.' }
    }
    if (currentPassword === newPassword) {
      return { error: 'New password must be different from your current password.' }
    }

    const updatedUsers = storedUsers.map((item) =>
      item.id === user.id ? { ...item, password: newPassword } : item
    )
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers))
    return { success: true }
  }

  const findAccountByPhone = (phone) => {
    const cleanPhone = (phone || '').trim()
    const storedUsers = getUsers()
    const matched = storedUsers.find((item) => item.phone === cleanPhone)
    if (!matched) {
      return { error: 'No account found with this phone number.' }
    }
    return { exists: true, name: matched.name }
  }

  const resetPassword = ({ phone, newPassword }) => {
    const cleanPhone = (phone || '').trim()
    if (!newPassword || newPassword.length < 6) {
      return { error: 'New password must be at least 6 characters.' }
    }

    const storedUsers = getUsers()
    const exists = storedUsers.some((item) => item.phone === cleanPhone)
    if (!exists) {
      return { error: 'No account found with this phone number.' }
    }

    const updatedUsers = storedUsers.map((item) =>
      item.phone === cleanPhone ? { ...item, password: newPassword } : item
    )
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers))
    return { success: true }
  }

  const deleteAccount = (password) => {
    if (!user) return { error: 'You must be logged in.' }
    if (!password) return { error: 'Please enter your password to confirm deletion.' }

    const storedUsers = getUsers()
    const existingRecord = storedUsers.find((item) => item.id === user.id)
    if (!existingRecord) return { error: 'User account not found.' }
    if (existingRecord.password !== password) {
      return { error: 'Incorrect password. Account deletion cancelled.' }
    }

    cleanupUserBookingsOnDelete(existingRecord)

    const remainingUsers = storedUsers.filter((item) => item.id !== user.id)
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(remainingUsers))

    window.sessionStorage.removeItem(CURRENT_USER_KEY)
    setUser(null)

    return { success: true }
  }

  const logout = () => {
    window.sessionStorage.removeItem(CURRENT_USER_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        register,
        login,
        updateProfile,
        updateUserArea,
        changePassword,
        findAccountByPhone,
        resetPassword,
        deleteAccount,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
