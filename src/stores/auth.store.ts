import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { User } from 'firebase/auth'
import { authService } from '@/services/auth.service'

const LOCAL_USER_KEY = 'productivity_local_user'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | any | null>(null)
  const loading = ref<boolean>(true)
  const error = ref<string | null>(null)

  const initAuth = () => {
    return new Promise<void>((resolve) => {
      // Check localStorage first
      try {
        const saved = localStorage.getItem(LOCAL_USER_KEY)
        if (saved) {
          user.value = JSON.parse(saved)
        }
      } catch {
        // ignore
      }

      let isResolved = false
      const timeout = setTimeout(() => {
        if (!isResolved) {
          isResolved = true
          loading.value = false
          resolve()
        }
      }, 1200)

      try {
        authService.onAuthStateChanged((currentUser) => {
          if (currentUser) {
            user.value = currentUser
            try {
              localStorage.setItem(LOCAL_USER_KEY, JSON.stringify({
                uid: currentUser.uid,
                email: currentUser.email,
                displayName: currentUser.displayName || 'Пользователь',
                photoURL: currentUser.photoURL,
              }))
            } catch {}
          }
          if (!isResolved) {
            isResolved = true
            clearTimeout(timeout)
            loading.value = false
            resolve()
          }
        })
      } catch (err) {
        if (!isResolved) {
          isResolved = true
          clearTimeout(timeout)
          loading.value = false
          resolve()
        }
      }
    })
  }

  const loginWithEmail = async (email: string, pass: string) => {
    loading.value = true
    error.value = null
    try {
      await authService.loginWithEmail(email, pass)
    } catch (e: any) {
      // If Firebase fails, allow local demo login
      if (email && pass) {
        const demoUser = {
          uid: 'demo_' + email.replace(/[^a-zA-Z0-9]/g, '_'),
          email,
          displayName: email.split('@')[0],
        }
        user.value = demoUser
        localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(demoUser))
        return
      }
      error.value = e.message || 'Ошибка авторизации'
      throw e
    } finally {
      loading.value = false
    }
  }

  const loginAsDemo = () => {
    const demoUser = {
      uid: 'demo_user_1',
      email: 'demo@productivity.hub',
      displayName: 'Демо Пользователь',
    }
    user.value = demoUser
    localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(demoUser))
  }

  const registerWithEmail = async (email: string, pass: string, displayName: string) => {
    loading.value = true
    error.value = null
    try {
      const cred = await authService.registerWithEmail(email, pass)
      await authService.createUserProfile(cred.user, displayName)
    } catch (e: any) {
      // Fallback local registration
      if (email && pass) {
        const demoUser = {
          uid: 'user_' + Date.now(),
          email,
          displayName: displayName || email.split('@')[0],
        }
        user.value = demoUser
        localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(demoUser))
        return
      }
      error.value = e.message || 'Ошибка регистрации'
      throw e
    } finally {
      loading.value = false
    }
  }

  const loginWithGoogle = async () => {
    loading.value = true
    error.value = null
    try {
      await authService.loginWithGoogle()
    } catch (e: any) {
      error.value = e.message || 'Ошибка авторизации через Google'
      throw e
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    loading.value = true
    error.value = null
    try {
      await authService.logout()
    } catch {
      // ignore
    } finally {
      user.value = null
      localStorage.removeItem(LOCAL_USER_KEY)
      loading.value = false
    }
  }

  return {
    user,
    loading,
    error,
    initAuth,
    loginWithEmail,
    loginAsDemo,
    registerWithEmail,
    loginWithGoogle,
    logout,
  }
})
