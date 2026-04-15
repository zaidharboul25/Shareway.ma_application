import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { io } from 'socket.io-client'
import { MessageCircle, Search, Send } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { fetchConversations, fetchHistory } from '../../api/chatApi'
import { getImageUrl } from '../../utils/imageHelper'

// Par défaut, on se connecte sur le même host que le front (ngrok / localhost)
// On peut surcharger avec VITE_SOCKET_URL si besoin.
// Évite de dépendre du proxy Vite WS (source de ECONNABORTED bruité en dev).
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

function formatTime(dateString) {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

function ChatView({ chatTarget }) {
    const { user } = useAuth()
    const [socket, setSocket] = useState(null)
    const [socketConnected, setSocketConnected] = useState(false)
    const [conversations, setConversations] = useState([])
    const [activeUserId, setActiveUserId] = useState(null)
    const [messages, setMessages] = useState([])
    const [newMessage, setNewMessage] = useState('')
    const [search, setSearch] = useState('')
    const [loadingConversations, setLoadingConversations] = useState(false)
    const [loadingMessages, setLoadingMessages] = useState(false)
    const messagesEndRef = useRef(null)

    // ===== REF pour activeUserId (pour l'utiliser dans le handler socket sans dépendance) =====
    const activeUserIdRef = useRef(activeUserId)
    useEffect(() => {
        activeUserIdRef.current = activeUserId
    }, [activeUserId])

    // ===== REF pour chatTarget (pour éviter la race condition) =====
    const chatTargetRef = useRef(chatTarget)
    useEffect(() => {
        chatTargetRef.current = chatTarget
    }, [chatTarget])

    // ===== 1. Connexion Socket.IO — UNE SEULE FOIS basée sur [user] =====
    useEffect(() => {
        if (!user) return

        console.log('🔌 Initialisation Socket.IO...')

        const s = io(SOCKET_URL || undefined, {
            withCredentials: true,
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: 10,
            reconnectionDelay: 1000,
        })

        s.on('connect', () => {
            console.log('✅ Socket connecté:', s.id)
            setSocketConnected(true)
            s.emit('join_room', user.id)
        })

        s.on('disconnect', () => {
            console.log('❌ Socket déconnecté')
            setSocketConnected(false)
        })

        s.on('connect_error', (error) => {
            console.error('❌ Erreur de connexion Socket:', error.message)
            setSocketConnected(false)
        })

        // Réception de message — utilise la REF pas le state
        s.on('receive_message', (message) => {
            console.log('📨 Message reçu:', message)

            const otherId =
                message.sender === user.id || message.sender?._id === user.id
                    ? message.receiver
                    : message.sender

            // Si on est sur cette conversation, ajouter le message en temps réel
            const currentActiveId = activeUserIdRef.current
            if (currentActiveId && otherId?.toString() === currentActiveId.toString()) {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: message.id || message._id || `recv-${Date.now()}`,
                        text: message.text,
                        fromMe: message.sender === user.id || message.sender?._id === user.id,
                        sender: message.sender,
                        receiver: message.receiver,
                        createdAt: message.createdAt,
                    },
                ])
            }

            // Mettre à jour l'aperçu de la conversation
            setConversations((prev) => {
                const updated = [...prev]
                const index = updated.findIndex(
                    (c) => c.user.id?.toString() === otherId?.toString()
                )
                if (index !== -1) {
                    const conv = { ...updated[index] }
                    conv.lastMessage = {
                        text: message.text,
                        createdAt: message.createdAt,
                    }
                    if (
                        (message.receiver === user.id || message.receiver?._id === user.id) &&
                        otherId?.toString() !== currentActiveId?.toString()
                    ) {
                        conv.unreadCount = (conv.unreadCount || 0) + 1
                    }
                    updated.splice(index, 1)
                    updated.unshift(conv)
                    return updated
                }

                // Nouvelle conversation
                return [
                    {
                        user: {
                            id: otherId,
                            name: message.senderName || 'Utilisateur',
                            avatar: null,
                        },
                        lastMessage: {
                            text: message.text,
                            createdAt: message.createdAt,
                        },
                        unreadCount:
                            message.receiver === user.id || message.receiver?._id === user.id
                                ? 1
                                : 0,
                    },
                    ...updated,
                ]
            })
        })

        setSocket(s)

        return () => {
            console.log('🔌 Déconnexion Socket.IO...')
            s.disconnect()
        }
    }, [user]) // ← UNIQUEMENT [user], plus de activeUserId

    // ===== 2. Charger les conversations — une seule fois au montage =====
    useEffect(() => {
        if (!user) return
        let isMounted = true

        const loadConversations = async () => {
            try {
                setLoadingConversations(true)
                const data = await fetchConversations()
                if (!isMounted) return
                setConversations(data || [])

                // Auto-sélection SEULEMENT si pas de chatTarget en attente
                const target = chatTargetRef.current
                if (data && data.length > 0 && !target?.userId) {
                    setActiveUserId(data[0].user.id)
                }
            } catch (error) {
                console.error('Erreur chargement conversations:', error)
            } finally {
                if (isMounted) setLoadingConversations(false)
            }
        }

        loadConversations()

        return () => {
            isMounted = false
        }
    }, [user])

    // ===== 3. Gérer chatTarget — ouverture dirigée =====
    useEffect(() => {
        if (!chatTarget || !chatTarget.userId) return

        const targetId = chatTarget.userId?.toString()

        console.log('🎯 ChatTarget reçu, ouverture conversation avec:', targetId)

        // Immédiatement sélectionner cette conversation
        setActiveUserId(targetId)

        if (chatTarget.initialMessage) {
            setNewMessage(chatTarget.initialMessage)
        }

        // Puis rafraîchir la liste des conversations en arrière-plan
        const refreshConversations = async () => {
            try {
                const data = await fetchConversations()
                setConversations(data || [])
            } catch (error) {
                console.error('Erreur rafraîchissement conversations:', error)
            }
        }

        refreshConversations()
    }, [chatTarget])

    // ===== 4. Charger l'historique quand activeUserId change =====
    useEffect(() => {
        if (!user || !activeUserId) return
        let isMounted = true

        const loadHistory = async () => {
            try {
                setLoadingMessages(true)
                const data = await fetchHistory(activeUserId)
                if (!isMounted) return
                setMessages(
                    (data || []).map((m) => ({
                        id: m.id || m._id,
                        text: m.text,
                        fromMe: m.sender === user.id || m.sender?._id === user.id,
                        sender: m.sender,
                        receiver: m.receiver,
                        createdAt: m.createdAt,
                    }))
                )
            } catch (error) {
                console.error('Erreur chargement historique:', error)
                setMessages([])
            } finally {
                if (isMounted) setLoadingMessages(false)
            }
        }

        loadHistory()

        return () => {
            isMounted = false
        }
    }, [user, activeUserId])

    // Scroll vers le bas quand les messages changent
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
        }
    }, [messages])

    // ===== Calculs dérivés =====
    const activeConversation = useMemo(
        () => conversations.find((c) => c.user.id?.toString() === activeUserId?.toString()),
        [conversations, activeUserId]
    )

    const filteredConversations = useMemo(() => {
        if (!search.trim()) return conversations
        const lower = search.toLowerCase()
        return conversations.filter((c) => c.user.name?.toLowerCase().includes(lower))
    }, [conversations, search])

    // ===== canSendMessage — on peut envoyer même sans activeConversation (si activeUserId + socket) =====
    const canSendMessage = !!activeUserId && socketConnected

    // ===== GESTION DE L'ENVOI (LOGIQUE STRICTE) =====
    const handleSendMessage = (e) => {
        e.preventDefault()

        if (!newMessage.trim()) {
            console.warn('⚠️ Message vide, envoi annulé')
            return
        }

        if (!user || !activeUserId) {
            console.warn('⚠️ Utilisateur ou destinataire manquant')
            return
        }

        if (!socket || !socketConnected) {
            console.error('❌ Socket non connecté')
            alert('Connexion perdue. Tentative de reconnexion...')
            return
        }

        const messageText = newMessage.trim()
        const now = new Date().toISOString()

        // Optimistic UI: Ajouter immédiatement le message à la liste
        const optimisticMessage = {
            id: `tmp-${Date.now()}`,
            text: messageText,
            fromMe: true,
            sender: user.id,
            receiver: activeUserId,
            createdAt: now,
        }

        console.log('📤 Envoi message:', optimisticMessage)

        setMessages((prev) => [...prev, optimisticMessage])

        // Émettre via Socket.IO
        socket.emit('send_message', {
            senderId: user.id,
            receiverId: activeUserId,
            text: messageText,
        })

        // Mettre à jour l'aperçu de la conversation en local
        setConversations((prev) => {
            const updated = [...prev]
            const index = updated.findIndex(
                (c) => c.user.id?.toString() === activeUserId.toString()
            )
            if (index !== -1) {
                const conv = { ...updated[index] }
                conv.lastMessage = {
                    text: messageText,
                    createdAt: now,
                }
                updated.splice(index, 1)
                updated.unshift(conv)
                return updated
            }
            return prev
        })

        // Vider l'input
        setNewMessage('')
    }

    // ===== Nom affiché pour le header quand pas d'activeConversation =====
    const displayName = activeConversation?.user?.name || (activeUserId ? 'Contact' : null)

    return (
        <div className="h-full w-full flex items-center justify-center bg-transparent">
            <div className="w-[900px] max-w-full h-[600px] max-h-full bg-white dark:bg-gray-800 rounded-3xl shadow-xl shadow-gray-200/50 dark:shadow-none border border-slate-100 dark:border-gray-700 flex flex-col overflow-hidden">
                {/* Header global */}
                <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
                            Messagerie
                        </p>
                        <h1 className="mt-1 text-lg font-semibold text-slate-900">
                            Discussions en temps réel
                        </h1>
                    </div>
                    {user && (
                        <div className="flex items-center gap-2">
                            <div className="text-right">
                                <p className="text-xs font-medium text-slate-700 truncate max-w-[120px]">
                                    {user.name}
                                </p>
                                <p className={`text-[11px] flex items-center justify-end gap-1 ${socketConnected ? 'text-emerald-500' : 'text-red-500'
                                    }`}>
                                    <span className={`h-1.5 w-1.5 rounded-full ${socketConnected ? 'bg-emerald-500' : 'bg-red-500'
                                        }`} />
                                    {socketConnected ? 'Connecté' : 'Déconnecté'}
                                </p>
                            </div>
                            <img
                                src={getImageUrl(user.avatar)}
                                alt={user.name || 'Utilisateur'}
                                className="h-8 w-8 rounded-full object-cover border border-slate-200 shadow-sm"
                                onError={(e) => { e.target.src = '/default-avatar.png' }}
                            />
                        </div>
                    )}
                </div>

                {/* Layout principal */}
                <div className="flex flex-1 min-h-0">
                    {/* Liste des conversations */}
                    <aside className="w-[32%] border-r border-slate-100 flex flex-col bg-slate-50/40">
                        <div className="p-3 border-b border-slate-100">
                            <div className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-sm border border-slate-100">
                                <Search className="w-3.5 h-3.5 text-slate-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Rechercher un contact"
                                    className="flex-1 bg-transparent text-[11px] text-slate-600 outline-none placeholder:text-slate-400"
                                />
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto">
                            {loadingConversations && (
                                <div className="h-full flex items-center justify-center text-[11px] text-slate-400">
                                    Chargement des conversations...
                                </div>
                            )}
                            {!loadingConversations && filteredConversations.length === 0 && (
                                <div className="h-full flex items-center justify-center text-[11px] text-slate-400 px-4 text-center">
                                    Aucune conversation pour l'instant. Réservez un trajet pour commencer à échanger
                                    avec un conducteur ou un passager.
                                </div>
                            )}
                            {!loadingConversations &&
                                filteredConversations.map((conv) => {
                                    const isActive =
                                        conv.user.id?.toString() === activeUserId?.toString()
                                    const initials =
                                        conv.user.name
                                            ?.split(' ')
                                            .map((p) => p[0])
                                            .join('')
                                            .toUpperCase() || '?'
                                    const preview = conv.lastMessage?.text || 'Nouvelle conversation'
                                    const time = formatTime(conv.lastMessage?.createdAt)
                                    const unread = conv.unreadCount || 0

                                    return (
                                        <button
                                            key={conv.user.id}
                                            type="button"
                                            onClick={() => {
                                                setActiveUserId(conv.user.id)
                                                // Marquer comme lus en UI
                                                setConversations((prev) =>
                                                    prev.map((c) =>
                                                        c.user.id?.toString() ===
                                                            conv.user.id?.toString()
                                                            ? { ...c, unreadCount: 0 }
                                                            : c
                                                    )
                                                )
                                            }}
                                            className={`w-full flex items-center gap-2 px-3 py-2.5 text-left text-xs border-b border-slate-100 transition-colors ${isActive
                                                ? 'bg-white text-slate-900'
                                                : 'hover:bg-slate-100/60 text-slate-700'
                                                }`}
                                        >
                                            <div className="relative">
                                                <img
                                                    src={getImageUrl(conv.user.avatar)}
                                                    alt={conv.user.name || 'Utilisateur'}
                                                    className="h-9 w-9 rounded-full object-cover border border-slate-200 shadow-sm"
                                                    onError={(e) => { e.target.src = '/default-avatar.png' }}
                                                />
                                                <span className="absolute -right-0.5 -bottom-0.5 h-2 w-2 rounded-full bg-emerald-500 border border-white" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-1">
                                                    <p className="font-semibold truncate">
                                                        {conv.user.name}
                                                    </p>
                                                    {time && (
                                                        <span className="text-[10px] text-slate-400">
                                                            {time}
                                                        </span>
                                                    )}
                                                </div>
                                                <p
                                                    className={`text-[11px] truncate ${unread > 0
                                                        ? 'font-semibold text-slate-900'
                                                        : 'text-slate-500'
                                                        }`}
                                                >
                                                    {preview}
                                                </p>
                                            </div>
                                            {unread > 0 && (
                                                <span className="ml-1 inline-flex items-center justify-center min-w-[16px] h-4 rounded-full bg-brand-purple text-[10px] text-white font-semibold px-1">
                                                    {unread}
                                                </span>
                                            )}
                                        </button>
                                    )
                                })}
                        </div>
                    </aside>

                    {/* Zone de chat */}
                    <section className="flex-1 flex flex-col bg-slate-25">
                        {/* Header conversation */}
                        <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
                            {displayName ? (
                                <>
                                    <div className="flex items-center gap-3 min-w-0">
                                        <img
                                            src={getImageUrl(activeConversation?.user?.avatar)}
                                            alt={displayName}
                                            className="h-9 w-9 rounded-full object-cover border border-slate-200 shadow-sm"
                                            onError={(e) => { e.target.src = '/default-avatar.png' }}
                                        />
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-slate-900 truncate">
                                                {displayName}
                                            </p>
                                            <p className="text-[11px] text-emerald-500 flex items-center gap-1">
                                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                En ligne
                                            </p>
                                        </div>
                                    </div>
                                    {activeConversation?.lastMessage?.createdAt && (
                                        <p className="text-[11px] text-slate-400">
                                            Dernier message à{' '}
                                            {formatTime(activeConversation.lastMessage.createdAt)}
                                        </p>
                                    )}
                                </>
                            ) : (
                                <p className="text-[11px] text-slate-400">
                                    Sélectionnez une conversation pour commencer à discuter.
                                </p>
                            )}
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2 bg-slate-50/70">
                            {loadingMessages && (
                                <div className="h-full flex items-center justify-center text-[11px] text-slate-400">
                                    Chargement des messages...
                                </div>
                            )}

                            {!loadingMessages && messages.length === 0 && activeUserId && (
                                <div className="h-full flex items-center justify-center text-[11px] text-slate-400 text-center">
                                    Dites bonjour et commencez la conversation ! 👋
                                </div>
                            )}

                            {!loadingMessages &&
                                messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`flex ${msg.fromMe ? 'justify-end' : 'justify-start'
                                            }`}
                                    >
                                        <div
                                            className={`max-w-[72%] rounded-2xl px-3 py-2 text-xs leading-relaxed shadow-sm flex flex-col ${msg.fromMe
                                                ? 'bg-brand-purple text-white rounded-tr-none'
                                                : 'bg-white text-slate-800 rounded-tl-none'
                                                }`}
                                        >
                                            <span className="whitespace-pre-wrap">{msg.text}</span>
                                            <span
                                                className={`mt-1 text-[9px] ${msg.fromMe
                                                    ? 'text-white/70 self-end'
                                                    : 'text-slate-400 self-end'
                                                    }`}
                                            >
                                                {formatTime(msg.createdAt)}
                                            </span>
                                        </div>
                                    </div>
                                ))}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input - LOGIQUE STRICTE */}
                        <form
                            onSubmit={handleSendMessage}
                            className="px-5 py-3 border-t border-slate-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex items-center gap-3"
                        >
                            <div className="flex items-center gap-2 flex-1 rounded-full bg-gray-100 dark:bg-gray-700 border border-slate-200 dark:border-gray-600 px-3 py-1.5 shadow-sm">
                                <MessageCircle className="w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder={
                                        canSendMessage
                                            ? `Message à ${displayName || 'votre contact'}...`
                                            : 'Sélectionnez une conversation pour écrire...'
                                    }
                                    disabled={!canSendMessage}
                                    className="flex-1 bg-transparent text-xs text-slate-700 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-gray-400 disabled:cursor-not-allowed"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={!newMessage.trim() || !canSendMessage}
                                className={`inline-flex items-center justify-center h-9 w-9 rounded-full text-white shadow-md transition-all active:scale-[0.96] disabled:cursor-not-allowed ${newMessage.trim() && canSendMessage
                                    ? 'bg-[#5B60EE] hover:bg-violet-700 cursor-pointer'
                                    : 'bg-gray-300 cursor-not-allowed'
                                    }`}
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </form>
                    </section>
                </div>
            </div>
        </div>
    )
}

export default ChatView
