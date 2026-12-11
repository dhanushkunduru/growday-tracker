from django.conf import settings
from django.contrib.auth.tokens import PasswordResetTokenGenerator, default_token_generator
from django.core.mail import send_mail
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode


class EmailVerificationTokenGenerator(PasswordResetTokenGenerator):
    key_salt = 'tracker.email_verification'


email_verification_token_generator = EmailVerificationTokenGenerator()


def _send_account_email(subject, message, user):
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
