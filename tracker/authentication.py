from datetime import timedelta

from django.utils import timezone
from rest_framework.authentication import TokenAuthentication
from rest_framework.exceptions import AuthenticationFailed


TOKEN_LIFETIME = timedelta(hours=8)


def is_token_expired(token):
    return timezone.now() >= token.created + TOKEN_LIFETIME


class ExpiringTokenAuthentication(TokenAuthentication):
    def authenticate_credentials(self, key):
        user, token = super().authenticate_credentials(key)
        if is_token_expired(token):
            token.delete()
            raise AuthenticationFailed('Token expired. Please sign in again.')
        return user, token
