import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

function LoginChoice() {
    return (
        <>
            <Navbar />
            <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-float"></div>
                    <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
                </div>

                <div className="max-w-2xl w-full space-y-8 relative z-10">
                    <div className="text-center animate-fade-in">
                        <h2 className="text-5xl font-bold gradient-text mb-4">Welcome! 👋</h2>
                        <p className="text-white/70 text-xl">Choose your login type</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-slide-up">
                        <Link to="/owner/login" className="group">
                            <div className="glass-card p-8 text-center hover:scale-105 transition-all duration-300 glow-effect group-hover:shadow-purple-500/20">
                                <div className="text-6xl mb-4">👑</div>
                                <h3 className="text-2xl font-bold text-white mb-2">Owner</h3>
                                <p className="text-white/70 mb-4">
                                    Manage employees and tasks
                                </p>
                                <div className="gradient-button inline-flex">
                                    Login as Owner
                                </div>
                            </div>
                        </Link>

                        <Link to="/employee/login" className="group">
                            <div className="glass-card p-8 text-center hover:scale-105 transition-all duration-300 glow-effect group-hover:shadow-blue-500/20">
                                <div className="text-6xl mb-4">👨‍💼</div>
                                <h3 className="text-2xl font-bold text-white mb-2">Employee</h3>
                                <p className="text-white/70 mb-4">
                                    Access your tasks and profile
                                </p>
                                <div className="gradient-button inline-flex">
                                    Login as Employee
                                </div>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}

export default LoginChoice;