import { useEffect, useState } from "react";
import { IoAddCircleOutline, IoTrashOutline, IoPencilOutline, IoEyeOutline } from "react-icons/io5";
import OwnerAddEmployeeForm from "../../../components/owner/employees/OwnerAddEmployeeForm";
import OwnerEditEmployeeForm from "../../../components/owner/employees/OwnerEditEmployeeForm";
import OwnerViewEmployeeModal from "../../../components/owner/employees/OwnerViewEmployeeModal";
import api from "../../../config/axios";
import { toast } from "react-toastify";
import OwnerLayout from "../../../layouts/owner/OwnerLayout";

function OwnerEmployeePage() {
    const [employees, setEmployees] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [employeeToDelete, setEmployeeToDelete] = useState(null);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState({
        page: 1,
        pageSize: 10,
        total: 0
    });

    const fetchEmployees = async (page = 1, pageSize = 10) => {
        try {
            setLoading(true);
            const response = await api.get(`/owner/employees?page=${page}&pageSize=${pageSize}`);

            if (response.data) {
                setEmployees(response.data.data || []);
                setPagination({
                    page: response.data.page || 1,
                    pageSize: response.data.pageSize || 10,
                    total: response.data.total || 0
                });
            }
        } catch (error) {
            console.error("Error fetching employees:", error);
            toast.error("Failed to fetch employees");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const handleView = (employee) => {
        setSelectedEmployee(employee);
        setIsViewModalOpen(true);
    };

    const handleEdit = (employee) => {
        setSelectedEmployee(employee);
        setIsFormOpen(true);
    };

    const handleOpenDeleteModal = (employee) => {
        setEmployeeToDelete(employee);
        setIsDeleteModalOpen(true);
    };

    const handleCloseDeleteModal = () => {
        setIsDeleteModalOpen(false);
        setEmployeeToDelete(null);
    };

    const handleConfirmDelete = async () => {
        try {
            await api.delete(`/owner/employees/${employeeToDelete.id}`);
            fetchEmployees(pagination.page, pagination.pageSize);
            toast.success("Employee deleted successfully!");
            handleCloseDeleteModal();
        } catch (error) {
            console.error("Error deleting employee:", error);
            toast.error(error.response?.data?.error || "Failed to delete employee");
        }
    };

    const handleAddNew = () => {
        setSelectedEmployee(null);
        setIsFormOpen(true);
    };

    const handleCloseForm = () => {
        setIsFormOpen(false);
        setSelectedEmployee(null);
        fetchEmployees(pagination.page, pagination.pageSize);
    };

    const handleCloseViewModal = () => {
        setIsViewModalOpen(false);
        setSelectedEmployee(null);
    };

    const handlePageChange = (newPage) => {
        fetchEmployees(newPage, pagination.pageSize);
    };

    const formatDate = (timestamp) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getStatusColor = (isVerified, isAccountSetup) => {
        if (isVerified && isAccountSetup) return "text-green-400";
        if (isAccountSetup) return "text-yellow-400";
        return "text-red-400";
    };

    const getStatusText = (isVerified, isAccountSetup) => {
        if (isVerified && isAccountSetup) return "Active";
        if (isAccountSetup) return "Setup Complete";
        return "Pending Setup";
    };

    return (
        <OwnerLayout>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-white">Employee Management</h1>
                    <button
                        onClick={handleAddNew}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl hover:scale-105 transition-all duration-300"
                    >
                        <IoAddCircleOutline />
                        Add Employee
                    </button>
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
                                            <th className="text-left py-3 px-2">Name</th>
                                            <th className="text-left py-3 px-2">Email</th>
                                            <th className="text-left py-3 px-2">Phone</th>
                                            <th className="text-left py-3 px-2">Status</th>
                                            <th className="text-left py-3 px-2">Created</th>
                                            <th className="text-left py-3 px-2">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {Array.isArray(employees) && employees.length > 0 ? (
                                            employees.map((employee) => (
                                                <tr key={employee.id} className="border-b border-white/10 hover:bg-white/5">
                                                    <td className="py-3 px-2 font-medium">{employee.name}</td>
                                                    <td className="py-3 px-2 text-white/70">{employee.email}</td>
                                                    <td className="py-3 px-2 text-white/70">{employee.phoneNumber}</td>
                                                    <td className={`py-3 px-2 font-bold ${getStatusColor(employee.isVerified, employee.isAccountSetup)}`}>
                                                        {getStatusText(employee.isVerified, employee.isAccountSetup)}
                                                    </td>
                                                    <td className="py-3 px-2 text-white/70">
                                                        {formatDate(employee.createdAt)}
                                                    </td>
                                                    <td className="py-3 px-2">
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => handleView(employee)}
                                                                className="text-blue-400 hover:text-blue-300 p-1 rounded transition-colors"
                                                                title="View Details"
                                                            >
                                                                <IoEyeOutline />
                                                            </button>
                                                            <button
                                                                onClick={() => handleEdit(employee)}
                                                                className="text-green-400 hover:text-green-300 p-1 rounded transition-colors"
                                                                title="Edit Employee"
                                                            >
                                                                <IoPencilOutline />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenDeleteModal(employee)}
                                                                className="text-red-400 hover:text-red-300 p-1 rounded transition-colors"
                                                                title="Delete Employee"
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
                                                    No employees found.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {pagination.total > pagination.pageSize && (
                                <div className="flex justify-between items-center mt-6 pt-4 border-t border-white/20">
                                    <span className="text-white/70 text-sm">
                                        Showing {((pagination.page - 1) * pagination.pageSize) + 1} to {Math.min(pagination.page * pagination.pageSize, pagination.total)} of {pagination.total} employees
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
                selectedEmployee ? (
                    <OwnerEditEmployeeForm
                        employee={selectedEmployee}
                        onClose={handleCloseForm}
                    />
                ) : (
                    <OwnerAddEmployeeForm
                        onClose={handleCloseForm}
                    />
                )
            )}

            {isViewModalOpen && selectedEmployee && (
                <OwnerViewEmployeeModal
                    employee={selectedEmployee}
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
                            Are you sure you want to delete employee &quot;
                            {employeeToDelete?.name}&quot;? This action cannot be undone.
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

export default OwnerEmployeePage;