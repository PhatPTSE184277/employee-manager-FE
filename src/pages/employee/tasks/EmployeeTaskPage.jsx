import { useEffect, useState } from "react";
import { IoEyeOutline, IoFilterOutline, IoStatsChartOutline, IoTimeOutline, IoCheckmarkCircleOutline, IoWarningOutline } from "react-icons/io5";
import EmployeeViewTaskModal from "../../../components/employee/tasks/EmployeeViewTaskModal";
import api from "../../../config/axios";
import { toast } from "react-toastify";
import EmployeeLayout from "../../../layouts/employee/EmployeeLayout";

function EmployeeTaskPage() {
    const [tasks, setTasks] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        inProgress: 0,
        completed: 0,
        overdue: 0
    });
    const [selectedTask, setSelectedTask] = useState(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
        status: ''
    });

    const fetchTasks = async (status = '') => {
        try {
            setLoading(true);
            let url = '/employee/tasks';
            if (status) url += `?status=${status}`;

            const response = await api.get(url);
            if (response.data) {
                setTasks(response.data.tasks || []);
            }
        } catch (error) {
            console.error("Error fetching tasks:", error);
            toast.error("Failed to fetch tasks");
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await api.get('/employee/tasks/stats');
            if (response.data) {
                setStats(response.data);
            }
        } catch (error) {
            console.error("Error fetching stats:", error);
        }
    };

    useEffect(() => {
        fetchTasks();
        fetchStats();
    }, []);

    const handleView = (task) => {
        setSelectedTask(task);
        setIsViewModalOpen(true);
    };

    const handleCloseViewModal = () => {
        setIsViewModalOpen(false);
        setSelectedTask(null);
    };

    const handleStatusUpdate = async (taskId, newStatus) => {
        try {
            await api.patch(`/employee/tasks/${taskId}/status`, { status: newStatus });
            fetchTasks(filters.status);
            fetchStats();
            toast.success("Task status updated successfully!");
        } catch (error) {
            console.error("Error updating task status:", error);
            toast.error(error.response?.data?.error || "Failed to update task status");
        }
    };

    const handleFilterChange = (status) => {
        setFilters({ status });
        fetchTasks(status);
    };

    const formatDate = (timestamp) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'text-red-400 bg-red-500/20';
            case 'medium': return 'text-yellow-400 bg-yellow-500/20';
            case 'low': return 'text-green-400 bg-green-500/20';
            default: return 'text-gray-400 bg-gray-500/20';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'text-green-400 bg-green-500/20';
            case 'in-progress': return 'text-blue-400 bg-blue-500/20';
            case 'pending': return 'text-orange-400 bg-orange-500/20';
            default: return 'text-gray-400 bg-gray-500/20';
        }
    };

    const isOverdue = (dueDate, status) => {
        return dueDate < Date.now() && status !== 'completed';
    };

    const getStatusOptions = (currentStatus) => {
        const statusOptions = {
            pending: ['in-progress'],
            'in-progress': ['completed', 'pending'],
            completed: ['in-progress']
        };
        return statusOptions[currentStatus] || [];
    };

    return (
        <EmployeeLayout>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-white">My Tasks</h1>
                    <div className="flex items-center gap-2 text-white/70">
                        <IoStatsChartOutline />
                        <span className="text-sm font-medium">Total: {stats.total}</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                    <div className="glass-card p-4 rounded-xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-white/70 text-sm">Total</p>
                                <p className="text-2xl font-bold text-white">{stats.total}</p>
                            </div>
                            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                                <IoStatsChartOutline className="text-blue-400" />
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-4 rounded-xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-white/70 text-sm">Pending</p>
                                <p className="text-2xl font-bold text-orange-400">{stats.pending}</p>
                            </div>
                            <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
                                <IoTimeOutline className="text-orange-400" />
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-4 rounded-xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-white/70 text-sm">In Progress</p>
                                <p className="text-2xl font-bold text-blue-400">{stats.inProgress}</p>
                            </div>
                            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                                <IoTimeOutline className="text-blue-400" />
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-4 rounded-xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-white/70 text-sm">Completed</p>
                                <p className="text-2xl font-bold text-green-400">{stats.completed}</p>
                            </div>
                            <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                                <IoCheckmarkCircleOutline className="text-green-400" />
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-4 rounded-xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-white/70 text-sm">Overdue</p>
                                <p className="text-2xl font-bold text-red-400">{stats.overdue}</p>
                            </div>
                            <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
                                <IoWarningOutline className="text-red-400" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-4 rounded-xl mb-6">
                    <div className="flex items-center gap-2 mb-4">
                        <IoFilterOutline className="text-white/70" />
                        <h3 className="text-white font-medium">Filter Tasks</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => handleFilterChange('')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filters.status === ''
                                    ? 'bg-purple-500/20 text-purple-300'
                                    : 'bg-white/10 text-white/70 hover:bg-white/20'
                                }`}
                        >
                            All Tasks
                        </button>
                        <button
                            onClick={() => handleFilterChange('pending')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filters.status === 'pending'
                                    ? 'bg-orange-500/20 text-orange-300'
                                    : 'bg-white/10 text-white/70 hover:bg-white/20'
                                }`}
                        >
                            Pending ({stats.pending})
                        </button>
                        <button
                            onClick={() => handleFilterChange('in-progress')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filters.status === 'in-progress'
                                    ? 'bg-blue-500/20 text-blue-300'
                                    : 'bg-white/10 text-white/70 hover:bg-white/20'
                                }`}
                        >
                            In Progress ({stats.inProgress})
                        </button>
                        <button
                            onClick={() => handleFilterChange('completed')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filters.status === 'completed'
                                    ? 'bg-green-500/20 text-green-300'
                                    : 'bg-white/10 text-white/70 hover:bg-white/20'
                                }`}
                        >
                            Completed ({stats.completed})
                        </button>
                    </div>
                </div>

                <div className="glass-card p-6 rounded-xl">
                    {loading ? (
                        <div className="flex justify-center items-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400"></div>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full text-white">
                                    <thead>
                                        <tr className="border-b border-white/20">
                                            <th className="text-left py-3 px-2">Task</th>
                                            <th className="text-left py-3 px-2">Assigned By</th>
                                            <th className="text-left py-3 px-2">Priority</th>
                                            <th className="text-left py-3 px-2">Status</th>
                                            <th className="text-left py-3 px-2">Due Date</th>
                                            <th className="text-left py-3 px-2">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {Array.isArray(tasks) && tasks.length > 0 ? (
                                            tasks.map((task) => (
                                                <tr key={task.id} className="border-b border-white/10 hover:bg-white/5">
                                                    <td className="py-3 px-2">
                                                        <div>
                                                            <p className="font-medium flex items-center gap-2">
                                                                {task.title}
                                                                {isOverdue(task.dueDate, task.status) && (
                                                                    <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded-full text-xs font-medium">
                                                                        Overdue
                                                                    </span>
                                                                )}
                                                            </p>
                                                            {task.description && (
                                                                <p className="text-sm text-white/60 truncate max-w-xs">
                                                                    {task.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-2 text-white/70">
                                                        {task.assignedByName || 'Unknown'}
                                                    </td>
                                                    <td className="py-3 px-2">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                                                            {task.priority?.charAt(0).toUpperCase() + task.priority?.slice(1)}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-2">
                                                        <select
                                                            value={task.status}
                                                            onChange={(e) => handleStatusUpdate(task.id, e.target.value)}
                                                            className={`px-2 py-1 rounded-full text-xs font-medium border-none ${getStatusColor(task.status)}`}
                                                        >
                                                            <option value={task.status}>
                                                                {task.status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                                                            </option>
                                                            {getStatusOptions(task.status).map(status => (
                                                                <option key={status} value={status}>
                                                                    {status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </td>
                                                    <td className={`py-3 px-2 ${isOverdue(task.dueDate, task.status) ? 'text-red-400' : 'text-white/70'}`}>
                                                        {formatDate(task.dueDate)}
                                                    </td>
                                                    <td className="py-3 px-2">
                                                        <button
                                                            onClick={() => handleView(task)}
                                                            className="text-blue-400 hover:text-blue-300 p-1 rounded transition-colors"
                                                            title="View Details"
                                                        >
                                                            <IoEyeOutline />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="text-center py-8 text-white/70">
                                                    No tasks found.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {isViewModalOpen && selectedTask && (
                <EmployeeViewTaskModal
                    task={selectedTask}
                    onClose={handleCloseViewModal}
                    onStatusUpdate={handleStatusUpdate}
                />
            )}
        </EmployeeLayout>
    );
}

export default EmployeeTaskPage;