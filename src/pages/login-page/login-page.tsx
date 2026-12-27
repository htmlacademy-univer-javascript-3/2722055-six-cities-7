import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Header from '../../components/header/header';
import { AuthorizationStatus, CITIES, ErrorMessage } from '../../consts';
import { useAppDispatch, useAppSelector, useMountedRef } from '../../hooks';
import { ROUTES } from '../../routes/config';
import { changeCity } from '../../store/action';
import { loginAction } from '../../store/api-actions';
import { selectAuthorizationStatus } from '../../store/user/selectors';

const PasswordPattern = {
  Letter: /\p{L}/u,
  Digit: /\d/,
} as const;

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [city] = useState(() => CITIES[Math.floor(Math.random() * CITIES.length)]);
  const authorizationStatus = useAppSelector(
    selectAuthorizationStatus,
  );
  const dispatch = useAppDispatch();
  const isMountedRef = useMountedRef();

  const handleEmailInputChange = (event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value);
  const handlePasswordInputChange = (event: ChangeEvent<HTMLInputElement>) => setPassword(event.target.value);
  const handleCityLinkClick = () => {
    dispatch(changeCity(city));
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }
    if (!PasswordPattern.Letter.test(password) || !PasswordPattern.Digit.test(password)) {
      setError(ErrorMessage.Password);
      return;
    }
    setError(null);
    setIsSubmitting(true);
    dispatch(loginAction({ email: email.trim(), password })).then((result) => {
      if (!isMountedRef.current) {
        return;
      }
      if (loginAction.rejected.match(result)) {
        setError(result.payload || ErrorMessage.SignIn);
      }
      setIsSubmitting(false);
    });
  };

  if (authorizationStatus === AuthorizationStatus.Auth) {
    return <Navigate to={ROUTES.main.create()} replace />;
  }

  return (
    <div className="page page--gray page--login">
      <Header />

      <main className="page__main page__main--login">
        <div className="page__login-container container">
          <section className="login">
            <h1 className="login__title">Sign in</h1>
            <form className="login__form form" onSubmit={handleFormSubmit}>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden" htmlFor="login-email">
                  E-mail
                </label>
                <input
                  id="login-email"
                  className="login__input form__input"
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={email}
                  onChange={handleEmailInputChange}
                  required
                />
              </div>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden" htmlFor="login-password">
                  Password
                </label>
                <input
                  id="login-password"
                  className="login__input form__input"
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={password}
                  onChange={handlePasswordInputChange}
                  required
                />
              </div>
              {error && <p role="alert">{error}</p>}
              <button
                className="login__submit form__submit button"
                type="submit"
                disabled={isSubmitting}
              >
                Sign in
              </button>
            </form>
          </section>
          <section className="locations locations--login locations--current">
            <div className="locations__item">
              <Link className="locations__item-link" to={ROUTES.main.create()} onClick={handleCityLinkClick}>
                <span>{city.title}</span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
