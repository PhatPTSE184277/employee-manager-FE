import { useState } from "react";
import PropTypes from "prop-types";
import api from "../../../config/axios";
import { toast } from "react-toastify";
import { IoCloseOutline, IoChevronDown, IoCalendar } from "react-icons/io5";
import CustomSelect from "../../CustomSelect";
import CustomDatePicker from "../../CustomDatePicker";

function OwnerEditTaskForm({ task, employees, onClose }) {
    const formatDueDateForInput = (dueDate) => {
        if (!dueDate) return "";

        let date;
        if (typeof dueDate === 'number') {
            date = new Date(dueDate);
        } else if (typeof dueDate === 'string') {
            date = new Date(dueDate);
        } else {
            return "";
        }

        return date.toISOString().split('T')[0];
    };

    const [formData, setFormData] = useState({
        title: task.title || "",
        description: task.description || "",
        assignedTo: task.assignedTo || "",
        dueDate: formatDueDateForInput(task.dueDate),
        priority: task.priority || "medium",
        status: task.status || "pending",
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSelectChange = (name, value) => {
        setFormData({ ...formData, [name]: value });
    };

    const handleDateChange = (value) => {
        setFormData({ ...formData, dueDate: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title || !formData.assignedTo || !formData.dueDate) {
            toast.error("Please fill in all required fields");
            return;
        }

        try {
            setLoading(true);
            const payload = {
                title: formData.title.trim(),
                description: formData.description.trim(),
                assignedTo: formData.assignedTo,
                dueDate: formData.dueDate,
                priority: formData.priority,
                status: formData.status,
            };

            await api.put(`/owner/tasks/${task.id}`, payload);
            toast.success("Task updated successfully!");
            onClose();
        } catch (error) {
            console.error("Error updating task:", error);
            toast.error(error.response?.data?.error || "Failed to update task");
        } finally {
            setLoading(false);
        }
    };

    const employeeOptions = employees.map(employee => ({
        value: employee.id,
        label: `${employee.name} (${employee.email})`
    }));

    const priorityOptions = [
        { value: 'low', label: 'Low Priority' },
        { value: 'medium', label: 'Medium Priority' },
        { value: 'high', label: 'High Priority' }
    ];

    const statusOptions = [
        { value: 'pending', label: 'Pending' },
        { value: 'in-progress', label: 'In Progress' },
        { value: 'completed', label: 'Completed' }
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/20 backdrop-blur-sm"
                onClick={onClose}
            ></div>
            <div className="relative w-full max-w-lg glass-card p-6 rounded-xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-white">Edit Task</h2>
                    <button
                        onClick={onClose}
                        className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
                    >
                        <IoCloseOutline size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm text-white/70 mb-1">
                            Title <span className="text-red-400">*</span>
                        </label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            className="input-glass w-full"
                            placeholder="Enter task title"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-white/70 mb-1">Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            className="input-glass w-full"
                            placeholder="Enter task description (optional)"
                            rows="3"
                        ></textarea>
                    </div>

                    <div>
                        <label className="block text-sm text-white/70 mb-1">
                            Assign To <span className="text-red-400">*</span>
                        </label>
                        <CustomSelect
                            value={formData.assignedTo}
                            onChange={(value) => handleSelectChange('assignedTo', value)}
                            options={employeeOptions}
                            placeholder="Select an employee"
                            showIcon={false}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-white/70 mb-1">
                                Due Date <span className="text-red-400">*</span>
                            </label>
                            <CustomDatePicker
                                value={formData.dueDate}
                                onChange={handleDateChange}
                                placeholder="Select due date"
                                showIcon={false}
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-white/70 mb-1">Priority</label>
                            <CustomSelect
                                value={formData.priority}
                                onChange={(value) => handleSelectChange('priority', value)}
                                options={priorityOptions}
                                placeholder="Select priority"
                                showIcon={false}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm text-white/70 mb-1">Status</label>
                        <CustomSelect
                            value={formData.status}
                            onChange={(value) => handleSelectChange('status', value)}
                            options={statusOptions}
                            placeholder="Select status"
                            showIcon={false}
                        />
                    </div>

                    <div className="flex justify-end gap-4 pt-4 border-t border-white/20">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-colors"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={loading}
                        >
                            {loading ? "Updating..." : "Update Task"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

OwnerEditTaskForm.propTypes = {
    task: PropTypes.shape({
        id: PropTypes.string.isRequired,
        title: PropTypes.string.isRequired,
        description: PropTypes.string,
        assignedTo: PropTypes.string.isRequired,
        dueDate: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
        priority: PropTypes.string,
        status: PropTypes.string,
    }).isRequired,
    employees: PropTypes.array.isRequired,
    onClose: PropTypes.func.isRequired,
};

export default OwnerEditTaskForm;