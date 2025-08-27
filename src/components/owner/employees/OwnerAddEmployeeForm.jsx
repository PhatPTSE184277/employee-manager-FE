import { useState } from "react";
import PropTypes from "prop-types";
import api from "../../../config/axios";
import { toast } from "react-toastify";
import { IoCloseOutline } from "react-icons/io5";

function OwnerAddEmployeeForm({ onClose }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phoneNumber: "",
        address: "",
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name || !formData.email || !formData.phoneNumber) {
            toast.error("Please fill in all required fields");
            return;
        }

        try {
            setLoading(true);
            const payload = {
                name: formData.name.trim(),
                email: formData.email.trim(),
                phoneNumber: formData.phoneNumber.trim(),
                address: formData.address.trim(),
                role: "employee"
            };

            const response = await api.post("/owner/employees", payload);
            if (response) {
                toast.success("Employee created successfully! Email sent to employee.");
                onClose();
            }

        } catch (error) {
            console.error("Error creating employee:", error);
            toast.error(error.response?.data?.error || "Failed to create employee");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/20 backdrop-blur-sm"
                onClick={onClose}
            ></div>
            <div className="relative w-full max-w-lg glass-card p-6 rounded-xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-white">Add New Employee</h2>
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
                            Name <span className="text-red-400">*</span>
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="input-glass w-full"
                            placeholder="Enter employee name"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-white/70 mb-1">
                            Email <span className="text-red-400">*</span>
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="input-glass w-full"
                            placeholder="Enter email address"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-white/70 mb-1">
                            Phone Number <span className="text-red-400">*</span>
                        </label>
                        <input
                            type="tel"
                            name="phoneNumber"
                            value={formData.phoneNumber}
                            onChange={handleChange}
                            className="input-glass w-full"
                            placeholder="Enter phone number"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm text-white/70 mb-1">Address</label>
                        <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            className="input-glass w-full"
                            placeholder="Enter address (optional)"
                            rows="3"
                        ></textarea>
                    </div>

                    <div className="flex justify-end gap-4 pt-4">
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
                            {loading ? "Creating..." : "Create Employee"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

OwnerAddEmployeeForm.propTypes = {
    onClose: PropTypes.func.isRequired,
};

export default OwnerAddEmployeeForm;