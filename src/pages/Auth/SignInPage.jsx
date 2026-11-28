import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function SignInPage({ onSignInSuccess }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    let existingUser = null;

    try {
      const saved = localStorage.getItem("savoraUser");
      existingUser = saved ? JSON.parse(saved) : null;
    } catch {
      existingUser = null;
    }

    const isSameUser =
      existingUser &&
      existingUser.email?.toLowerCase() === trimmedEmail.toLowerCase();

    const fallbackName = trimmedEmail.split("@")[0] || "User";
    const fullName = isSameUser && existingUser.fullName
      ? existingUser.fullName
      : fallbackName;
    const nameParts = fullName.trim().split(/\s+/);

    const userData = {
      ...(isSameUser ? existingUser : {}),
      fullName,
      firstName: (isSameUser && existingUser.firstName) || nameParts[0] || "",
      lastName:
        (isSameUser && existingUser.lastName) ||
        nameParts.slice(1).join(" ") ||
        "",
      email: trimmedEmail,
      password,
    };

    localStorage.setItem("savoraUser", JSON.stringify(userData));
    window.dispatchEvent(new Event("savoraAuthChange"));

    if (onSignInSuccess) {
      onSignInSuccess(userData);
    } else {
      navigate("/");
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

      <div className="relative z-10 mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="flex flex-col items-center justify-center lg:col-span-6">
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

        <div className="flex justify-center lg:col-span-6">
          <div className="w-full max-w-[460px] rounded-[24px] border border-[#EFE3D5] bg-white px-7 py-9 shadow-md sm:px-10">
            <div className="text-center">
              <h2 className="font-playfair text-3xl font-bold text-[#1E1E1E]">
                Welcome Back
              </h2>
              <p className="mt-2 text-xs text-[#7A7169] sm:text-sm">
                Sign in to continue your delicious journey with Savora.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label
                  htmlFor="signin-email"
                  className="mb-1.5 block text-xs font-semibold text-[#1E1E1E]"
                >
                  Email Address
                </label>
                <input
                  id="signin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter Your Email"
                  className="h-11 w-full rounded-lg border border-[#E5DDD3] bg-white px-3.5 text-sm text-[#1E1E1E] placeholder-[#B5ABA0] outline-none transition focus:border-[#E35922]"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="signin-password"
                    className="text-xs font-semibold text-[#1E1E1E]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    className="text-xs font-medium text-[#E35922] hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>

                <div className="relative">
                  <input
                    id="signin-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter Your Password"
                    className="h-11 w-full rounded-lg border border-[#E5DDD3] bg-white pr-10 pl-3.5 text-sm text-[#1E1E1E] placeholder-[#B5ABA0] outline-none transition focus:border-[#E35922]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Toggle password visibility"
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-sm text-[#8A8178] hover:text-[#1E1E1E] cursor-pointer"
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 h-11 w-full rounded-lg bg-[#E35922] text-sm font-bold text-white shadow-xs transition hover:bg-[#cc4d1b] cursor-pointer"
              >
                Sign In
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-[#7A7169]">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => navigate("/signup")}
                className="font-semibold text-[#E35922] hover:underline cursor-pointer"
              >
                Sign Up
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
