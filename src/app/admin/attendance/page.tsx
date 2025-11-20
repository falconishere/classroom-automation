'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Loader2, Save, Calendar, CheckCircle, XCircle, Clock, Sparkles } from 'lucide-react'

type Profile = {
    id: string
    full_name: string
    avatar_url: string
}

type AttendanceStatus = 'present' | 'absent' | 'late'

export default function AttendancePage() {
    const [students, setStudents] = useState<Profile[]>([])
    const [loading, setLoading] = useState(true)
    const [date, setDate] = useState(new Date().toISOString().split('T')[0])
    const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({})
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState<string | null>(null)
    const [insights, setInsights] = useState<string | null>(null)
    const [generatingInsights, setGeneratingInsights] = useState(false)
    const supabase = createClient()

    useEffect(() => {
        const fetchStudents = async () => {
            const { data } = await supabase
                .from('profiles')
                .select('id, full_name, avatar_url')
                .eq('role', 'student')

            if (data) {
                setStudents(data)
                // Initialize attendance with 'present' for all or fetch existing
                const initialAttendance: Record<string, AttendanceStatus> = {}
                data.forEach(s => initialAttendance[s.id] = 'present')
                setAttendance(initialAttendance)
            }
            setLoading(false)
        }

        fetchStudents()
    }, [supabase])

    const handleSave = async () => {
        setSaving(true)
        setMessage(null)

        const records = Object.entries(attendance).map(([studentId, status]) => ({
            student_id: studentId,
            date: date,
            status: status,
        }))

        // Delete existing for this date first to keep it simple
        await supabase.from('attendance').delete().eq('date', date)

        const { error } = await supabase.from('attendance').insert(records)

        if (error) {
            setMessage('Error saving attendance')
        } else {
            setMessage('Attendance saved successfully')
        }
        setSaving(false)
    }

    const generateInsights = async () => {
        setGeneratingInsights(true)
        try {
            // Prepare data for AI
            const attendanceSummary = students.map(s => {
                const status = attendance[s.id] || 'present'
                return `${s.full_name}: ${status}`
            }).join('\n')

            const prompt = `Analyze the following attendance data for today (${date}) and provide brief insights. Identify any patterns if possible (e.g., who is late/absent). Keep it professional and concise.\n\nData:\n${attendanceSummary}`

            const { generateContent } = await import('@/lib/ai/gemini')
            const result = await generateContent(prompt)
            setInsights(result)
        } catch (error) {
            console.error('Error generating insights:', error)
            setMessage('Error generating insights')
        } finally {
            setGeneratingInsights(false)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-white">Attendance</h2>
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                        />
                    </div>
                    <button
                        onClick={generateInsights}
                        disabled={generatingInsights}
                        className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
                    >
                        {generatingInsights ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                        AI Insights
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-xl font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
                    >
                        {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                        Save
                    </button>
                </div>
            </div>

            {insights && (
                <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-6">
                    <h3 className="text-purple-400 font-bold mb-2 flex items-center gap-2">
                        <Sparkles className="h-5 w-5" />
                        AI Analysis
                    </h3>
                    <p className="text-gray-300 whitespace-pre-line">{insights}</p>
                </div>
            )}

            {message && (
                <div className={`p-4 rounded-xl ${message.includes('Error') ? 'bg-red-500/20 text-red-200' : 'bg-green-500/20 text-green-200'}`}>
                    {message}
                </div>
            )}

            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
            ) : (
                <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-white/5 border-b border-white/10">
                                <th className="p-4 text-gray-400 font-medium">Student</th>
                                <th className="p-4 text-gray-400 font-medium text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {students.map((student) => (
                                <tr key={student.id} className="hover:bg-white/5 transition-colors">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white font-bold">
                                                {student.avatar_url ? (
                                                    <img src={student.avatar_url} alt={student.full_name} className="h-full w-full rounded-full object-cover" />
                                                ) : (
                                                    student.full_name?.[0]
                                                )}
                                            </div>
                                            <span className="font-medium text-white">{student.full_name}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex justify-center gap-4">
                                            <button
                                                onClick={() => setAttendance(prev => ({ ...prev, [student.id]: 'present' }))}
                                                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${attendance[student.id] === 'present'
                                                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                                                        : 'text-gray-500 hover:bg-white/5'
                                                    }`}
                                            >
                                                <CheckCircle className="h-5 w-5" />
                                                Present
                                            </button>
                                            <button
                                                onClick={() => setAttendance(prev => ({ ...prev, [student.id]: 'absent' }))}
                                                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${attendance[student.id] === 'absent'
                                                        ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                                                        : 'text-gray-500 hover:bg-white/5'
                                                    }`}
                                            >
                                                <XCircle className="h-5 w-5" />
                                                Absent
                                            </button>
                                            <button
                                                onClick={() => setAttendance(prev => ({ ...prev, [student.id]: 'late' }))}
                                                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${attendance[student.id] === 'late'
                                                        ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50'
                                                        : 'text-gray-500 hover:bg-white/5'
                                                    }`}
                                            >
                                                <Clock className="h-5 w-5" />
                                                Late
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}
