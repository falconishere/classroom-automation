'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Loader2, Plus, Trash2, FileText, Save, X } from 'lucide-react'

type Note = {
    id: string
    title: string
    content: string
    created_at: string
}

export default function AdminNotesPage() {
    const [notes, setNotes] = useState<Note[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [newNote, setNewNote] = useState({ title: '', content: '' })
    const [creating, setCreating] = useState(false)
    const supabase = createClient()

    useEffect(() => {
        fetchNotes()
    }, [])

    const fetchNotes = async () => {
        const { data } = await supabase
            .from('notes')
            .select('*')
            .order('created_at', { ascending: false })

        if (data) setNotes(data)
        setLoading(false)
    }

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        setCreating(true)

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { error } = await supabase.from('notes').insert([
            {
                title: newNote.title,
                content: newNote.content,
                created_by: user.id
            }
        ])

        if (!error) {
            setNewNote({ title: '', content: '' })
            setShowModal(false)
            fetchNotes()
        }
        setCreating(false)
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this note?')) return

        const { error } = await supabase.from('notes').delete().eq('id', id)
        if (!error) {
            setNotes(notes.filter(n => n.id !== id))
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-white">Class Notes</h2>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2"
                >
                    <Plus className="h-5 w-5" />
                    New Note
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {notes.map((note) => (
                        <div key={note.id} className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors group">
                            <div className="flex justify-between items-start">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 rounded-lg bg-blue-500/20 text-blue-400">
                                        <FileText className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-white mb-2">{note.title}</h3>
                                        <p className="text-gray-400 line-clamp-2">{note.content}</p>
                                        <p className="text-sm text-gray-500 mt-2">
                                            Published on {new Date(note.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(note.id)}
                                    className="text-gray-500 hover:text-red-400 transition-colors p-2 opacity-0 group-hover:opacity-100"
                                >
                                    <Trash2 className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    ))}

                    {notes.length === 0 && (
                        <div className="text-center py-12 text-gray-400 bg-white/5 rounded-xl border border-white/10">
                            <FileText className="h-12 w-12 mx-auto mb-4 opacity-20" />
                            <p>No notes published yet.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Create Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-2xl p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-bold text-white">Publish New Note</h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Title</label>
                                <input
                                    type="text"
                                    required
                                    value={newNote.title}
                                    onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    placeholder="e.g., Week 1: Introduction to React"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Content (Markdown supported)</label>
                                <textarea
                                    required
                                    value={newNote.content}
                                    onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 h-64 resize-none font-mono text-sm"
                                    placeholder="# Topic\n\nKey points:\n- Point 1\n- Point 2"
                                />
                            </div>

                            <div className="flex justify-end gap-4 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-6 py-3 rounded-xl text-gray-400 hover:bg-white/5 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
                                >
                                    {creating ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                                    Publish Note
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
