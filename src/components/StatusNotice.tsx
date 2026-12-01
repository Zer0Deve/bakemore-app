type Props = {
  message: string
}

// Announces checkout, account, and cart status changes to users and assistive technology.
export default function StatusNotice({ message }: Props) {
  return <div role="status" className="toast-notice">{message}</div>
}
