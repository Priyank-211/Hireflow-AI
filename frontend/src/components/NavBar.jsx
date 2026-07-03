import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProfile } from '../services/authService';

const NavBar = () => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [user, setUser] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        const token = sessionStorage.getItem("token");
        if (token) {
            setIsLoggedIn(true);
            const fetchUserProfile = async () => {
                try {
                    const response = await getProfile(token);
                    setUser(response.data);
                } catch (error) {
                    console.error("NavBar profile fetch error:", error);
                }
            };
            fetchUserProfile();
        } else {
            setIsLoggedIn(false);
        }
    }, []);

    const navLinks = isLoggedIn
        ? (user?.role === 'candidate'
            ? [
                { name: 'Home', path: '/' },
                { name: 'Browse Jobs', path: '/browse-jobs' },
                { name: 'My Applications', path: '/my-applications' },
              ]
            : [
                { name: 'Home', path: '/' },
                { name: 'Job Posting', path: '/job-posting' },
                { name: 'Candidates', path: '/candidates' },
                { name: 'Analytics', path: '/analytics' },
              ]
          )
        : [
            { name: 'Home', path: '/' },
            { name: 'Job Posting', path: '/job-posting' },
            { name: 'Candidates', path: '/candidates' },
            { name: 'Analytics', path: '/analytics' },
            { name: 'Browse Jobs', path: '/browse-jobs' },
            { name: 'My Applications', path: '/my-applications' },
          ];

    const handleLogout = () => {
        sessionStorage.removeItem("token");
        setUser(null);
        setIsLoggedIn(false);
        navigate("/login");
    };

    return (
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
            <div className="w-full px-6">
                <div className="flex justify-between h-16">

                    {/* Logo Section */}
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center space-x-2">
                            <svg className="w-10 h-10 shrink-0" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                                {/* Left Leg of H */}
                                <path d="M60 40C60 38.8954 60.8954 38 62 38H90C91.1046 38 92 38.8954 92 40V124C92 125.105 91.1046 126 90 126H62C60.8954 126 60 125.105 60 124V40Z" fill="#00205b" />
                                
                                {/* Right Leg of H */}
                                <path d="M132 40C132 38.8954 132.895 38 134 38H162C163.105 38 164 38.8954 164 40V70C164 71.1046 163.105 72 162 72H134C132.895 72 132 71.1046 132 70V40Z" fill="#007aff" />
                                
                                {/* Swoosh / Arrow */}
                                <path d="M69 116C73 100 97 78 174 54L177 53L170 63L167 64C97 86 78 104 74 118L69 116Z" fill="#007aff" />
                                <path d="M168 51L186 50L177 67L168 51Z" fill="#007aff" />
                                
                                {/* Center Silhouette with Tie */}
                                <circle cx="152" cy="100" r="10" fill="#007aff" />
                                <path d="M136 126C136 116 142 110 152 110C162 110 168 116 168 126H136Z" fill="#007aff" />
                                {/* Tie */}
                                <path d="M150 112L154 112L153 123L151 123Z" fill="#ffffff" />
                                
                                {/* Left Silhouette */}
                                <circle cx="128" cy="106" r="7" fill="#00205b" />
                                <path d="M118 126C118 119.5 122 115 128 115C134 115 138 119.5 138 126H118Z" fill="#00205b" />
                                
                                {/* Right Silhouette */}
                                <circle cx="176" cy="106" r="7" fill="#00205b" />
                                <path d="M166 126C166 119.5 170 115 176 115C182 115 186 119.5 186 126H166Z" fill="#00205b" />
                            </svg>
                            <span className="font-extrabold text-xl text-slate-800 tracking-tight flex items-center">
                                hireflow<span className="text-blue-600">AI</span>
                            </span>
                        </Link>
                    </div>

                    {/* Navigation Links */}
                    <div className="hidden md:flex items-center justify-left space-x-8 ml-auto">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                to={link.path}
                                className="text-base font-semibold text-slate-700 hover:text-blue-600 transition-colors duration-200 py-2 relative group"
                            >
                                {link.name}
                                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-500 transition-all duration-300 group-hover:w-full"></span>
                            </Link>
                        ))}

                        {/* Profile Avatar / Login Button */}
                        {isLoggedIn ? (
                            <div className="flex items-center space-x-4">
                                <Link
                                    to="/profile"
                                    className="w-9 h-9 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center font-bold text-base shadow-sm transition-all duration-200 cursor-pointer shrink-0"
                                    title="View Profile"
                                >
                                    {user ? user.name.charAt(0).toUpperCase() : 'U'}
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="text-sm font-semibold text-rose-600 hover:text-rose-700 transition cursor-pointer"
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-4">
                                <Link to="/login" className="text-sm font-semibold text-slate-700 hover:text-blue-600 transition">
                                    Sign In
                                </Link>
                                <Link to="/signup" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition">
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="flex items-center md:hidden">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="text-slate-500 hover:text-slate-700 p-2 rounded-lg focus:outline-none"
                        >
                            {isOpen ? (
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"></path>
                                </svg>
                            ) : (
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16"></path>
                                </svg>
                            )}
                        </button>
                    </div>

                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="md:hidden bg-white border-t border-slate-100">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                to={link.path}
                                onClick={() => setIsOpen(false)}
                                className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:text-blue-600 hover:bg-slate-50 transition duration-150"
                            >
                                {link.name}
                            </Link>
                        ))}
                        {/* Mobile Profile / Auth Link */}
                        <div className="pt-4 pb-2 border-t border-slate-100 mt-2 px-3">
                            {isLoggedIn ? (
                                <div className="flex items-center justify-between">
                                    <Link
                                        to="/profile"
                                        onClick={() => setIsOpen(false)}
                                        className="flex items-center space-x-3 py-2 hover:bg-slate-50 rounded-lg px-2"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-inner shrink-0">
                                            {user ? user.name.charAt(0).toUpperCase() : 'U'}
                                        </div>
                                        <span className="text-base font-semibold text-slate-700">
                                            {user ? user.name : 'My Profile'}
                                        </span>
                                    </Link>
                                    <button
                                        onClick={() => { setIsOpen(false); handleLogout(); }}
                                        className="text-sm font-semibold text-rose-600 hover:text-rose-700 transition cursor-pointer"
                                    >
                                        Logout
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-col space-y-2 px-2">
                                    <Link
                                        to="/login"
                                        onClick={() => setIsOpen(false)}
                                        className="block text-center py-2 rounded-lg text-base font-semibold text-slate-700 hover:bg-slate-50 transition"
                                    >
                                        Sign In
                                    </Link>
                                    <Link
                                        to="/signup"
                                        onClick={() => setIsOpen(false)}
                                        className="block text-center bg-blue-600 text-white py-2 rounded-lg text-base font-semibold hover:bg-blue-700 transition"
                                    >
                                        Sign Up
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default NavBar;
