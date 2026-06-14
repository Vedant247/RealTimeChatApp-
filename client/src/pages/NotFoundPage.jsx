import { Link } from 'react-router-dom';
import { ROUTES } from '../utils/constants';

export default function NotFoundPage() {
  return (
    <div className="not-found">
      <h1>404</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to={ROUTES.HOME} className="btn btn-primary">
        Go home
      </Link>
    </div>
  );
}
