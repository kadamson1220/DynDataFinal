import { Redirect } from "expo-router";
import { useCurrentUser } from "../context/AuthContext";
import AuthScreen from "../components/AuthScreen";
export default function Index() {
  const user = useCurrentUser();
  return user ? <Redirect href="/discoveries" /> : <AuthScreen />;
}
