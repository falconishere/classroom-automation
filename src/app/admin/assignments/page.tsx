'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Loader2, Plus, Calendar, BookOpen } from 'lucide-react'

type Assignment = {
    id: string
    title: string
    description: string
    due_date: string
}

export default function AssignmentsPage() {
    const [assignments, setAssignments] = useState<Assignment[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [newAssignment, setNewAssignment] = useState({ title: '', description: '', due_date: '' })
    const [creating, setCreating] = useState(false)
    const supabase = createClient()

    const fetchAssignments = async () => {
        const { data } = await supabase
            .from('assignments')
            .select('*')
            .order('created_at', { ascending: false })

        if (data) {
            setAssignments(data)
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchAssignments()
    }, [supabase])

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault()
        setCreating(true)

        const { error } = await supabase.from('assignments').insert([
            {
                title: newAssignment.title,
                description: newAssignment.description,
                due_date: newAssignment.due_date,
            }
        ])

        if (!error) {
            setShowModal(false)
            setNewAssignment({ title: '', description: '', due_date: '' })
            fetchAssignments()
        }
        setCreating(false)
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-white">Assignments</h2>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2"
                >
                    <Plus className="h-5 w-5" />
                    Create Assignment
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {assignments.map((assignment) => (
                        <div key={assignment.id} className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors group">
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-3 rounded-lg bg-blue-500/20 text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                                    <BookOpen className="h-6 w-6" />
                                </div>
                                {assignment.due_date && (
                                    <div className="flex items-center gap-2 text-sm text-gray-400 bg-black/20 px-3 py-1 rounded-full">
                                        <Calendar className="h-4 w-4" />
                                        {new Date(assignment.due_date).toLocaleDateString()}
                                    </div>
                                )}
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">{assignment.title}</h3>
                            <p className="text-gray-400 line-clamp-3">{assignment.description}</p>
                        </div>
                    ))}

                    {assignments.length === 0 && (
                        <div className="col-span-full text-center py-12 text-gray-400">
                            No assignments created yet.
                        </div>
                    )}
                </div>
            )}

            {/* Create Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-md p-6">
                        <h3 className="text-2xl font-bold text-white mb-6">New Assignment</h3>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Title</label>
                                <input
                                    type="text"
                                    required
                                    value={newAssignment.title}
                                    onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    placeholder="e.g., Data Structures Project"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Description</label>
                                <textarea
                                    required
                                    value={newAssignment.description}
                                    onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 h-32 resize-none"
                                    placeholder="Assignment details..."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Due Date</label>
                                <input
                                    type="date"
                                    required
                                    value={newAssignment.due_date}
                                    onChange={(e) => setNewAssignment({ ...newAssignment, due_date: e.target.value })}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                />
                            </div>
                            <div className="flex gap-4 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-3 rounded-xl text-gray-400 hover:bg-white/5 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {creating ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
