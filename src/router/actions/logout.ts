import { redirect } from 'react-router'
import type { ActionFunctionArgs } from 'react-router'
import { toast } from 'react-toastify'
import { selectUser } from '../../store/userSlice'
import { appContext } from '../context'
import { endSession } from '../endSession'

export const logoutAction = ({ context }: ActionFunctionArgs) => {
  const dependencies = context.get(appContext)

  // Bez sesji nie ma czego kończyć ani zgłaszać, np. po dwóch kliknięciach
  if (selectUser(dependencies.store.getState())) {
    endSession(dependencies)
    toast.success('You are now logged out')
  }
  return redirect('/')
}
