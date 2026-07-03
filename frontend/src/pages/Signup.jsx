import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { registerUser } from "../services/authService";
const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("candidate");

  const navigate = useNavigate();

  const handleSignup = async () => {
    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      const response = await registerUser({
        name,
        email,
        password,
        role,
      });

      console.log(response.data);

      alert("Registration Successful");

      navigate("/login");
    } catch (error) {
      console.log(error.response?.data);

      alert(error.response?.data?.message || "Registration Failed");
    }
  };
  return (
    <div className="min-h-screen bg-cyan-700 flex items-center justify-center">
      <div className="bg-gray-100 w-[420px] p-10 rounded-lg shadow-lg">
        <h1 className="text-4xl font-medium text-center text-gray-700 mb-8">
          Create Account
        </h1>

        {/* Full Name */}
        <div className="mb-5">
          <label className="block text-gray-700 mb-2">Full Name:</label>

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter full name"
            className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-cyan-700"
          />
        </div>

        {/* Email */}
        <div className="mb-5">
          <label className="block text-gray-700 mb-2">Email:</label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email"
            className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-cyan-700"
          />
        </div>

        {/* Password */}
        <div className="mb-5">
          <label className="block text-gray-700 mb-2">Password:</label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-cyan-700"
          />
        </div>

        {/* Confirm Password */}
        <div className="mb-5">
          <label className="block text-gray-700 mb-2">Confirm Password:</label>

          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm password"
            className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-cyan-700"
          />
        </div>

        {/* Role Selection */}
        <div className="mb-5">
          <label className="block text-gray-700 mb-2">Register as:</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full border border-gray-300 px-4 py-3 bg-white outline-none focus:border-cyan-700 cursor-pointer"
          >
            <option value="candidate">Candidate</option>
            <option value="recruiter">Recruiter</option>
          </select>
        </div>

        {/* Terms */}
        <div className="flex items-start mb-6">
          <input type="checkbox" id="terms" className="mt-1 mr-2" />

          <label htmlFor="terms" className="text-sm text-gray-600">
            I agree to the Terms & Conditions
          </label>
        </div>

        {/* Button */}
        <button
          onClick={handleSignup}
          className="w-full bg-cyan-700 text-white py-3 font-semibold hover:bg-cyan-800 transition duration-300 rounded"
        >
          CREATE ACCOUNT
        </button>

        {/* Login Link */}
        <div className="text-center mt-6 text-sm text-gray-600">
          Already have an account?{" "}
          <Link to="/login" className="text-cyan-700 hover:underline cursor-pointer">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Signup;
