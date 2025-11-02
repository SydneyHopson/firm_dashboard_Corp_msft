import { SignUp } from "@clerk/clerk-react";

export const Register = () => {
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: "100vh" }}>
      <SignUp afterSignUpUrl="/" />
    </div>
  );
};
