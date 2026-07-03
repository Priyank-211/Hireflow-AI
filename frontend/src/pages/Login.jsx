import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { loginUser } from "../services/authService";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const response = await loginUser({
        email,
        password,
      });

      sessionStorage.setItem("token", response.data.token);

      console.log(response.data);

      navigate("/");
    } catch (error) {
      console.log(error.response?.data);

      alert(error.response?.data?.message || "Login Failed");
    }
  };

  return (
    <div className="min-h-screen bg-cyan-700 flex items-center justify-center">
      <div className="bg-gray-100 w-105 p-10 rounded-lg shadow-lg">
        <h1 className="text-4xl font-medium text-center text-gray-700 mb-10">
          Login
        </h1>

        {/* Email */}
        <div className="mb-6">
          <label className="block text-gray-700 mb-2">Email:</label>

          <input
            type="email"
            placeholder="Enter email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-cyan-700"
          />
        </div>

        {/* Password */}
        <div className="mb-3">
          <label className="block text-gray-700 mb-2">Password:</label>

          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-cyan-700"
          />
        </div>

        {/* Show Password */}
        <div className="flex items-center mb-6">
          <input type="checkbox" id="show" className="mr-2" />

          <label htmlFor="show" className="text-gray-600 text-sm">
            Show Password
          </label>
        </div>

        {/* Login Button */}
        <button
          onClick={handleLogin}
          className="w-full bg-cyan-700 text-white py-3 font-semibold cursor-pointer hover:bg-cyan-800 transition duration-300"
        >
          SIGN IN
        </button>

        {/* Links */}
        <div className="text-center mt-8 text-sm text-gray-600">
          <p className="mb-2">
            Forgot{" "}
            <span className="text-cyan-700 cursor-pointer hover:underline">
              Username / Password?
            </span>
          </p>

          <p>
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="text-cyan-700 hover:underline cursor-pointer"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
