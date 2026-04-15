import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

const AuthContext = createContext(null)

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [token, setToken] = useState(localStorage.getItem('token'))
    const [loading, setLoading] = useState(true)

    // Configure axios defaults
    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
            // Fetch user data if token exists
            fetchUserData()
        } else {
            setLoading(false)
        }
    }, [token])

    const fetchUserData = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/auth/me`)
            setUser(response.data)
        } catch (error) {
            console.error('Failed to fetch user data:', error)
            logout()
        } finally {
            setLoading(false)
        }
    }

    const login = async (email, password) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/auth/login`, {
                email,
                password,
            })

            const { token: newToken, user: userData } = response.data

            // Save token to localStorage
            localStorage.setItem('token', newToken)
            setToken(newToken)
            setUser(userData)

            // Set axios default header
            axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`

            toast.success(`Bienvenue ${userData.name} !`)
            return { success: true }
        } catch (error) {
            const message = error.response?.data?.message || 'Erreur de connexion'
            toast.error(message)
            return { success: false, error: message }
        }
    }

    const register = async (payloadOrName, maybeEmail, maybePassword) => {
        try {
            // Support both legacy signature (name, email, password)
            // and new signature register(formDataObject)
            const payload =
                typeof payloadOrName === 'object' && payloadOrName !== null
                    ? payloadOrName
                    : {
                        name: payloadOrName,
                        email: maybeEmail,
                        password: maybePassword,
                    }

            const response = await axios.post(`${API_BASE_URL}/auth/register`, payload)

            const { token: newToken, user: userData } = response.data

            // Save token to localStorage
            localStorage.setItem('token', newToken)
            setToken(newToken)
            setUser(userData)

            // Set axios default header
            axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`

            toast.success(`Compte créé avec succès ! Bienvenue ${userData.name} !`)
            return { success: true }
        } catch (error) {
            const message = error.response?.data?.message || 'Erreur lors de l\'inscription'
            toast.error(message)
            return { success: false, error: message }
        }
    }

    const logout = () => {
        localStorage.removeItem('token')
        setToken(null)
        setUser(null)
        delete axios.defaults.headers.common['Authorization']
        toast.success('Déconnexion réussie')
    }

    const value = {
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!token && !!user,
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
