'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Loader2, Search, User } from 'lucide-react'

type Profile = {
    id: string
    full_name: string
    username: string
    avatar_url: string
    role: string
}

export default function StudentsPage() {
    const [students, setStudents] = useState<Profile[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const supabase = createClient()

    useEffect(() => {
        const fetchStudents = async () => {
            const { data } = await supabase
                .from('profiles')
                .select('*')
                .eq('role', 'student')

            if (data) {
                setStudents(data)
            }
            setLoading(false)
        }

        fetchStudents()
    }, [supabase])

    const filteredStudents = students.filter(student =>
        student.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.username?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-white">Students</h2>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <input
                        type="text"
                        placeholder="Search students..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 w-64"
                    />
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredStudents.map((student) => (
                        <div key={student.id} className="bg-white/5 border border-white/10 rounded-xl p-6 flex items-center gap-4 hover:bg-white/10 transition-colors">
                            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white font-bold text-lg">
                                {student.avatar_url ? (
                                    <img src={student.avatar_url} alt={student.full_name} className="h-full w-full rounded-full object-cover" />
                                ) : (
                                    student.full_name?.[0] || <User className="h-6 w-6" />
                                )}
                            </div>
                            <div>
                                <h3 className="font-semibold text-white">{student.full_name || 'Unnamed Student'}</h3>
                                <p className="text-sm text-gray-400">@{student.username || 'username'}</p>
                            </div>
                        </div>
                    ))}

                    {filteredStudents.length === 0 && (
                        <div className="col-span-full text-center py-12 text-gray-400">
                            No students found.
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
