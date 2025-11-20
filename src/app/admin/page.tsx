export default function AdminDashboard() {
    return (
        <div className="p-8">
            <h2 className="text-3xl font-bold mb-6">Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-medium text-gray-400 mb-2">Total Students</h3>
                    <p className="text-4xl font-bold">24</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-medium text-gray-400 mb-2">Assignments Active</h3>
                    <p className="text-4xl font-bold">3</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-medium text-gray-400 mb-2">Average Attendance</h3>
                    <p className="text-4xl font-bold">85%</p>
                </div>
            </div>
        </div>
    )
}
