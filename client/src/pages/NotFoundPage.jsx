import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return <main className="page-shell not-found"><div className="not-found-mark">404</div><span className="eyebrow">WRONG TURN?</span><h1>Page not found</h1><p>The page you’re looking for may have moved or no longer exists.</p><Link className="button button-primary" to="/">Go to the shop</Link></main>;
}
