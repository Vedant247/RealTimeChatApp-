import { Link, Outlet } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';

export default function AuthLayout() {
  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-card__header">
          <h1>ChatApp</h1>
          <p>Real-time messaging, built for teams.</p>
        </div>
        <Outlet />
      </div>
      <p className="auth-footer">
        <Link to={ROUTES.LOGIN}>Sign in</Link>
        {' · '}
        <Link to={ROUTES.REGISTER}>Create account</Link>
      </p>
    </div>
  );
}
