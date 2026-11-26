import { useActionData } from 'react-router'
import AuthForm from '../components/auth/AuthForm'
import FormInput from '../components/ui/FormInput'
import type { registerAction } from '../router/actions/register'

const Register = () => {
  const result = useActionData<typeof registerAction>()

  return (
    <AuthForm
      title="Register"
      result={result}
      footer={{ text: 'Already a member?', to: '/login', label: 'Login' }}
    >
      <FormInput
        label="Username"
        name="username"
        autoComplete="username"
        required
        className="mb-4"
        error={result?.errors.username}
      />
      <FormInput
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        className="mb-4"
        error={result?.errors.email}
      />
      <FormInput
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        className="mb-4"
        error={result?.errors.password}
      />
    </AuthForm>
  )
}

export default Register
