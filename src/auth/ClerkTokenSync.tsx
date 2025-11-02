import { useAuth } from "@clerk/clerk-react";
import { useEffect } from "react";

export const ClerkTokenSync = () => {
  const { isSignedIn, getToken } = useAuth();

  useEffect(() => {
    let active = true;
    (async () => {
      if (isSignedIn) {
        const token = await getToken({ template: "default" });
        if (active && token) {
          localStorage.setItem("accessToken", token);
          localStorage.setItem("access_token", token);
        }
      } else {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("access_token");
      }
    })();
    return () => {
      active = false;
    };
  }, [isSignedIn, getToken]);

  return null;
};
