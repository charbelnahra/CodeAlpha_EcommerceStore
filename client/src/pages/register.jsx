import { useAuth } from "../auth/authContext";
import AuthForm from "../components/authForm";

const fields = [
  {
    label: "Full Name",
    name: "name",
    type: "text",
    placeholder: "Enter your full name",
    autoComplete: "name",
  },
  {
    label: "Email Address",
    name: "email",
    type: "email",
    placeholder: "Enter your email",
    autoComplete: "email",
  },
  {
    label: "Password",
    name: "password",
    type: "password",
    placeholder: "Create a password",
    autoComplete: "new-password",
    minLength: 8,
  },
];

export default function Register() {
  const { register } = useAuth();

  return (
    <AuthForm
      title="Register"
      fields={fields}
      onSubmit={register}
      other={{
        to: "/login",
        text: "Already have an account?",
      }}
    />
  );
}
