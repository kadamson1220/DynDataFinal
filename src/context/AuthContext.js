import { createContext, useContext } from "react";
export const AuthContext = createContext({ user: null });
export const useCurrentUser = () => useContext(AuthContext).user;
