'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Loader2, BookOpen, Calendar, CheckCircle, Send } from 'lucide-react'

type Assignment = {
    id: string
    title: string
    description: string
    due_date: string
}

type Submission = {
    assignment_id: string
    grade: string | null
    feedback: string | null
}

export default function StudentAssignmentsPage() {
    const [assignments, setAssignments] = useState<Assignment[]>([])
    const [submissions, setSubmissions] = useState<Record<string, Submission>>({})
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState<string | null>(null) // assignment_id being submitted
    const [submissionContent, setSubmissionContent] = useState('')
    const [showModal, setShowModal] = useState<string | null>(null) // assignment_id for modal
    const supabase = createClient()

    useEffect(() => {
        const fetchData = async () => {
            const { data: { user } } = await supabase.auth.getUser()

            if (user) {
                // Fetch assignments
                const { data: assignmentsData } = await supabase
                    .from('assignments')
                    .select('*')
                    .order('created_at', { ascending: false })

                if (assignmentsData) {
                    setAssignments(assignmentsData)
                }

                // Fetch my submissions
                const { data: submissionsData } = await supabase
                    .from('submissions')
                    .select('*')
                    .eq('student_id', user.id)

                if (submissionsData) {
                    const subs: Record<string, Submission> = {}
                    submissionsData.forEach(s => subs[s.assignment_id] = s)
                    setSubmissions(subs)
                }
            }
            setLoading(false)
        }

        fetchData()
    }, [supabase])

    const handleSubmit = async (assignmentId: string) => {
        setSubmitting(assignmentId)
        const { data: { user } } = await supabase.auth.getUser()

        if (user) {
            const { error } = await supabase.from('submissions').insert([
                {
                    assignment_id: assignmentId,
                    student_id: user.id,
                    content: submissionContent,
                }
            ])

            if (!error) {
                // Update local state
                setSubmissions(prev => ({
                    ...prev,
                    [assignmentId]: { assignment_id: assignmentId, grade: null, feedback: null }
                }))
                setShowModal(null)
                setSubmissionContent('')
            }
        }
        setSubmitting(null)
    }

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white">My Assignments</h2>

            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {assignments.map((assignment) => {
                        const submission = submissions[assignment.id]
                        const isSubmitted = !!submission

                        return (
                            <div key={assignment.id} className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex gap-4">
                                        <div className={`p-3 rounded-lg h-fit ${isSubmitted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-blue-500/20 text-blue-400'
                                            }`}>
                                            <BookOpen className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-white mb-2">{assignment.title}</h3>
                                            <p className="text-gray-400 mb-4">{assignment.description}</p>
                                            <div className="flex items-center gap-4 text-sm">
                                                {assignment.due_date && (
                                                    <div className="flex items-center gap-2 text-gray-400 bg-black/20 px-3 py-1 rounded-full">
                                                        <Calendar className="h-4 w-4" />
                                                        Due: {new Date(assignment.due_date).toLocaleDateString()}
                                                    </div>
                                                )}
                                                {submission?.grade && (
                                                    <div className="flex items-center gap-2 text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full font-medium">
                                                        Grade: {submission.grade}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        {isSubmitted ? (
                                            <div className="flex flex-col items-end gap-2">
                                                <div className="flex items-center gap-2 text-emerald-400 font-medium px-4 py-2 bg-emerald-500/10 rounded-lg">
                                                    <CheckCircle className="h-5 w-5" />
                                                    Submitted
                                                </div>
                                                {submission.feedback && (
                                                    <p className="text-sm text-gray-400 text-right max-w-xs">
                                                        Feedback: {submission.feedback}
                                                    </p>
                                                )}
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => setShowModal(assignment.id)}
                                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-xl font-medium transition-colors flex items-center gap-2"
                                            >
                                                Submit Work
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )
                    })}

                    {assignments.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            No assignments assigned yet.
                        </div>
                    )}
                </div>
            )}

            {/* Submission Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-md p-6">
                        <h3 className="text-2xl font-bold text-white mb-6">Submit Assignment</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Submission Content</label>
                                <textarea
                                    required
                                    value={submissionContent}
                                    onChange={(e) => setSubmissionContent(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 h-32 resize-none"
                                    placeholder="Paste link to your work (Google Doc, GitHub, etc.) or type your answer..."
                                />
                            </div>
                            <div className="flex gap-4 mt-6">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(null)
                                        setSubmissionContent('')
                                    }}
                                    className="flex-1 py-3 rounded-xl text-gray-400 hover:bg-white/5 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleSubmit(showModal)}
                                    disabled={submitting === showModal || !submissionContent.trim()}
                                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {submitting === showModal ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                                    Submit
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
