'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Loader2, FileText, Calendar, X } from 'lucide-react'
import ReactMarkdown from 'react-markdown'

type Note = {
    id: string
    title: string
    content: string
    created_at: string
}

export default function StudentClassNotesPage() {
    const [notes, setNotes] = useState<Note[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedNote, setSelectedNote] = useState<Note | null>(null)
    const supabase = createClient()

    useEffect(() => {
        const fetchNotes = async () => {
            const { data } = await supabase
                .from('notes')
                .select('*')
                .order('created_at', { ascending: false })

            if (data) setNotes(data)
            setLoading(false)
        }

        fetchNotes()
    }, [supabase])

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white">Class Notes</h2>

            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {notes.map((note) => (
                        <div
                            key={note.id}
                            onClick={() => setSelectedNote(note)}
                            className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all cursor-pointer group hover:scale-[1.02] hover:shadow-xl hover:shadow-emerald-500/10"
                        >
                            <div className="flex items-start gap-4 mb-4">
                                <div className="p-3 rounded-lg bg-emerald-500/20 text-emerald-400 group-hover:bg-emerald-500/30 transition-colors">
                                    <FileText className="h-6 w-6" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-1 line-clamp-1">{note.title}</h3>
                                    <div className="flex items-center gap-2 text-sm text-gray-400">
                                        <Calendar className="h-3 w-3" />
                                        {new Date(note.created_at).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>
                            <p className="text-gray-400 line-clamp-3 text-sm leading-relaxed">
                                {note.content}
                            </p>
                        </div>
                    ))}

                    {notes.length === 0 && (
                        <div className="col-span-full text-center py-12 text-gray-400 bg-white/5 rounded-xl border border-white/10">
                            <FileText className="h-12 w-12 mx-auto mb-4 opacity-20" />
                            <p>No class notes available yet.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Note Detail Modal */}
            {selectedNote && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-3xl max-h-[80vh] flex flex-col shadow-2xl">
                        <div className="p-6 border-b border-white/10 flex justify-between items-start bg-white/5">
                            <div>
                                <h3 className="text-2xl font-bold text-white mb-2">{selectedNote.title}</h3>
                                <p className="text-sm text-gray-400 flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    Published on {new Date(selectedNote.created_at).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedNote(null)}
                                className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        <div className="p-8 overflow-y-auto custom-scrollbar">
                            <div className="prose prose-invert max-w-none prose-headings:text-emerald-400 prose-a:text-blue-400">
                                <ReactMarkdown>{selectedNote.content}</ReactMarkdown>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
