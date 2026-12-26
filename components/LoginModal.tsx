"use client";

import GoogleIcon from "./GoogleIcon";
import { signIn } from "next-auth/react";
import { useState, type FormEvent } from "react";
import isEmail from "validator/lib/isEmail";
import ErrorAlert from "./ErrorAlert";

const INPUT_CLASS = "h-8 w-full rounded-md border border-slate-300 bg-transparent pl-2 text-sm";

export default function LoginModal({ onClose }: { onClose: () => void }) {
  const [signUp, setSignUp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isEmail(email)) return setError("Email not valid");
    if (signUp && password !== confirmation) return setError("Passwords didn't match");

    const result = await signIn("credentials", {
      redirect: false,
      email,
      password,
      ...(signUp && { signUp: "on" }),
    });
    if (result?.error) {
      return setError(signUp ? "Could not create the account" : "Wrong user credentials");
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black bg-opacity-25 backdrop-blur-sm">
      <div className="w-[90%] md:w-[350px]">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-title"
          className="flex flex-col rounded bg-white p-2"
        >
          <button
            type="button"
            aria-label="Close"
            className="place-self-end py-1 pe-3 text-xl text-black"
            onClick={onClose}
          >
            X
          </button>
          {error && <ErrorAlert message={error} onClose={() => setError(null)} />}
          <div className="flex items-center justify-center p-3">
            <form onSubmit={handleSubmit} className="flex flex-col justify-center">
              <h2
                id="login-title"
                className="orange_gradient my-3 text-center text-3xl font-semibold"
              >
                {signUp ? "Sign Up" : "Login"}
              </h2>
              <div className="w-full p-2">
                <label htmlFor="email" className="orange_gradient">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="p-2">
                <label htmlFor="password" className="orange_gradient">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete={signUp ? "new-password" : "current-password"}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              {signUp && (
                <div className="p-2">
                  <label htmlFor="confirm-password" className="orange_gradient">
                    Confirm Password
                  </label>
                  <input
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmation}
                    onChange={(event) => setConfirmation(event.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              )}
              <button type="submit" className="black_btn my-5">
                {signUp ? "Sign Up" : "Login"}
              </button>
              <p className="text-center">
                {signUp ? "Already registered?" : "Haven't registered yet?"}{" "}
                <button
                  type="button"
                  className="text-blue-700"
                  onClick={() => setSignUp((prev) => !prev)}
                >
                  {signUp ? "Login" : "Sign Up"}
                </button>
              </p>
              <div className="m-2 flex items-center justify-center p-2">
                <hr className="mx-2 w-[50%]" />
                OR
                <hr className="mx-2 w-[50%]" />
              </div>
              <button type="button" onClick={() => signIn("google")} className="black_btn">
                <GoogleIcon className="size-4 me-2" />
                Continue with Google
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
