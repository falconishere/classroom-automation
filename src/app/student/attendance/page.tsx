'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Loader2, CheckCircle, XCircle, Clock, Calendar } from 'lucide-react'

type AttendanceRecord = {
    id: string
    date: string
    status: 'present' | 'absent' | 'late'
}

export default function StudentAttendancePage() {
    const [records, setRecords] = useState<AttendanceRecord[]>([])
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        const fetchAttendance = async () => {
            const { data: { user } } = await supabase.auth.getUser()

            if (user) {
                const { data } = await supabase
                    .from('attendance')
                    .select('*')
                    .eq('student_id', user.id)
                    .order('date', { ascending: false })

                if (data) {
                    setRecords(data)
                }
            }
            setLoading(false)
        }

        fetchAttendance()
    }, [supabase])

    const stats = {
        total: records.length,
        present: records.filter(r => r.status === 'present').length,
        absent: records.filter(r => r.status === 'absent').length,
        late: records.filter(r => r.status === 'late').length,
    }

    const attendancePercentage = stats.total > 0
        ? Math.round(((stats.present + (stats.late * 0.5)) / stats.total) * 100)
        : 100

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white">My Attendance</h2>

            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
                </div>
            ) : (
                <>
                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                            <h3 className="text-gray-400 font-medium mb-2">Attendance Rate</h3>
                            <p className={`text-4xl font-bold ${attendancePercentage >= 75 ? 'text-emerald-400' : 'text-red-400'
                                }`}>
                                {attendancePercentage}%
                            </p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                            <h3 className="text-gray-400 font-medium mb-2">Total Classes</h3>
                            <p className="text-4xl font-bold text-white">{stats.total}</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                            <h3 className="text-gray-400 font-medium mb-2">Present</h3>
                            <p className="text-4xl font-bold text-emerald-400">{stats.present}</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                            <h3 className="text-gray-400 font-medium mb-2">Absent</h3>
                            <p className="text-4xl font-bold text-red-400">{stats.absent}</p>
                        </div>
                    </div>

                    {/* History List */}
                    <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                        <div className="p-4 border-b border-white/10">
                            <h3 className="font-semibold text-white">Attendance History</h3>
                        </div>
                        <div className="divide-y divide-white/5">
                            {records.map((record) => (
                                <div key={record.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-lg bg-white/5 flex items-center justify-center text-gray-400">
                                            <Calendar className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-white">{new Date(record.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                            <p className="text-sm text-gray-400">Regular Session</p>
                                        </div>
                                    </div>
                                    <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${record.status === 'present' ? 'bg-emerald-500/20 text-emerald-400' :
                                            record.status === 'absent' ? 'bg-red-500/20 text-red-400' :
                                                'bg-yellow-500/20 text-yellow-400'
                                        }`}>
                                        {record.status === 'present' && <CheckCircle className="h-4 w-4" />}
                                        {record.status === 'absent' && <XCircle className="h-4 w-4" />}
                                        {record.status === 'late' && <Clock className="h-4 w-4" />}
                                        <span className="capitalize">{record.status}</span>
                                    </div>
                                </div>
                            ))}

                            {records.length === 0 && (
                                <div className="p-8 text-center text-gray-400">
                                    No attendance records found.
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}
