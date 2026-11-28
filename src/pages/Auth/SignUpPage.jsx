import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function SignUpPage({ onSignUpSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
    }
  }, [location.state]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const nameParts = trimmedName.split(/\s+/);
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    const userData = {
      fullName: trimmedName,
      firstName,
      lastName,
      email: email.trim(),
      password,
    };

    localStorage.setItem("savoraUser", JSON.stringify(userData));
    window.dispatchEvent(new Event("savoraAuthChange"));

    if (onSignUpSuccess) {
      onSignUpSuccess(userData);
    } else {
      navigate("/profile");
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#F7F3E8] px-4 py-8">
      <button
        type="button"
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 z-20 inline-flex items-center gap-2 text-sm font-semibold text-[#E35922] transition hover:opacity-80 cursor-pointer"
      >
        <span>←</span>
        <span>Back to Home</span>
      </button>

      <img
        src="/images/vector-top-right.svg"
        alt="Top right decorative vector"
        className="pointer-events-none absolute top-0 right-0 z-0 h-auto w-72 object-contain select-none sm:w-96"
      />

      <img
        src="/images/vector-bottom-left.svg"
        alt="Bottom left decorative vector"
        className="pointer-events-none absolute bottom-0 left-0 z-0 h-auto w-72 object-contain select-none sm:w-96"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="flex flex-col items-center justify-center lg:col-span-5">
          <img
            src="/images/logo.png"
            alt="Savora Logo"
            className="mb-4 h-24 w-auto object-contain sm:h-28"
          />

          <img
            src="/images/weekend-feast.png"
            alt="Savora dishes"
            className="max-h-[380px] w-auto object-contain drop-shadow-md"
          />
        </div>

        <div className="flex justify-center lg:col-span-7">
          <div className="w-full max-w-[631px] rounded-[50px] bg-[#FFFFFF] px-6 py-9 shadow-[0_4px_12px_rgba(0,0,0,0.25)] sm:px-10 sm:py-11">
            <div className="mx-auto max-w-[449px] text-center">
              <h1 className="font-playfair text-[32px] font-bold leading-none text-[#1E1E1E] sm:text-[38px]">
                Create Account
              </h1>
              <p className="font-dmsans mt-3 text-[16px] font-normal leading-[1.2] text-[#1E1E1E]/85 sm:text-[20px]">
                Join Savora and enjoy delicious meals delivered to you.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-7 max-w-[555px] space-y-4"
            >
              <div>
                <label
                  htmlFor="signup-fullname"
                  className="mb-1.5 block text-xs font-semibold text-[#1E1E1E]"
                >
                  Full Name
                </label>
                <input
                  id="signup-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter Your Full Name"
                  className="h-12 w-full rounded-lg border border-[#E5DDD3] bg-white px-4 text-sm text-[#1E1E1E] placeholder-[#B5ABA0] outline-none transition focus:border-[#E35922]"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="mb-1.5 block text-xs font-semibold text-[#1E1E1E]"
                >
                  Email Address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter Your Email"
                  className="h-12 w-full rounded-lg border border-[#E5DDD3] bg-white px-4 text-sm text-[#1E1E1E] placeholder-[#B5ABA0] outline-none transition focus:border-[#E35922]"
                />
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="mb-1.5 block text-xs font-semibold text-[#1E1E1E]"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a Password"
                    className="h-12 w-full rounded-lg border border-[#E5DDD3] bg-white pr-11 pl-4 text-sm text-[#1E1E1E] placeholder-[#B5ABA0] outline-none transition focus:border-[#E35922]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Toggle password visibility"
                    className="absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-[#8A8178] hover:text-[#1E1E1E] cursor-pointer"
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 h-[63px] w-full rounded-[16px] bg-[#E35922] text-base font-bold text-white shadow-xs transition hover:bg-[#cc4d1b] cursor-pointer"
              >
                Sign Up
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-[#7A7169]">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => navigate("/signin")}
                className="font-semibold text-[#E35922] hover:underline cursor-pointer"
              >
                Sign In
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}