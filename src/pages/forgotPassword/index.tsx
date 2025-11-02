import { SignIn } from "@clerk/clerk-react";

export const ForgotPassword = () => {
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: "100vh" }}>
      {/* The SignIn form includes a "Forgot password?" link */}
      <SignIn afterSignInUrl="/" />
    </div>
  );
};
