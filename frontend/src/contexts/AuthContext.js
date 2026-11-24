import { createContext, useContext } from "react";

// Khóa sessionStorage lưu Access Token, dùng chung cho mọi nơi đọc phiên.
const TOKEN_KEY = "yami.accessToken";

const AuthContext = createContext(null);

const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth requires AuthProvider");
  return value;
};

export { AuthContext, useAuth, TOKEN_KEY };
