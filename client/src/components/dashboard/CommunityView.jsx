import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import {
    fetchFeed,
    fetchGroups,
    createCommunityPost,
    joinCommunityGroup,
    createCommunityGroup,
    toggleLikePost,
} from '../../api/communityApi'
import {
    Users,
    Globe2,
    Send,
    Heart,
    MessageCircle,
    Medal,
    Shield,
    HeartHandshake,
} from 'lucide-react'
import GroupDetailView from './GroupDetailView'
import { getImageUrl } from '../../utils/imageHelper'

const INNER_TABS = {
    FEED: 'feed',
    GROUPS: 'groups',
    BADGES: 'badges',
}

function CommunityView() {
    const { user } = useAuth()
    const [activeInnerTab, setActiveInnerTab] = useState(INNER_TABS.FEED)
    const [feed, setFeed] = useState([])
    const [groups, setGroups] = useState([])
    const [newPost, setNewPost] = useState('')
    const [loadingFeed, setLoadingFeed] = useState(false)
    const [loadingGroups, setLoadingGroups] = useState(false)
    const [submittingPost, setSubmittingPost] = useState(false)
    const [joiningGroupId, setJoiningGroupId] = useState(null)
    const [creatingGroup, setCreatingGroup] = useState(false)
    const [newGroup, setNewGroup] = useState({
        name: '',
        type: 'city',
    })
    const [groupImageFile, setGroupImageFile] = useState(null)
    const [groupImagePreview, setGroupImagePreview] = useState('')
    const [creatingGroupLoading, setCreatingGroupLoading] = useState(false)
    const [likingPostId, setLikingPostId] = useState(null)
    const [selectedGroup, setSelectedGroup] = useState(null)

    useEffect(() => {
        const load = async () => {
            setLoadingFeed(true)
            setLoadingGroups(true)

            const [feedResult, groupsResult] = await Promise.all([
                fetchFeed(),
                fetchGroups(),
            ])

            setLoadingFeed(false)
            setLoadingGroups(false)

            if (feedResult.success) setFeed(feedResult.data || [])
            if (groupsResult.success) setGroups(groupsResult.data || [])
        }

        load()
    }, [])

    const handleCreatePost = async (e) => {
        e.preventDefault()
        if (!newPost.trim()) return
        setSubmittingPost(true)
        const result = await createCommunityPost({
            content: newPost.trim(),
            type: 'experience',
        })
        setSubmittingPost(false)
        if (result.success) {
            setFeed((prev) => [result.data, ...prev])
            setNewPost('')
        }
    }

    const handleJoinGroup = async (groupId) => {
        setJoiningGroupId(groupId)
        const result = await joinCommunityGroup(groupId)
        setJoiningGroupId(null)
        if (result.success) {
            setGroups((prev) =>
                prev.map((g) => (g._id === groupId ? result.data : g))
            )
        }
    }

    const handleGroupImageChange = (e) => {
        const file = e.target.files?.[0]
        if (file) {
            setGroupImageFile(file)
            const reader = new FileReader()
            reader.onloadend = () => {
                setGroupImagePreview(reader.result)
            }
            reader.readAsDataURL(file)
        }
    }

    const handleCreateGroup = async (e) => {
        e.preventDefault()
        if (!newGroup.name.trim()) return

        setCreatingGroupLoading(true)

        // Use FormData for file upload
        const formData = new FormData()
        formData.append('name', newGroup.name.trim())
        formData.append('type', newGroup.type)
        if (groupImageFile) {
            formData.append('image', groupImageFile)
        }

        const result = await createCommunityGroup(formData)
        setCreatingGroupLoading(false)

        if (result.success) {
            setGroups((prev) => [result.data, ...prev])
            setNewGroup({ name: '', type: 'city' })
            setGroupImageFile(null)
            setGroupImagePreview('')
            setCreatingGroup(false)
        }
    }

    const handleToggleLike = async (postId) => {
        if (!user) return
        setLikingPostId(postId)
        // Optimistic UI
        setFeed((prev) =>
            prev.map((post) => {
                if (post._id !== postId) return post
                const currentLikes = Array.isArray(post.likes) ? [...post.likes] : []
                const userId = user.id || user._id
                const hasLiked = currentLikes.some(
                    (l) =>
                        l === userId ||
                        l?._id === userId ||
                        l?.toString?.() === userId?.toString()
                )
                if (hasLiked) {
                    return {
                        ...post,
                        likes: currentLikes.filter(
                            (l) =>
                                l !== userId &&
                                l?._id !== userId &&
                                l?.toString?.() !== userId?.toString()
                        ),
                    }
                }
                return {
                    ...post,
                    likes: [...currentLikes, userId],
                }
            })
        )

        const result = await toggleLikePost(postId)
        setLikingPostId(null)

        if (result.success) {
            const { id, likes } = result.data
            setFeed((prev) =>
                prev.map((post) =>
                    post._id === id
                        ? {
                            ...post,
                            likes,
                        }
                        : post
                )
            )
        }
    }

    const getUserBadges = () => {
        const base = [
            {
                id: 'community_member',
                label: 'Membre de la communauté',
                description: 'Participe aux échanges et partage son expérience.',
                icon: Users,
                color: 'text-brand-purple',
                bg: 'bg-brand-light',
            },
        ]

        if (!user) return base

        if (user.role === 'driver') {
            base.push(
                {
                    id: 'solidary_driver',
                    label: 'Conducteur Solidaire',
                    description: 'Propose régulièrement des trajets partagés.',
                    icon: Medal,
                    color: 'text-amber-500',
                    bg: 'bg-amber-50',
                },
                {
                    id: 'safe_driver',
                    label: 'Conducteur Fiable',
                    description: 'Note moyenne élevée et comportement exemplaire.',
                    icon: Shield,
                    color: 'text-emerald-500',
                    bg: 'bg-emerald-50',
                }
            )
        }

        if (user.role === 'traveler') {
            base.push({
                id: 'world_traveler',
                label: 'Voyageur Curieux',
                description: 'Explore différentes villes et partage ses bons plans.',
                icon: Globe2,
                color: 'text-sky-500',
                bg: 'bg-sky-50',
            })
        }

        if (user.role === 'passenger') {
            base.push({
                id: 'reliable_passenger',
                label: 'Passager Fiable',
                description: 'Toujours à l’heure et respectueux des conducteurs.',
                icon: HeartHandshake,
                color: 'text-rose-500',
                bg: 'bg-rose-50',
            })
        }

        return base
    }

    const badges = getUserBadges()

    return (
        <>
            {/* Header */}
            <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between gap-4">
                <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
                        Communauté
                    </p>
                    <h1 className="mt-1 text-xl font-semibold text-slate-900">
                        Co‑Journey Social
                    </h1>
                    <p className="mt-1 text-[11px] text-slate-500">
                        Rejoignez des groupes, partagez vos expériences et gagnez des badges.
                    </p>
                </div>
            </div>

            {/* Inner tabs */}
            <div className="px-6 pt-3 pb-2 border-b border-slate-100 flex items-center gap-2 text-xs">
                <button
                    type="button"
                    onClick={() => setActiveInnerTab(INNER_TABS.FEED)}
                    className={`px-3 py-1.5 rounded-full border ${activeInnerTab === INNER_TABS.FEED
                        ? 'bg-brand-purple text-white border-brand-purple'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-brand-purple/40'
                        }`}
                >
                    Fil d’actualité
                </button>
                <button
                    type="button"
                    onClick={() => setActiveInnerTab(INNER_TABS.GROUPS)}
                    className={`px-3 py-1.5 rounded-full border ${activeInnerTab === INNER_TABS.GROUPS
                        ? 'bg-brand-purple text-white border-brand-purple'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-brand-purple/40'
                        }`}
                >
                    Groupes
                </button>
                <button
                    type="button"
                    onClick={() => setActiveInnerTab(INNER_TABS.BADGES)}
                    className={`px-3 py-1.5 rounded-full border ${activeInnerTab === INNER_TABS.BADGES
                        ? 'bg-brand-purple text-white border-brand-purple'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-brand-purple/40'
                        }`}
                >
                    Mes badges
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 px-6 py-5 overflow-y-auto space-y-5">
                {/* FEED TAB */}
                {activeInnerTab === INNER_TABS.FEED && (
                    <div className="space-y-4">
                        {/* New post */}
                        <form
                            onSubmit={handleCreatePost}
                            className="rounded-3xl bg-slate-50/80 dark:bg-gray-800 border border-slate-100 dark:border-gray-700 p-6 space-y-2 shadow-xl shadow-gray-200/50 dark:shadow-none"
                        >
                            <div className="flex gap-2">
                                <img
                                    src={getImageUrl(user?.avatar)}
                                    alt={user?.name || 'Vous'}
                                    className="h-8 w-8 rounded-full object-cover border border-white shadow-sm"
                                    onError={(e) => { e.target.src = '/default-avatar.png' }}
                                />
                                <textarea
                                    rows={2}
                                    value={newPost}
                                    onChange={(e) => setNewPost(e.target.value)}
                                    placeholder="Partagez votre dernière expérience de covoiturage, une recommandation ou un conseil..."
                                    className="flex-1 text-xs border border-transparent rounded-2xl px-3 py-2 bg-gray-100 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-purple/40 focus:border-brand-purple/40 resize-none"
                                />
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                                    <MessageCircle className="w-3.5 h-3.5" />
                                    Vos posts sont visibles par la communauté ShareWay.
                                </span>
                                <button
                                    type="submit"
                                    disabled={submittingPost || !newPost.trim()}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-purple px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-brand-purple/90 disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {submittingPost ? (
                                        <>
                                            <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                            <span>Publication...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Send className="w-3.5 h-3.5" />
                                            <span>Publier</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>

                        {/* Feed list */}
                        {loadingFeed ? (
                            <div className="flex h-full flex-col items-center justify-center text-xs text-slate-500 gap-2 py-6">
                                <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-purple border-t-transparent" />
                                <p>Chargement du fil de la communauté...</p>
                            </div>
                        ) : feed.length === 0 ? (
                            <p className="text-xs text-slate-500 text-center py-6">
                                Aucun post pour le moment. Soyez le premier à partager votre expérience !
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {feed.map((post) => (
                                    <article
                                        key={post._id}
                                        className="rounded-3xl bg-white/90 dark:bg-gray-800 border border-slate-100 dark:border-gray-700 p-6 text-xs shadow-xl shadow-gray-200/50 dark:shadow-none"
                                    >
                                        <div className="flex items-start gap-2">
                                            <img
                                                src={getImageUrl(post.author?.avatar)}
                                                alt={post.author?.name || 'Membre'}
                                                className="h-8 w-8 rounded-full object-cover border border-white shadow-sm"
                                                onError={(e) => { e.target.src = '/default-avatar.png' }}
                                            />
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <div>
                                                        <p className="text-xs font-semibold text-slate-900">
                                                            {post.author?.name || 'Membre ShareWay'}
                                                        </p>
                                                        <div className="flex items-center gap-1 text-[10px] text-slate-400">
                                                            {post.type === 'experience' && 'Partage d’expérience'}
                                                            {post.type === 'recommendation' && 'Recommandation'}
                                                            {post.type === 'general' && 'Discussion générale'}
                                                            {post.group && (
                                                                <>
                                                                    <span>•</span>
                                                                    <span>{post.group.name}</span>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <span className="text-[10px] text-slate-400">
                                                        {post.createdAt
                                                            ? new Date(post.createdAt).toLocaleDateString('fr-FR', {
                                                                day: 'numeric',
                                                                month: 'short',
                                                            })
                                                            : ''}
                                                    </span>
                                                </div>
                                                <p className="mt-2 text-[11px] text-slate-700 whitespace-pre-line">
                                                    {post.content}
                                                </p>
                                                {post.image && (
                                                    <div className="mt-2 rounded-xl overflow-hidden border border-slate-100 bg-slate-50">
                                                        <img
                                                            src={getImageUrl(post.image)}
                                                            alt="Image du post"
                                                            className="w-full max-h-72 object-cover"
                                                            onError={(e) => { e.target.src = '/default-avatar.png' }}
                                                        />
                                                    </div>
                                                )}
                                                <div className="mt-2 flex items-center justify-between">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggleLike(post._id)}
                                                        disabled={likingPostId === post._id}
                                                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] transition-colors ${Array.isArray(post.likes) &&
                                                            user &&
                                                            post.likes.some(
                                                                (l) =>
                                                                    l === (user.id || user._id) ||
                                                                    l?._id === (user.id || user._id) ||
                                                                    l?.toString?.() ===
                                                                    (user.id || user._id)?.toString()
                                                            )
                                                            ? 'bg-rose-500 text-white hover:bg-rose-600'
                                                            : 'bg-rose-50 text-rose-500 hover:bg-rose-100'
                                                            } disabled:opacity-60 disabled:cursor-not-allowed`}
                                                    >
                                                        <Heart className="w-3 h-3" />
                                                        <span>
                                                            {post.likes?.length
                                                                ? `${post.likes.length} like${post.likes.length > 1 ? 's' : ''
                                                                }`
                                                                : 'Aimer'}
                                                        </span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* GROUPS TAB */}
                {activeInnerTab === INNER_TABS.GROUPS && (
                    <div className="space-y-3">
                        {user && (
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold text-slate-800">
                                        Groupes thématiques
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                        Rejoignez ou créez un groupe autour d’une ville, d’une
                                        destination ou d’un intérêt.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setCreatingGroup((prev) => !prev)}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-purple px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-brand-purple/90"
                                >
                                    <Users className="w-3.5 h-3.5" />
                                    <span>Créer un groupe</span>
                                </button>
                            </div>
                        )}

                        {creatingGroup && (
                            <form
                                onSubmit={handleCreateGroup}
                                className="rounded-3xl bg-slate-50/80 dark:bg-gray-800 border border-slate-100 dark:border-gray-700 p-6 text-xs space-y-2 shadow-xl shadow-gray-200/50 dark:shadow-none"
                            >
                                <div className="flex flex-col gap-1">
                                    <label className="text-[11px] text-slate-500">
                                        Nom du groupe
                                    </label>
                                    <input
                                        type="text"
                                        value={newGroup.name}
                                        onChange={(e) =>
                                            setNewGroup((prev) => ({
                                                ...prev,
                                                name: e.target.value,
                                            }))
                                        }
                                        placeholder="Covoitureurs Casablanca, Fans de Surf..."
                                        className="w-full rounded-xl bg-gray-100 dark:bg-gray-700 border border-slate-200 dark:border-gray-600 px-3 py-1.5 text-xs text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-purple/40 focus:border-brand-purple/40"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-[11px] text-slate-500">
                                        Type de groupe
                                    </label>
                                    <select
                                        value={newGroup.type}
                                        onChange={(e) =>
                                            setNewGroup((prev) => ({
                                                ...prev,
                                                type: e.target.value,
                                            }))
                                        }
                                        className="w-full rounded-xl bg-gray-100 dark:bg-gray-700 border border-slate-200 dark:border-gray-600 px-3 py-1.5 text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-purple/40 focus:border-brand-purple/40"
                                    >
                                        <option value="city">Ville</option>
                                        <option value="destination">Destination</option>
                                        <option value="interest">Centre d’intérêt</option>
                                    </select>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-[11px] text-slate-500">
                                        Image (optionnelle)
                                    </label>
                                    <div className="flex items-center gap-3">
                                        {groupImagePreview && (
                                            <img
                                                src={groupImagePreview}
                                                alt="Aperçu"
                                                className="h-12 w-12 rounded-lg object-cover border-2 border-brand-purple"
                                                        onError={(e) => { e.target.src = '/default-avatar.png' }}
                                            />
                                        )}
                                        <div className="flex-1">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleGroupImageChange}
                                                className="w-full rounded-xl bg-gray-100 dark:bg-gray-700 border border-slate-200 dark:border-gray-600 px-3 py-1.5 text-xs text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-purple/40 focus:border-brand-purple/40 file:mr-3 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-[11px] file:font-semibold file:bg-brand-purple file:text-white hover:file:bg-brand-purple/90"
                                            />
                                        </div>
                                    </div>
                                    <p className="text-[10px] text-slate-400">JPG, PNG, GIF, WEBP (max 5MB)</p>
                                </div>
                                <div className="flex items-center justify-end gap-2 pt-1">
                                    <button
                                        type="button"
                                        onClick={() => setCreatingGroup(false)}
                                        className="text-[11px] text-slate-500 hover:text-slate-700"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={creatingGroupLoading || !newGroup.name.trim()}
                                        className="inline-flex items-center gap-1.5 rounded-full bg-brand-purple px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-brand-purple/90 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {creatingGroupLoading ? (
                                            <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                        ) : null}
                                        <span>Créer</span>
                                    </button>
                                </div>
                            </form>
                        )}
                        {loadingGroups ? (
                            <div className="flex h-full flex-col items-center justify-center text-xs text-slate-500 gap-2 py-6">
                                <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-purple border-t-transparent" />
                                <p>Chargement des groupes...</p>
                            </div>
                        ) : groups.length === 0 ? (
                            <p className="text-xs text-slate-500 text-center py-6">
                                Aucun groupe disponible pour le moment. Revenez bientôt !
                            </p>
                        ) : selectedGroup ? (
                            <GroupDetailView
                                group={selectedGroup}
                                onBack={() => setSelectedGroup(null)}
                            />
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {groups.map((group) => {
                                    const isMember = group.members?.some(
                                        (m) => m === user?._id || m?._id === user?._id
                                    )
                                    return (
                                        <button
                                            key={group._id}
                                            type="button"
                                            onClick={() => setSelectedGroup(group)}
                                            className="text-left rounded-3xl bg-slate-50/80 dark:bg-gray-800 border border-slate-100 dark:border-gray-700 p-6 text-xs flex flex-col gap-2 shadow-xl shadow-gray-200/50 dark:shadow-none hover:border-brand-purple/50 hover:bg-white dark:hover:bg-gray-800 transition-colors"
                                        >
                                            <div className="flex items-center gap-2">
                                                <div className="h-9 w-9 rounded-xl bg-brand-light flex items-center justify-center text-brand-purple overflow-hidden">
                                                    {group.image ? (
                                                        <img
                                                            src={getImageUrl(group.image)}
                                                            alt={group.name}
                                                            className="h-full w-full object-cover"
                                                            onError={(e) => { e.target.src = '/default-avatar.png' }}
                                                        />
                                                    ) : (
                                                        <Globe2 className="w-4 h-4" />
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-semibold text-slate-900 truncate">
                                                        {group.name}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500">
                                                        {group.type === 'city' && 'Groupe ville'}
                                                        {group.type === 'destination' && 'Destination populaire'}
                                                        {group.type === 'interest' && 'Centre d’intérêt'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-[11px] text-slate-400">
                                                    {group.members?.length || 0} membre
                                                    {group.members?.length > 1 ? 's' : ''}
                                                </span>
                                                <button
                                                    type="button"
                                                    disabled={joiningGroupId === group._id}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleJoinGroup(group._id);
                                                    }}
                                                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border ${isMember
                                                        ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                                        : 'bg-white text-brand-purple border-brand-purple hover:bg-brand-light/60'
                                                        } disabled:opacity-60 disabled:cursor-not-allowed`}
                                                >
                                                    {isMember ? 'Rejoint' : 'Rejoindre'}
                                                </button>
                                            </div>
                                        </button>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* BADGES TAB */}
                {activeInnerTab === INNER_TABS.BADGES && (
                    <div className="space-y-3">
                        <p className="text-xs text-slate-500 mb-1">
                            Ces badges reflètent votre engagement et votre fiabilité au sein de la communauté
                            ShareWay.
                        </p>
                        <div className="space-y-2">
                            {badges.map((badge) => {
                                const Icon = badge.icon
                                return (
                                    <div
                                        key={badge.id}
                                        className={`flex items-center gap-3 rounded-2xl border px-3 py-2 text-xs ${badge.bg} border-slate-100`}
                                    >
                                        <div
                                            className={`h-8 w-8 rounded-xl flex items-center justify-center ${badge.bg} ${badge.color}`}
                                        >
                                            <Icon className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-slate-900">{badge.label}</p>
                                            <p className="text-[11px] text-slate-600">{badge.description}</p>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}
            </div>

            <div className="px-6 pb-4 pt-1 border-t border-slate-100 text-[11px] text-slate-400">
                La communauté ShareWay grandit chaque jour. Partagez, échangez et voyagez en toute confiance.
            </div>
        </>
    )
}

export default CommunityView

