import { SignIn } from "@clerk/clerk-react";

export const Login = () => {
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: "100vh" }}>
      <SignIn afterSignInUrl="/" />
    </div>
  );
};
