import { useAuth } from "../auth/authContext";
import AuthForm from "../components/authForm";

const fields = [
  { label: "Email", name: "email", type: "email", autoComplete: "email" },
  {
    label: "Password",
    name: "password",
    type: "password",
    autoComplete: "current-password",
    maxLength: 72,
  },
];

export default function Login() {
  const { login } = useAuth();
  return (
    <AuthForm
      title="Log in"
      fields={fields}
      onSubmit={login}
      other={{ to: "/register", text: "Don't have an account?" }}
    />
  );
}
