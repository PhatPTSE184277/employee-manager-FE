import PropTypes from "prop-types";
import { IoCloseOutline, IoPersonOutline, IoMailOutline, IoCallOutline, IoLocationOutline, IoCalendarOutline, IoCheckmarkCircleOutline, IoTimeOutline } from "react-icons/io5";

function OwnerViewEmployeeModal({ employee, onClose }) {
    const formatDate = (timestamp) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusBadge = (isVerified, isAccountSetup) => {
        if (isVerified && isAccountSetup) {
            return (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm font-medium">
                    <IoCheckmarkCircleOutline />
                    Active
                </span>
            );
        }
        if (isAccountSetup) {
            return (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm font-medium">
                    <IoTimeOutline />
                    Setup Complete
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm font-medium">
                <IoTimeOutline />
                Pending Setup
            </span>
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/20 backdrop-blur-sm"
                onClick={onClose}
            ></div>
            <div className="relative w-full max-w-2xl glass-card p-6 rounded-xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-white">Employee Details</h2>
                    <button
                        onClick={onClose}
                        className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
                    >
                        <IoCloseOutline size={24} />
                    </button>
                </div>

                <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-2xl font-bold">
                            {employee.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                            <h3 className="text-xl font-bold text-white">{employee.name}</h3>
                            <p className="text-white/70">{employee.role || "Employee"}</p>
                            <div className="mt-2">
                                {getStatusBadge(employee.isVerified, employee.isAccountSetup)}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-4">
                            <h4 className="text-lg font-semibold text-white border-b border-white/20 pb-2">
                                Contact Information
                            </h4>

                            <div className="flex items-center gap-3 text-white/70">
                                <IoMailOutline className="text-purple-400" />
                                <div>
                                    <p className="text-xs text-white/50">Email</p>
                                    <p className="text-white">{employee.email}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 text-white/70">
                                <IoCallOutline className="text-purple-400" />
                                <div>
                                    <p className="text-xs text-white/50">Phone Number</p>
                                    <p className="text-white">{employee.phoneNumber}</p>
                                </div>
                            </div>

                            {employee.address && (
                                <div className="flex items-start gap-3 text-white/70">
                                    <IoLocationOutline className="text-purple-400 mt-1" />
                                    <div>
                                        <p className="text-xs text-white/50">Address</p>
                                        <p className="text-white">{employee.address}</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="space-y-4">
                            <h4 className="text-lg font-semibold text-white border-b border-white/20 pb-2">
                                Account Information
                            </h4>

                            <div className="flex items-center gap-3 text-white/70">
                                <IoCalendarOutline className="text-purple-400" />
                                <div>
                                    <p className="text-xs text-white/50">Created At</p>
                                    <p className="text-white">{formatDate(employee.createdAt)}</p>
                                </div>
                            </div>

                            {employee.updatedAt && (
                                <div className="flex items-center gap-3 text-white/70">
                                    <IoCalendarOutline className="text-purple-400" />
                                    <div>
                                        <p className="text-xs text-white/50">Last Updated</p>
                                        <p className="text-white">{formatDate(employee.updatedAt)}</p>
                                    </div>
                                </div>
                            )}

                            {employee.username && (
                                <div className="flex items-center gap-3 text-white/70">
                                    <IoPersonOutline className="text-purple-400" />
                                    <div>
                                        <p className="text-xs text-white/50">Username</p>
                                        <p className="text-white">{employee.username}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-white/5 rounded-lg p-4 space-y-2">
                        <h4 className="text-lg font-semibold text-white mb-3">Account Status</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${employee.isAccountSetup ? 'bg-green-400' : 'bg-red-400'}`}></div>
                                <span className="text-white/70">Account Setup: </span>
                                <span className={employee.isAccountSetup ? 'text-green-400' : 'text-red-400'}>
                                    {employee.isAccountSetup ? 'Complete' : 'Pending'}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${employee.isVerified ? 'bg-green-400' : 'bg-red-400'}`}></div>
                                <span className="text-white/70">Verified: </span>
                                <span className={employee.isVerified ? 'text-green-400' : 'text-red-400'}>
                                    {employee.isVerified ? 'Yes' : 'No'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {employee.assignedTasks && (
                        <div className="bg-white/5 rounded-lg p-4">
                            <h4 className="text-lg font-semibold text-white mb-2">Task Summary</h4>
                            <p className="text-white/70">
                                Assigned Tasks: <span className="text-white font-medium">{employee.assignedTasks.length || 0}</span>
                            </p>
                        </div>
                    )}
                </div>

                <div className="flex justify-end pt-6 border-t border-white/20 mt-6">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:scale-105 transition-all duration-300"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

OwnerViewEmployeeModal.propTypes = {
    employee: PropTypes.shape({
        id: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired,
        email: PropTypes.string.isRequired,
        phoneNumber: PropTypes.string.isRequired,
        address: PropTypes.string,
        role: PropTypes.string,
        isVerified: PropTypes.bool,
        isAccountSetup: PropTypes.bool,
        username: PropTypes.string,
        createdAt: PropTypes.number.isRequired,
        updatedAt: PropTypes.number,
        assignedTasks: PropTypes.array,
    }).isRequired,
    onClose: PropTypes.func.isRequired,
};

export default OwnerViewEmployeeModal;