import { useEffect, useState } from "react";
import { IoAddCircleOutline, IoTrashOutline, IoPencilOutline, IoEyeOutline, IoFilterOutline } from "react-icons/io5";
import OwnerAddTaskForm from "../../../components/owner/tasks/OwnerAddTaskForm";
import OwnerEditTaskForm from "../../../components/owner/tasks/OwnerEditTaskForm";
import OwnerViewTaskModal from "../../../components/owner/tasks/OwnerViewTaskModal";
import CustomSelect from "../../../components/CustomSelect";
import api from "../../../config/axios";
import { toast } from "react-toastify";
import OwnerLayout from "../../../layouts/owner/OwnerLayout";

function OwnerTaskPage() {
    const [tasks, setTasks] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [selectedTask, setSelectedTask] = useState(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [taskToDelete, setTaskToDelete] = useState(null);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
        assignedTo: '',
        status: '',
        priority: ''
    });
    const [pagination, setPagination] = useState({
        page: 1,
        pageSize: 10,
        total: 0
    });

    const fetchTasks = async (page = 1, pageSize = 10, currentFilters = filters) => {
        try {
            setLoading(true);
            let url = `/owner/tasks?page=${page}&pageSize=${pageSize}`;

            if (currentFilters.assignedTo) url += `&assignedTo=${currentFilters.assignedTo}`;
            if (currentFilters.status) url += `&status=${currentFilters.status}`;
            if (currentFilters.priority) url += `&priority=${currentFilters.priority}`;

            const response = await api.get(url);

            if (response.data) {
                setTasks(response.data.data || []);
                setPagination({
                    page: response.data.page || 1,
                    pageSize: response.data.pageSize || 10,
                    total: response.data.total || 0
                });
            }
        } catch (error) {
            console.error("Error fetching tasks:", error);
            toast.error("Failed to fetch tasks");
        } finally {
            setLoading(false);
        }
    };

    const fetchEmployees = async () => {
        try {
            const response = await api.get('/owner/employees?pageSize=100');
            if (response.data) {
                setEmployees(response.data.data || []);
            }
        } catch (error) {
            console.error("Error fetching employees:", error);
        }
    };

    useEffect(() => {
        fetchTasks();
        fetchEmployees();
    }, []);

    const handleView = (task) => {
        setSelectedTask(task);
        setIsViewModalOpen(true);
    };

    const handleEdit = (task) => {
        setSelectedTask(task);
        setIsFormOpen(true);
    };

    const handleOpenDeleteModal = (task) => {
        setTaskToDelete(task);
        setIsDeleteModalOpen(true);
    };

    const handleCloseDeleteModal = () => {
        setIsDeleteModalOpen(false);
        setTaskToDelete(null);
    };

    const handleConfirmDelete = async () => {
        try {
            await api.delete(`/owner/tasks/${taskToDelete.id}`);
            fetchTasks(pagination.page, pagination.pageSize);
            toast.success("Task deleted successfully!");
            handleCloseDeleteModal();
        } catch (error) {
            console.error("Error deleting task:", error);
            toast.error(error.response?.data?.error || "Failed to delete task");
        }
    };

    const handleAddNew = () => {
        setSelectedTask(null);
        setIsFormOpen(true);
    };

    const handleCloseForm = () => {
        setIsFormOpen(false);
        setSelectedTask(null);
        fetchTasks(pagination.page, pagination.pageSize);
    };

    const handleCloseViewModal = () => {
        setIsViewModalOpen(false);
        setSelectedTask(null);
    };

    const handlePageChange = (newPage) => {
        fetchTasks(newPage, pagination.pageSize);
    };

    const handleFilterChange = (filterType, value) => {
        const newFilters = { ...filters, [filterType]: value };
        setFilters(newFilters);
        fetchTasks(1, pagination.pageSize, newFilters);
    };

    const handleStatusUpdate = async (taskId, newStatus) => {
        try {
            await api.patch(`/owner/tasks/${taskId}/status`, { status: newStatus });
            fetchTasks(pagination.page, pagination.pageSize);
            toast.success("Task status updated successfully!");
        } catch (error) {
            console.error("Error updating task status:", error);
            toast.error(error.response?.data?.error || "Failed to update task status");
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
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

    const getEmployeeName = (employeeId) => {
        const employee = employees.find(emp => emp.id === employeeId);
        return employee ? employee.name : 'Unknown Employee';
    };

    const employeeFilterOptions = [
        { value: '', label: 'All Employees' },
        ...employees.map(emp => ({
            value: emp.id,
            label: emp.name
        }))
    ];

    const statusFilterOptions = [
        { value: '', label: 'All Status' },
        { value: 'pending', label: 'Pending' },
        { value: 'in-progress', label: 'In Progress' },
        { value: 'completed', label: 'Completed' }
    ];

    const priorityFilterOptions = [
        { value: '', label: 'All Priority' },
        { value: 'low', label: 'Low' },
        { value: 'medium', label: 'Medium' },
        { value: 'high', label: 'High' }
    ];

    return (
        <OwnerLayout>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-white">Task Management</h1>
                    <button
                        onClick={handleAddNew}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl hover:scale-105 transition-all duration-300"
                    >
                        <IoAddCircleOutline />
                        Add Task
                    </button>
                </div>

                <div className="glass-card p-4 rounded-xl mb-6 relative overflow-visible z-50">
                    <div className="flex items-center gap-2 mb-4">
                        <IoFilterOutline className="text-white/70" />
                        <h3 className="text-white font-medium">Filters</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative">
                        <div className="relative z-50">
                            <label className="block text-sm text-white/70 mb-1">Assigned To</label>
                            <CustomSelect
                                value={filters.assignedTo}
                                onChange={(value) => handleFilterChange('assignedTo', value)}
                                options={employeeFilterOptions}
                                placeholder="All Employees"
                                showIcon={false}
                            />
                        </div>
                        <div className="relative z-40">
                            <label className="block text-sm text-white/70 mb-1">Status</label>
                            <CustomSelect
                                value={filters.status}
                                onChange={(value) => handleFilterChange('status', value)}
                                options={statusFilterOptions}
                                placeholder="All Status"
                                showIcon={false}
                            />
                        </div>
                        <div className="relative z-30">
                            <label className="block text-sm text-white/70 mb-1">Priority</label>
                            <CustomSelect
                                value={filters.priority}
                                onChange={(value) => handleFilterChange('priority', value)}
                                options={priorityFilterOptions}
                                placeholder="All Priority"
                                showIcon={false}
                            />
                        </div>
                    </div>
                </div>

                <div className="glass-card p-6 rounded-xl relative z-10">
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
                                            <th className="text-left py-3 px-2">Title</th>
                                            <th className="text-left py-3 px-2">Assigned To</th>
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
                                                            <p className="font-medium">{task.title}</p>
                                                            {task.description && (
                                                                <p className="text-sm text-white/60 truncate max-w-xs">
                                                                    {task.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-2 text-white/70">
                                                        {getEmployeeName(task.assignedTo)}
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
                                                            <option value="pending">Pending</option>
                                                            <option value="in-progress">In Progress</option>
                                                            <option value="completed">Completed</option>
                                                        </select>
                                                    </td>
                                                    <td className="py-3 px-2 text-white/70">
                                                        {formatDate(task.dueDate)}
                                                    </td>
                                                    <td className="py-3 px-2">
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => handleView(task)}
                                                                className="text-blue-400 hover:text-blue-300 p-1 rounded transition-colors"
                                                                title="View Details"
                                                            >
                                                                <IoEyeOutline />
                                                            </button>
                                                            <button
                                                                onClick={() => handleEdit(task)}
                                                                className="text-green-400 hover:text-green-300 p-1 rounded transition-colors"
                                                                title="Edit Task"
                                                            >
                                                                <IoPencilOutline />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenDeleteModal(task)}
                                                                className="text-red-400 hover:text-red-300 p-1 rounded transition-colors"
                                                                title="Delete Task"
                                                            >
                                                                <IoTrashOutline />
                                                            </button>
                                                        </div>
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


                            {pagination.total > pagination.pageSize && (
                                <div className="flex justify-between items-center mt-6 pt-4 border-t border-white/20">
                                    <span className="text-white/70 text-sm">
                                        Showing {((pagination.page - 1) * pagination.pageSize) + 1} to {Math.min(pagination.page * pagination.pageSize, pagination.total)} of {pagination.total} tasks
                                    </span>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handlePageChange(pagination.page - 1)}
                                            disabled={pagination.page <= 1}
                                            className="px-3 py-1 bg-white/10 text-white rounded-lg hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Previous
                                        </button>
                                        <span className="px-3 py-1 text-white">
                                            Page {pagination.page} of {Math.ceil(pagination.total / pagination.pageSize)}
                                        </span>
                                        <button
                                            onClick={() => handlePageChange(pagination.page + 1)}
                                            disabled={pagination.page >= Math.ceil(pagination.total / pagination.pageSize)}
                                            className="px-3 py-1 bg-white/10 text-white rounded-lg hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {isFormOpen && (
                selectedTask ? (
                    <OwnerEditTaskForm
                        task={selectedTask}
                        employees={employees}
                        onClose={handleCloseForm}
                    />
                ) : (
                    <OwnerAddTaskForm
                        employees={employees}
                        onClose={handleCloseForm}
                    />
                )
            )}

            {isViewModalOpen && selectedTask && (
                <OwnerViewTaskModal
                    task={selectedTask}
                    employees={employees}
                    onClose={handleCloseViewModal}
                />
            )}

            {isDeleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
                        onClick={handleCloseDeleteModal}
                    ></div>
                    <div className="relative w-full max-w-md glass-card p-6 rounded-xl">
                        <h2 className="text-xl font-bold text-white mb-4">Confirm Delete</h2>
                        <p className="text-white/70 mb-6">
                            Are you sure you want to delete task &quot;
                            {taskToDelete?.title}&quot;? This action cannot be undone.
                        </p>
                        <div className="flex justify-end gap-4">
                            <button
                                onClick={handleCloseDeleteModal}
                                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-400 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-400 transition-colors"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </OwnerLayout>
    );
}

export default OwnerTaskPage;