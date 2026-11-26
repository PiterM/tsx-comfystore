import { useActionData } from 'react-router'
import AuthForm from '../components/auth/AuthForm'
import FormInput from '../components/ui/FormInput'
import type { loginAction } from '../router/actions/login'

const Login = () => {
  const result = useActionData<typeof loginAction>()

  return (
    <AuthForm
      title="Login"
      result={result}
      withGuest
      footer={{ text: 'Not a member yet?', to: '/register', label: 'Register' }}
    >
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
        autoComplete="current-password"
        required
        className="mb-4"
        error={result?.errors.password}
      />
    </AuthForm>
  )
}

export default Login
