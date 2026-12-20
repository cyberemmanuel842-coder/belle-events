import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui'
export default function NotFound() {
  return (
    <PageHeader eyebrow="404" title="This page has left the party." script="let's get you back">
      <Link to="/" className="btn btn-pink">Back to home</Link>
    </PageHeader>
  )
}
