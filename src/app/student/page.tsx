export default function StudentDashboard() {
    return (
        <div className="p-8">
            <h2 className="text-3xl font-bold mb-6">My Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-medium text-gray-400 mb-2">Upcoming Assignments</h3>
                    <div className="space-y-4">
                        <div className="p-4 bg-black/20 rounded-lg border border-white/5">
                            <h4 className="font-medium">Data Structures Project</h4>
                            <p className="text-sm text-gray-400">Due: Tomorrow</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-medium text-gray-400 mb-2">Recent Attendance</h3>
                    <div className="flex items-center gap-2 text-emerald-400">
                        <div className="h-3 w-3 rounded-full bg-emerald-500"></div>
                        <span>Present today</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
