// src/pages/Profile.tsx
import React from "react";
import { UserProfile } from "@clerk/clerk-react";
import { Button } from "antd";
import { useNavigate } from "react-router-dom";

const Profile: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div style={{ display: "grid", placeItems: "center", padding: 24 }}>
      <Button
        type="link"
        style={{ marginBottom: 16 }}
        onClick={() => navigate(-1)} // 🔙 Goes back to the previous page
      >
        ← Back
      </Button>

      <UserProfile path="/profile" routing="path" />
    </div>
  );
};

export default Profile;
