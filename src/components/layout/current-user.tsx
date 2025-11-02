import React from "react";
import { Popover, Button, Divider, Typography, Space } from "antd";
import { useUser, SignOutButton } from "@clerk/clerk-react";
import CustomAvatar from "./custom-avatar";

const CurrentUser: React.FC = () => {
  const { user, isSignedIn, isLoaded } = useUser();

  if (!isLoaded || !isSignedIn) return null; // or a Skeleton

  const name =
    user.fullName ??
    user.username ??
    user.primaryEmailAddress?.emailAddress ??
    "User";

  const avatarProps = user.imageUrl ? { src: user.imageUrl } : {};

  const content = (
    <div style={{ padding: 12, minWidth: 240 }}>
      <Space align="start">
        <CustomAvatar name={name} {...avatarProps} />
        <div>
          <Typography.Text strong>{name}</Typography.Text>
          <br />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {user.primaryEmailAddress?.emailAddress}
          </Typography.Text>
        </div>
      </Space>

      <Divider style={{ margin: "8px 0" }} />

      <Space direction="vertical" style={{ width: "100%" }}>
        <Button type="text" block onClick={() => (window.location.href = "/profile")}>
          Profile
        </Button>

        <SignOutButton redirectUrl="/login">
          <Button danger block>Sign out</Button>
        </SignOutButton>
      </Space>
    </div>
  );

  return (
    <Popover
      placement="bottomRight"
      trigger="click"
      overlayInnerStyle={{ padding: 0 }}
      overlayStyle={{ zIndex: 999 }}
      content={content}
    >
      <CustomAvatar name={name} {...avatarProps} />
    </Popover>
  );
};

export default CurrentUser;
