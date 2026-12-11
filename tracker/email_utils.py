import json
import urllib.error
import urllib.request

from django.conf import settings
from django.contrib.auth.tokens import PasswordResetTokenGenerator, default_token_generator
from django.core.mail import send_mail
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode


class EmailVerificationTokenGenerator(PasswordResetTokenGenerator):
    key_salt = 'tracker.email_verification'


email_verification_token_generator = EmailVerificationTokenGenerator()


def _send_via_resend_api(subject, message, user):
    api_key = getattr(settings, 'RESEND_API_KEY', '') or getattr(settings, 'EMAIL_HOST_PASSWORD', '')
    from_email = settings.DEFAULT_FROM_EMAIL
    payload = json.dumps({
        'from': from_email,
        'to': [user.email],
        'subject': subject,
        'text': message,
    }).encode('utf-8')
    req = urllib.request.Request(
        'https://api.resend.com/emails',
        data=payload,
        headers={
            'Authorization': f'Bearer {api_key}',
            'Content-Type': 'application/json',
            'User-Agent': 'GrowdayTracker/1.0',
        },
        method='POST',
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            if resp.status not in (200, 201):
                raise OSError(f'Resend API returned status {resp.status}')
    except urllib.error.HTTPError as exc:
        body = exc.read().decode('utf-8', errors='replace')
        raise OSError(f'Resend API error {exc.code}: {body}') from exc


def _send_account_email(subject, message, user):
    if (
        getattr(settings, 'EMAIL_BACKEND', '') == 'django.core.mail.backends.smtp.EmailBackend'
        and getattr(settings, 'EMAIL_HOST', '') == 'smtp.resend.com'
    ):
        _send_via_resend_api(subject, message, user)
        return

    sent_count = send_mail(
        subject,
        message,
        settings.DEFAULT_FROM_EMAIL or None,
        [user.email],
        fail_silently=False,
    )
    if sent_count != 1:
        raise OSError('Email backend did not accept the account email.')


def send_email_verification(user):
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = email_verification_token_generator.make_token(user)
    verification_url = (
        f'{settings.FRONTEND_BASE_URL}/?verify_email=1&uid={uid}&token={token}'
    )
    name = user.first_name or user.username
    _send_account_email(
        'Verify your Growday account',
        (
            f'Hello {name},\n\n'
            f'Verify your email address by opening this link:\n{verification_url}\n\n'
            'This link expires in one hour. If you did not create this account, '
            'you can ignore this message.'
        ),
        user,
    )


def send_password_reset_email(user):
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    reset_url = (
        f'{settings.FRONTEND_BASE_URL}/?reset_password=1&uid={uid}&token={token}'
    )
    name = user.first_name or user.username
    _send_account_email(
        'Reset your Growday password',
        (
            f'Hello {name},\n\n'
            f'Reset your password by opening this link:\n{reset_url}\n\n'
            'This link expires in one hour. If you did not request a reset, '
            'you can ignore this message.'
        ),
        user,
    )
