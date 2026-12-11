"""
Django settings for backend project.
"""

import os
import secrets
from pathlib import Path
from urllib.parse import urlsplit

import dj_database_url
from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
if os.environ.get('DJANGO_LOAD_LOCAL_ENV', 'True').strip().lower() not in {'false', '0', 'no'}:
    load_dotenv(BASE_DIR / '.env.local')

debug_environment_value = os.environ.get('DJANGO_DEBUG')
production_environment_keys = (
    'DJANGO_SECRET_KEY',
    'DJANGO_ALLOWED_HOSTS',
    'CORS_ALLOWED_ORIGINS',
    'DATABASE_URL',
    'RESEND_API_KEY',
)
if debug_environment_value is None and any(
    os.environ.get(key, '').strip() for key in production_environment_keys
):
    raise ImproperlyConfigured(
        'DJANGO_DEBUG must be explicitly set when production settings are provided.'
    )
debug_value = (debug_environment_value or 'True').strip().lower()
if debug_value not in {'true', 'false', '1', '0', 'yes', 'no'}:
    raise ImproperlyConfigured('DJANGO_DEBUG must be a boolean value.')
DEBUG = debug_value in {'true', '1', 'yes'}


def _environment_list(name):
    return [value.strip() for value in os.environ.get(name, '').split(',') if value.strip()]


configured_secret_key = os.environ.get('DJANGO_SECRET_KEY', '').strip()
if DEBUG:
    SECRET_KEY = configured_secret_key or secrets.token_urlsafe(50)
else:
    if len(configured_secret_key) < 50:
        raise ImproperlyConfigured(
            'DJANGO_SECRET_KEY must be set to a unique value with at least 50 characters in production.'
        )
    SECRET_KEY = configured_secret_key

configured_hosts = _environment_list('DJANGO_ALLOWED_HOSTS')
if DEBUG:
    ALLOWED_HOSTS = configured_hosts or ['localhost', '127.0.0.1', '[::1]', 'testserver']
elif not configured_hosts or any('*' in host for host in configured_hosts):
    raise ImproperlyConfigured(
        'DJANGO_ALLOWED_HOSTS must contain explicit hostnames in production; wildcards are not allowed.'
    )
else:
    ALLOWED_HOSTS = configured_hosts

configured_csrf_origins = [
    origin.rstrip('/')
    for origin in _environment_list('CSRF_TRUSTED_ORIGINS')
]
if DEBUG:
    CSRF_TRUSTED_ORIGINS = configured_csrf_origins
else:
    CSRF_TRUSTED_ORIGINS = list(dict.fromkeys([
        *(f'https://{host}' for host in ALLOWED_HOSTS),
        *configured_csrf_origins,
    ]))

configured_cors_origins = [
    origin.rstrip('/')
    for origin in _environment_list('CORS_ALLOWED_ORIGINS')
]
if DEBUG:
    CORS_ALLOWED_ORIGINS = configured_cors_origins or [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:5174',
        'http://127.0.0.1:5174',
    ]
else:
    if not configured_cors_origins:
        raise ImproperlyConfigured('CORS_ALLOWED_ORIGINS must be configured in production.')
    for origin in configured_cors_origins:
        parsed_origin = urlsplit(origin)
        if (
            parsed_origin.scheme != 'https'
            or not parsed_origin.netloc
            or '*' in origin
            or parsed_origin.path not in {'', '/'}
            or parsed_origin.query
            or parsed_origin.fragment
        ):
            raise ImproperlyConfigured(
                'CORS_ALLOWED_ORIGINS must contain exact HTTPS origins without paths or wildcards.'
            )
    CORS_ALLOWED_ORIGINS = configured_cors_origins

RESEND_API_KEY = os.environ.get('RESEND_API_KEY', '').strip()
DEFAULT_FROM_EMAIL = os.environ.get('DEFAULT_FROM_EMAIL', '').strip()
FRONTEND_BASE_URL = os.environ.get('FRONTEND_BASE_URL', '').strip()
if not FRONTEND_BASE_URL:
    if DEBUG:
        FRONTEND_BASE_URL = 'http://127.0.0.1:5174'
    else:
        raise ImproperlyConfigured('FRONTEND_BASE_URL must be set in production.')
FRONTEND_BASE_URL = FRONTEND_BASE_URL.rstrip('/')
if not DEBUG:
    frontend_origin = urlsplit(FRONTEND_BASE_URL)
    if (
        frontend_origin.scheme != 'https'
        or not frontend_origin.netloc
        or frontend_origin.path
        or frontend_origin.query
        or frontend_origin.fragment
    ):
        raise ImproperlyConfigured('FRONTEND_BASE_URL must be an HTTPS origin without a path in production.')
    if FRONTEND_BASE_URL not in CORS_ALLOWED_ORIGINS:
        raise ImproperlyConfigured('FRONTEND_BASE_URL must be included in CORS_ALLOWED_ORIGINS.')
PASSWORD_RESET_TIMEOUT = 3600

if RESEND_API_KEY:
    if not DEFAULT_FROM_EMAIL:
        raise ImproperlyConfigured('DEFAULT_FROM_EMAIL must be set when Resend is configured.')
    EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
    EMAIL_HOST = 'smtp.resend.com'
    EMAIL_PORT = 587
    EMAIL_HOST_USER = 'resend'
    EMAIL_HOST_PASSWORD = RESEND_API_KEY
    EMAIL_USE_TLS = True
    EMAIL_USE_SSL = False
    EMAIL_TIMEOUT = 10
elif not DEBUG:
    raise ImproperlyConfigured('RESEND_API_KEY must be set in production.')
else:
    EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'

# Application definition
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    # Third party
    'corsheaders',
    'rest_framework',
    'rest_framework.authtoken',
    # Local app
    'tracker',
]

AUTH_USER_MODEL = 'tracker.User'

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'backend.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'backend.wsgi.application'

# Database configuration
# Uses DATABASE_URL environment variable if set (e.g. Postgres in production),
# otherwise defaults to SQLite in BASE_DIR.
database_url = os.environ.get('DATABASE_URL', '').strip()
default_db_url = f"sqlite:///{BASE_DIR / 'db.sqlite3'}"
DATABASES = {
    'default': dj_database_url.config(
        default=database_url or default_db_url,
        conn_max_age=600,
    )
}

if not DEBUG:
    if not database_url:
        raise ImproperlyConfigured('DATABASE_URL must be set when DJANGO_DEBUG is False.')
    if DATABASES['default']['ENGINE'] != 'django.db.backends.postgresql':
        raise ImproperlyConfigured('Production database configuration must use PostgreSQL.')

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

# REST Framework settings
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'tracker.authentication.ExpiringTokenAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_THROTTLE_RATES': {
        'auth': '30/hour',
    },
}

# Cross-origin API requests use token headers, not cookies.
CORS_ALLOW_ALL_ORIGINS = False
CORS_ALLOW_CREDENTIALS = False

SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https') if not DEBUG else None
SECURE_SSL_REDIRECT = not DEBUG
SECURE_REDIRECT_EXEMPT = [r'^api/health/$']
SESSION_COOKIE_SECURE = not DEBUG
CSRF_COOKIE_SECURE = not DEBUG
SECURE_HSTS_SECONDS = 31536000 if not DEBUG else 0
SECURE_HSTS_INCLUDE_SUBDOMAINS = False
SECURE_HSTS_PRELOAD = False
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = 'strict-origin-when-cross-origin'
X_FRAME_OPTIONS = 'DENY'

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

STATIC_URL = 'static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
