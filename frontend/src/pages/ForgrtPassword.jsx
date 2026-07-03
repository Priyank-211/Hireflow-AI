const ForgotPassword = () => {
  return (
    <div className="min-h-screen bg-cyan-700 flex items-center justify-center">
      <div className="bg-gray-100 w-[420px] p-10 rounded-lg shadow-lg">
        <h1 className="text-3xl font-medium text-center text-gray-700 mb-4">
          Forgot Password?
        </h1>

        <p className="text-gray-600 text-center mb-8">
          Enter your email address and we'll send you a link to reset your
          password.
        </p>

        {/* Email */}
        <div className="mb-6">
          <label className="block text-gray-700 mb-2">Email Address:</label>

          <input
            type="email"
            placeholder="Enter your email"
            className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-cyan-700"
          />
        </div>

        {/* Button */}
        <button className="w-full bg-cyan-700 text-white py-3 font-semibold hover:bg-cyan-800 transition duration-300 rounded">
          SEND RESET LINK
        </button>

        {/* Back to Login */}
        <div className="text-center mt-6">
          <span className="text-cyan-700 cursor-pointer hover:underline">
            Back to Login
          </span>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
