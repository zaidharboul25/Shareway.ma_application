import { useEffect, useState, useRef } from 'react'
import { Image as ImageIcon, ArrowLeft, Users, Send, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { fetchGroupPosts, createCommunityPost } from '../../api/communityApi'
import { getImageUrl } from '../../utils/imageHelper'

function GroupDetailView({ group, onBack }) {
    const { user } = useAuth()
    const [posts, setPosts] = useState([])
    const [loading, setLoading] = useState(false)
    const [newPost, setNewPost] = useState('')
    const [imageFile, setImageFile] = useState(null)
    const [imagePreview, setImagePreview] = useState('')
    const [showImageInput, setShowImageInput] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const fileInputRef = useRef(null)

    useEffect(() => {
        if (!group?._id) return
        const load = async () => {
            setLoading(true)
            const result = await fetchGroupPosts(group._id)
            setLoading(false)
            if (result.success) {
                setPosts(result.data || [])
            }
        }
        load()
    }, [group?._id])

    const handleImageChange = (e) => {
        const file = e.target.files?.[0]
        if (file) {
            setImageFile(file)
            const reader = new FileReader()
            reader.onloadend = () => {
                setImagePreview(reader.result)
            }
            reader.readAsDataURL(file)
        }
    }

    const removeImage = () => {
        setImageFile(null)
        setImagePreview('')
        if (fileInputRef.current) fileInputRef.current.value = ''
    }

    const handleSubmitPost = async (e) => {
        e.preventDefault()
        if (!newPost.trim()) return

        setSubmitting(true)

        const formData = new FormData()
        formData.append('content', newPost.trim())
        formData.append('groupId', group._id)
        formData.append('type', 'general')
        if (imageFile) {
            formData.append('image', imageFile)
        }

        const result = await createCommunityPost(formData)
        setSubmitting(false)

        if (result.success) {
            setPosts((prev) => [result.data, ...prev])
            setNewPost('')
            setImageFile(null)
            setImagePreview('')
            setShowImageInput(false)
        }
    }

    const membersCount = group.members?.length || 0
    const initials =
        group.name
            ?.split(' ')
            .map((p) => p[0])
            .join('')
            .toUpperCase() || '?'

    const triggerFileInput = () => {
        setShowImageInput(true)
        setTimeout(() => fileInputRef.current?.click(), 0)
    }

    return (
        <div className="flex flex-col h-full">
            {/* Header / cover */}
            <div className="relative">
                <div className="h-28 w-full bg-gradient-to-r from-brand-purple via-indigo-600 to-slate-900 overflow-hidden">
                    {group.image && (
                        <img
                            src={getImageUrl(group.image)}
                            alt={group.name}
                            className="h-full w-full object-cover mix-blend-soft-light opacity-90"
                            onError={(e) => { e.target.src = '/default-avatar.png' }}
                        />
                    )}
                </div>
                <button
                    type="button"
                    onClick={onBack}
                    className="absolute left-4 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] text-slate-700 shadow hover:bg-white transition-colors"
                >
                    <ArrowLeft className="w-3 h-3" />
                    <span>Retour aux groupes</span>
                </button>
                <div className="px-6 pb-3 -mt-6 flex items-end gap-3 relative z-10">
                    <div className="h-14 w-14 rounded-2xl bg-white shadow-lg flex items-center justify-center text-brand-purple text-lg font-semibold border border-white overflow-hidden">
                        {group.image ? (
                            <img
                                src={getImageUrl(group.image)}
                                alt={group.name}
                                className="h-full w-full object-cover"
                                onError={(e) => { e.target.src = '/default-avatar.png' }}
                            />
                        ) : (
                            initials
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <h1 className="text-base font-semibold text-slate-900 truncate">
                            {group.name}
                        </h1>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1">
                            <Users className="w-3.5 h-3.5" />
                            <span>
                                {membersCount} membre{membersCount > 1 ? 's' : ''}
                            </span>
                            <span>•</span>
                            <span>
                                {group.type === 'city' && 'Groupe ville'}
                                {group.type === 'destination' && 'Destination'}
                                {group.type === 'interest' && 'Centre d’intérêt'}
                            </span>
                        </p>
                    </div>
                    <button
                        type="button"
                        className="inline-flex items-center gap-1.5 rounded-full bg-brand-purple px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-brand-purple/90 transition-colors"
                    >
                        Inviter
                    </button>
                </div>
            </div>

            {/* Composer */}
            <div className="px-6 pt-2 pb-3 border-b border-slate-100">
                <form
                    onSubmit={handleSubmitPost}
                    className="rounded-2xl bg-slate-50/80 border border-slate-100 p-3 space-y-2"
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
                            placeholder={`Exprimez-vous dans ${group.name}...`}
                            className="flex-1 text-xs border border-transparent rounded-2xl px-3 py-2 bg-white/90 focus:outline-none focus:ring-1 focus:ring-brand-purple/40 focus:border-brand-purple/40 resize-none"
                        />
                    </div>

                    {/* Image Preview Area */}
                    {(showImageInput || imagePreview) && (
                        <div className="pl-10 pr-1 transition-all duration-300 ease-in-out">
                            <input
                                type="file"
                                accept="image/*"
                                ref={fileInputRef}
                                onChange={handleImageChange}
                                className="hidden"
                            />

                            {imagePreview ? (
                                <div className="relative mt-1 rounded-xl overflow-hidden border border-slate-200/60 bg-slate-50 group">
                                    <img
                                        src={imagePreview}
                                        alt="Prévisualisation"
                                        className="max-h-48 w-full object-cover"
                                        onError={(e) => { e.target.src = '/default-avatar.png' }}
                                    />
                                    <button
                                        type="button"
                                        onClick={removeImage}
                                        className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            ) : (
                                showImageInput && (
                                    <div
                                        onClick={() => fileInputRef.current?.click()}
                                        className="mt-1 border-2 border-dashed border-slate-300 rounded-xl p-4 text-center cursor-pointer hover:border-brand-purple/50 hover:bg-brand-purple/5 transition-colors"
                                    >
                                        <p className="text-[11px] text-slate-500">
                                            Cliquez pour ajouter une image
                                        </p>
                                    </div>
                                )
                            )}
                        </div>
                    )}

                    <div className="flex items-center justify-between">
                        <button
                            type="button"
                            onClick={triggerFileInput}
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] border transition-colors ${imagePreview
                                ? 'bg-brand-purple/10 text-brand-purple border-brand-purple/20'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-brand-purple/40'
                                }`}
                        >
                            <ImageIcon className="w-3.5 h-3.5" />
                            <span>{imagePreview ? 'Changer photo' : 'Photo'}</span>
                        </button>
                        <button
                            type="submit"
                            disabled={submitting || !newPost.trim()}
                            className="inline-flex items-center gap-1.5 rounded-full bg-brand-purple px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-brand-purple/90 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                        >
                            {submitting ? (
                                <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            ) : (
                                <Send className="w-3.5 h-3.5" />
                            )}
                            <span>Publier</span>
                        </button>
                    </div>
                </form>
            </div>

            {/* Group feed */}
            <div className="flex-1 px-6 py-3 overflow-y-auto space-y-3">
                {loading ? (
                    <div className="flex h-full flex-col items-center justify-center text-xs text-slate-500 gap-2">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-purple border-t-transparent" />
                        <p>Chargement des posts du groupe...</p>
                    </div>
                ) : posts.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-4">
                        Aucun post dans ce groupe pour le moment. Soyez le premier à partager !
                    </p>
                ) : (
                    posts.map((post) => (
                        <article
                            key={post._id}
                            className="rounded-2xl bg-white/95 border border-slate-100 p-3 text-xs shadow-[0_4px_12px_rgba(15,23,42,0.04)] space-y-2"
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
                                            <p className="text-[10px] text-slate-400">
                                                {post.createdAt
                                                    ? new Date(post.createdAt).toLocaleDateString(
                                                        'fr-FR',
                                                        {
                                                            day: 'numeric',
                                                            month: 'short',
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        }
                                                    )
                                                    : ''}
                                            </p>
                                        </div>
                                    </div>
                                    <p className="mt-1 text-[11px] text-slate-700 whitespace-pre-line leading-relaxed">
                                        {post.content}
                                    </p>
                                </div>
                            </div>
                            {post.image && (
                                <div className="mt-1 rounded-xl overflow-hidden border border-slate-100 bg-slate-50">
                                    <img
                                        src={getImageUrl(post.image)}
                                        alt="Image du post"
                                        className="w-full max-h-80 object-cover"
                                        onError={(e) => { e.target.src = '/default-avatar.png' }}
                                    />
                                </div>
                            )}
                        </article>
                    ))
                )}
            </div>
        </div>
    )
}

export default GroupDetailView

