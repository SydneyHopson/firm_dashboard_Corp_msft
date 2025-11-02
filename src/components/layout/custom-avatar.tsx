import React from "react";
import { Avatar as AntdAvatar, AvatarProps } from "antd";

type Props = AvatarProps & {
  name?: string;
};

const CustomAvatar: React.FC<Props> = ({ name, style, ...rest }) => {
  return (
    <AntdAvatar
      alt="John Doe"
      size="small"
      style={{
        backgroundColor: "#1677ff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: "none",
        ...style, // allow style overrides
      }}
      {...rest} // spread any other Avatar props
    >
      {name?.charAt(0).toUpperCase() ?? "?"}
    </AntdAvatar>
  );
};

export default CustomAvatar;
