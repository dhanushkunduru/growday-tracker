"""Server-side Supabase JWT verification for protected FastAPI routes."""

from functools import lru_cache
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt
from jwt import PyJWKClient

from app.config import Settings, get_settings
from app.schemas import AuthenticatedUser

bearer_scheme = HTTPBearer(auto_error=False)


@lru_cache(maxsize=4)
def _get_jwks_client(jwks_url: str) -> PyJWKClient:
    """Cache the JWKS client per Supabase project URL."""
    return PyJWKClient(jwks_url)


def decode_supabase_jwt(token: str, settings: Settings) -> dict:
    """Verify a Supabase access token using HS256 secret or project JWKS."""
    header = jwt.get_unverified_header(token)
    alg = header.get("alg", "HS256")

    if alg.startswith("HS"):
        if not settings.supabase_jwt_secret:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Server authentication is not configured (missing SUPABASE_JWT_SECRET).",
            )
        return jwt.decode(
            token,
            settings.supabase_jwt_secret,
            algorithms=["HS256"],
            audience="authenticated",
        )

    if not settings.supabase_url:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Server authentication is not configured (missing SUPABASE_URL).",
        )

    jwks_url = f"{settings.supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
    signing_key = _get_jwks_client(jwks_url).get_signing_key_from_jwt(token)
    return jwt.decode(
        token,
        signing_key.key,
        algorithms=["RS256", "ES256"],
        audience="authenticated",
    )


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    settings: Settings = Depends(get_settings),
) -> AuthenticatedUser:
    """Require a valid Bearer JWT and return the authenticated user's identity."""
    if credentials is None or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please sign in.",
        )

    try:
        payload = decode_supabase_jwt(credentials.credentials, settings)
    except HTTPException:
        raise
    except jwt.ExpiredSignatureError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please sign in again.",
        ) from exc
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token.",
        ) from exc

    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token is missing user subject.",
        )

    metadata = payload.get("user_metadata") or {}
    return AuthenticatedUser(
        user_id=user_id,
        email=payload.get("email"),
        full_name=metadata.get("full_name"),
        role=payload.get("role", "authenticated"),
    )


def get_current_user_or_local_dev(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    settings: Settings = Depends(get_settings),
) -> AuthenticatedUser:
    """Verify JWT normally, or allow local dev preview when Supabase is unconfigured."""
    if (
        credentials is None
        and settings.app_env == "development"
        and not settings.supabase_url
        and not settings.supabase_jwt_secret
    ):
        return AuthenticatedUser(
            user_id="local-dev-user",
            email="dev@mentorai.local",
            full_name="Local Developer",
            role="development",
        )
    return get_current_user(credentials=credentials, settings=settings)
