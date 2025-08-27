import EmployeeNavbar from "../../components/employee/EmployeeNavbar";

const EmployeeProfileLayout = ({ children }) => {
    return (
        <div className="flex flex-col h-screen">
            <div className="sticky top-0 z-50 w-full">
                <EmployeeNavbar />
            </div>
            <div className="flex flex-1 min-h-0">
                <div className="flex-1 overflow-y-auto bg-gradient-to-br from-dark-900 via-purple-900/20 to-pink-900/20 min-h-0">
                    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmployeeProfileLayout;