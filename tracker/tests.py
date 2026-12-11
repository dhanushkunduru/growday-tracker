import os
import subprocess
import sys
from django.test import TestCase
from django.test import SimpleTestCase
from django.db import DatabaseError
from django.utils import timezone
from django.core import mail
from django.core.management import call_command, CommandError
from django.test import override_settings
from datetime import time, date, timedelta
from unittest.mock import patch
from urllib.parse import parse_qs, urlparse
from rest_framework.test import APIClient
from rest_framework import status
from rest_framework.authtoken.models import Token
from tracker.models import User, Category, WorklogEntry, LearningTrack, LearningTopic
from tracker.time_utils import (
    calculate_duration_minutes,
    detect_overlaps,
    calculate_union_working_time,
    minutes_to_hhmm,
)


class ProductionSettingsTestCase(SimpleTestCase):
    production_environment = {
        'DJANGO_DEBUG': 'False',
        'DJANGO_SECRET_KEY': 'test-only-' + 'x' * 56,
        'DJANGO_ALLOWED_HOSTS': 'tracker-api.example.test',
        'CORS_ALLOWED_ORIGINS': 'https://tracker.example.test/',
        'DATABASE_URL': 'postgresql://test:test@127.0.0.1:5432/tracker',
        'RESEND_API_KEY': 're_test_placeholder',
        'DEFAULT_FROM_EMAIL': 'no-reply@example.test',
        'FRONTEND_BASE_URL': 'https://tracker.example.test/',
    }

    def run_settings_import(self, changes=None, code='import backend.settings'):
        env = os.environ.copy()
        env['DJANGO_LOAD_LOCAL_ENV'] = 'False'
        for key in self.production_environment:
            env.pop(key, None)
        env.update(self.production_environment)
        if changes:
            env.update(changes)
        return subprocess.run(
            [sys.executable, '-c', code],
            capture_output=True,
            text=True,
            check=False,
            env=env,
        )

    def test_production_settings_accept_secure_explicit_values(self):
        result = self.run_settings_import(
            code=(
                'import backend.settings as s; '
                'assert s.DEBUG is False; '
                "assert s.ALLOWED_HOSTS == ['tracker-api.example.test']; "
                "assert s.CSRF_TRUSTED_ORIGINS == ['https://tracker-api.example.test']; "
                "assert s.CORS_ALLOWED_ORIGINS == ['https://tracker.example.test']; "
                'assert s.CORS_ALLOW_ALL_ORIGINS is False; '
                'assert s.CORS_ALLOW_CREDENTIALS is False; '
                'assert s.SECURE_SSL_REDIRECT and s.SESSION_COOKIE_SECURE; '
                'assert s.CSRF_COOKIE_SECURE and s.SECURE_HSTS_SECONDS > 0; '
                "assert s.SECURE_REDIRECT_EXEMPT == [r'^api/health/$']"
            ),
        )

        self.assertEqual(result.returncode, 0, result.stderr)

    def test_debug_must_be_explicit_when_production_values_are_present(self):
        env = os.environ.copy()
        env['DJANGO_LOAD_LOCAL_ENV'] = 'False'
        for key in self.production_environment:
            env.pop(key, None)
        env.update(self.production_environment)
        env.pop('DJANGO_DEBUG')

        result = subprocess.run(
            [sys.executable, '-c', 'import backend.settings'],
            capture_output=True,
            text=True,
            check=False,
            env=env,
        )

        self.assertNotEqual(result.returncode, 0)
        self.assertIn('DJANGO_DEBUG must be explicitly set', result.stderr)

    def test_production_settings_reject_missing_or_unsafe_values(self):
        cases = [
            ({'DJANGO_SECRET_KEY': ''}, 'DJANGO_SECRET_KEY must be set'),
            ({'DATABASE_URL': ''}, 'DATABASE_URL must be set'),
            ({'DATABASE_URL': 'sqlite:///tmp/tracker.sqlite3'}, 'must use PostgreSQL'),
            ({'RESEND_API_KEY': ''}, 'RESEND_API_KEY must be set in production'),
            ({'DEFAULT_FROM_EMAIL': ''}, 'DEFAULT_FROM_EMAIL must be set'),
            ({'DJANGO_ALLOWED_HOSTS': ''}, 'DJANGO_ALLOWED_HOSTS must contain explicit hostnames'),
            ({'DJANGO_ALLOWED_HOSTS': '*'}, 'wildcards are not allowed'),
            ({'CORS_ALLOWED_ORIGINS': ''}, 'CORS_ALLOWED_ORIGINS must be configured'),
            ({'CORS_ALLOWED_ORIGINS': 'http://tracker.example.test'}, 'exact HTTPS origins'),
            ({'FRONTEND_BASE_URL': ''}, 'FRONTEND_BASE_URL must be set in production'),
            ({'FRONTEND_BASE_URL': 'http://tracker.example.test'}, 'must be an HTTPS origin'),
            ({'CORS_ALLOWED_ORIGINS': 'https://other.example.test'}, 'must be included in CORS_ALLOWED_ORIGINS'),
        ]
        code = (
            'import importlib, os\n'
            'from django.core.exceptions import ImproperlyConfigured\n'
            'import backend.settings as settings\n'
            f'base = {self.production_environment!r}\n'
            f'cases = {cases!r}\n'
            'for changes, expected_message in cases:\n'
            '    for key in base:\n'
            '        os.environ.pop(key, None)\n'
            '    os.environ.update(base)\n'
            '    os.environ.update(changes)\n'
            '    try:\n'
            '        importlib.reload(settings)\n'
            '    except ImproperlyConfigured as error:\n'
            '        assert expected_message in str(error), str(error)\n'
            '    else:\n'
            '        raise AssertionError(f"Unsafe values were accepted: {changes}")\n'
            "print('Unsafe production values rejected')\n"
        )
        result = self.run_settings_import(code=code)

        self.assertEqual(result.returncode, 0, result.stderr)


class TimeUtilsTestCase(TestCase):
    def test_calculate_duration_normal(self):
        st = time(9, 5)
        et = time(10, 35)
        self.assertEqual(calculate_duration_minutes(st, et), 90)

    def test_calculate_duration_overnight(self):
        st = time(23, 0)
        et = time(1, 0)
        self.assertEqual(calculate_duration_minutes(st, et), 120)

    def test_detect_overlaps(self):
        entry1 = {'id': 1, 'tasks': 'Task 1', 'start_time': time(9, 0), 'end_time': time(10, 30)}
        entry2 = {'id': 2, 'tasks': 'Task 2', 'start_time': time(10, 0), 'end_time': time(11, 0)}
        overlaps = detect_overlaps([entry1, entry2])
        self.assertEqual(len(overlaps), 1)
        self.assertIn("Time overlap detected", overlaps[0]['message'])

    def test_calculate_union_working_time_no_overlap(self):
        entry1 = {'start_time': time(9, 0), 'end_time': time(10, 0), 'is_break': False, 'total_actual_time': 60}
        entry2 = {'start_time': time(10, 30), 'end_time': time(11, 30), 'is_break': False, 'total_actual_time': 60}
        union_min = calculate_union_working_time([entry1, entry2])
        self.assertEqual(union_min, 120)

    def test_calculate_union_working_time_with_overlap(self):
        # 9:00 - 10:30 (90 min) and 10:00 - 11:00 (60 min) -> union is 9:00 - 11:00 = 120 minutes, NOT 150!
        entry1 = {'start_time': time(9, 0), 'end_time': time(10, 30), 'is_break': False, 'total_actual_time': 90}
        entry2 = {'start_time': time(10, 0), 'end_time': time(11, 0), 'is_break': False, 'total_actual_time': 60}
        union_min = calculate_union_working_time([entry1, entry2])
        self.assertEqual(union_min, 120)

    def test_calculate_union_working_time_excludes_breaks(self):
        entry1 = {'start_time': time(9, 0), 'end_time': time(10, 0), 'is_break': False, 'total_actual_time': 60}
        break_entry = {'start_time': time(10, 0), 'end_time': time(10, 30), 'is_break': True, 'total_actual_time': 30}
        union_min = calculate_union_working_time([entry1, break_entry], exclude_breaks=True)
        self.assertEqual(union_min, 60)


@override_settings(
    EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend',
    FRONTEND_BASE_URL='http://frontend.test',
)
class APITrackerTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.employee = User.objects.create_user(
            username='test_emp',
            email='test-emp@example.com',
            password='password123',
            role='employee',
            department='Engineering'
        )
        self.manager = User.objects.create_user(
            username='test_mgr',
            password='password123',
            role='manager',
            department='Management'
        )
        self.category = Category.objects.create(name='Python Learning', color='#3776ab', is_default=True)
        self.track = LearningTrack.objects.create(name='Python', description='Python track')

    def test_health_check_reports_database_ready(self):
        response = self.client.get('/api/health/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {'status': 'ok', 'database': 'ok'})

    @patch('tracker.views.connection.cursor', side_effect=DatabaseError('database unavailable'))
    def test_health_check_reports_database_unavailable(self, _mock_cursor):
        with self.assertLogs('tracker.views', level='ERROR'):
            response = self.client.get('/api/health/')

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertEqual(
            response.data,
            {'status': 'unavailable', 'database': 'unavailable'},
        )

    def test_auth_login(self):
        response = self.client.post('/api/auth/login/', {'username': 'test_emp', 'password': 'password123'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('token', response.data)
        self.assertEqual(response.data['user']['role'], 'employee')

    def test_registration_ignores_requested_manager_role(self):
        response = self.client.post('/api/auth/register/', {
            'username': 'new_employee',
            'password': 'R8!mZ4@qL2#vB7$w',
            'email': 'new-employee@example.com',
            'role': 'manager',
        })

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertNotIn('token', response.data)
        self.assertEqual(
            User.objects.get(username='new_employee').role,
            User.ROLE_EMPLOYEE,
        )
        self.assertFalse(User.objects.get(username='new_employee').is_email_verified)
        self.assertEqual(len(mail.outbox), 1)

    def test_registration_rejects_duplicate_email_case_insensitively(self):
        response = self.client.post('/api/auth/register/', {
            'username': 'duplicate_email',
            'password': 'R8!mZ4@qL2#vB7$w',
            'email': 'TEST-EMP@EXAMPLE.COM',
        })

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', response.data)

    def test_registration_requires_email_verification_before_login(self):
        response = self.client.post('/api/auth/register/', {
            'username': 'verify_me',
            'password': 'R8!mZ4@qL2#vB7$w',
            'email': 'verify-me@example.com',
        })

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(
            self.client.post('/api/auth/login/', {
                'username': 'verify_me',
                'password': 'R8!mZ4@qL2#vB7$w',
            }).status_code,
            status.HTTP_403_FORBIDDEN,
        )

        message = mail.outbox[0].body
        verification_url = next(
            line for line in message.splitlines() if line.startswith('http://frontend.test/')
        )
        query = parse_qs(urlparse(verification_url).query)
        verify_response = self.client.post('/api/auth/email-verification-confirm/', {
            'uid': query['uid'][0],
            'token': query['token'][0],
        })

        self.assertEqual(verify_response.status_code, status.HTTP_200_OK)
        self.assertTrue(User.objects.get(username='verify_me').is_email_verified)
        self.assertEqual(
            self.client.post('/api/auth/login/', {
                'username': 'verify_me',
                'password': 'R8!mZ4@qL2#vB7$w',
            }).status_code,
            status.HTTP_200_OK,
        )

    def test_password_reset_revokes_existing_token(self):
        token = Token.objects.create(user=self.employee)
        request_response = self.client.post('/api/auth/password-reset/', {
            'email': self.employee.email,
        })

        self.assertEqual(request_response.status_code, status.HTTP_202_ACCEPTED)
        self.assertEqual(len(mail.outbox), 1)
        reset_url = next(
            line for line in mail.outbox[0].body.splitlines()
            if line.startswith('http://frontend.test/')
        )
        query = parse_qs(urlparse(reset_url).query)
        reset_response = self.client.post('/api/auth/password-reset-confirm/', {
            'uid': query['uid'][0],
            'token': query['token'][0],
            'new_password': 'N3w!Secure#Pass8',
        })

        self.assertEqual(reset_response.status_code, status.HTTP_200_OK)
        self.assertFalse(Token.objects.filter(pk=token.pk).exists())
        self.assertEqual(
            self.client.post('/api/auth/login/', {
                'username': 'test_emp',
                'password': 'N3w!Secure#Pass8',
            }).status_code,
            status.HTTP_200_OK,
        )

    def test_verification_resend_uses_a_generic_response(self):
        User.objects.create_user(
            username='awaiting_verification',
            email='awaiting@example.com',
            password='password123',
            is_email_verified=False,
        )
        known_response = self.client.post('/api/auth/email-verification/', {
            'email': 'awaiting@example.com',
        })
        unknown_response = self.client.post('/api/auth/email-verification/', {
            'email': 'unknown@example.com',
        })

        self.assertEqual(known_response.status_code, status.HTTP_202_ACCEPTED)
        self.assertEqual(known_response.data, unknown_response.data)
        self.assertEqual(len(mail.outbox), 1)

    def test_account_email_failures_are_logged_without_disclosing_account_existence(self):
        awaiting_verification = User.objects.create_user(
            username='email_delivery_failure',
            email='delivery-failure@example.com',
            password='password123',
            is_email_verified=False,
        )
        with patch('tracker.views.send_password_reset_email', side_effect=OSError('smtp unavailable')):
            with self.assertLogs('tracker.views', level='ERROR'):
                reset_response = self.client.post('/api/auth/password-reset/', {
                    'email': self.employee.email,
                })
        self.assertEqual(reset_response.status_code, status.HTTP_202_ACCEPTED)
        unknown_reset_response = self.client.post('/api/auth/password-reset/', {
            'email': 'unknown@example.com',
        })
        self.assertEqual(reset_response.data, unknown_reset_response.data)

        with patch('tracker.views.send_email_verification', side_effect=OSError('smtp unavailable')):
            with self.assertLogs('tracker.views', level='ERROR'):
                verification_response = self.client.post('/api/auth/email-verification/', {
                    'email': awaiting_verification.email,
                })
        self.assertEqual(verification_response.status_code, status.HTTP_202_ACCEPTED)
        unknown_verification_response = self.client.post('/api/auth/email-verification/', {
            'email': 'unknown@example.com',
        })
        self.assertEqual(verification_response.data, unknown_verification_response.data)

    def test_password_reset_request_response_does_not_disclose_unknown_email(self):
        response = self.client.post('/api/auth/password-reset/', {
            'email': 'unknown@example.com',
        })

        self.assertEqual(response.status_code, status.HTTP_202_ACCEPTED)
        self.assertEqual(
            response.data,
            {'detail': 'If a verified account matches that email, password reset instructions will be sent.'},
        )
        self.assertEqual(len(mail.outbox), 0)

    @patch('tracker.views.send_email_verification', side_effect=OSError('email unavailable'))
    def test_registration_rolls_back_if_verification_email_cannot_be_sent(self, _send_email):
        with self.assertLogs('tracker.views', level='ERROR'):
            response = self.client.post('/api/auth/register/', {
                'username': 'email_failure',
                'password': 'R8!mZ4@qL2#vB7$w',
                'email': 'email-failure@example.com',
            })

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertFalse(User.objects.filter(username='email_failure').exists())

    def test_registration_rejects_weak_password(self):
        response = self.client.post('/api/auth/register/', {
            'username': 'weak_password_user',
            'password': 'short',
            'email': 'weak-password@example.com',
        })

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('password', response.data)

    def test_registration_rejects_existing_username_case_insensitively(self):
        response = self.client.post('/api/auth/register/', {
            'username': 'TEST_EMP',
            'password': 'R8!mZ4@qL2#vB7$w',
        })

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_registration_rejects_existing_email_case_insensitively(self):
        User.objects.create_user(
            username='existing_email_user',
            email='existing@example.com',
            password='password123',
        )

        response = self.client.post('/api/auth/register/', {
            'username': 'email_collision_user',
            'password': 'R8!mZ4@qL2#vB7$w',
            'email': 'EXISTING@example.com',
        })

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_logout_revokes_token(self):
        token = Token.objects.create(user=self.employee)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')

        response = self.client.post('/api/auth/logout/')

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Token.objects.filter(pk=token.pk).exists())
        self.assertEqual(self.client.get('/api/auth/me/').status_code, status.HTTP_401_UNAUTHORIZED)

    def test_api_does_not_accept_a_django_session_instead_of_a_token(self):
        self.assertTrue(self.client.login(username='test_emp', password='password123'))

        response = self.client.get('/api/auth/me/')

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_auth_me_requires_a_token(self):
        response = self.client.get('/api/auth/me/')

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_logout_requires_a_token(self):
        response = self.client.post('/api/auth/logout/')

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_expired_token_is_rejected_and_deleted(self):
        token = Token.objects.create(user=self.employee)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')

        with patch(
            'tracker.authentication.timezone.now',
            return_value=token.created + timedelta(hours=8),
        ):
            response = self.client.get('/api/auth/me/')

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertFalse(Token.objects.filter(pk=token.pk).exists())

    def test_login_reissues_an_expired_token(self):
        old_token = Token.objects.create(user=self.employee)

        with patch('tracker.views.is_token_expired', return_value=True):
            response = self.client.post('/api/auth/login/', {
                'username': 'test_emp',
                'password': 'password123',
            })

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertNotEqual(response.data['token'], old_token.key)
        self.assertFalse(Token.objects.filter(pk=old_token.pk).exists())

    def test_categories_are_private_and_default_categories_are_read_only(self):
        self.client.force_authenticate(user=self.employee)
        create_response = self.client.post('/api/categories/', {
            'name': 'Personal Database Study',
            'color': '#236b45',
            'is_default': True,
            'created_by': self.manager.id,
        })
        self.assertEqual(create_response.status_code, status.HTTP_201_CREATED)
        self.assertFalse(create_response.data['is_default'])
        self.assertEqual(create_response.data['created_by'], self.employee.id)
        private_category_id = create_response.data['id']

        duplicate_name_response = self.client.post('/api/categories/', {
            'name': 'personal database study',
            'color': '#236b45',
        })
        self.assertEqual(duplicate_name_response.status_code, status.HTTP_400_BAD_REQUEST)

        other_employee = User.objects.create_user(
            username='other_employee',
            password='password123',
            role=User.ROLE_EMPLOYEE,
        )
        self.client.force_authenticate(user=other_employee)
        other_category_response = self.client.post('/api/categories/', {
            'name': 'Personal Database Study',
            'color': '#236b45',
        })
        self.assertEqual(other_category_response.status_code, status.HTTP_201_CREATED)
        other_categories = self.client.get('/api/categories/')
        self.assertNotIn(
            private_category_id,
            [category['id'] for category in other_categories.data],
        )
        self.assertEqual(
            self.client.patch(
                f'/api/categories/{private_category_id}/',
                {'name': 'Changed by another user'},
            ).status_code,
            status.HTTP_404_NOT_FOUND,
        )

        self.client.force_authenticate(user=self.employee)
        self.assertEqual(
            self.client.patch(
                f'/api/categories/{self.category.id}/',
                {'name': 'Changed shared category'},
            ).status_code,
            status.HTTP_403_FORBIDDEN,
        )

        self.client.force_authenticate(user=self.manager)
        manager_categories = self.client.get('/api/categories/')
        self.assertIn(
            private_category_id,
            [category['id'] for category in manager_categories.data],
        )
        self.assertEqual(
            self.client.patch(
                f'/api/categories/{private_category_id}/',
                {'name': 'Changed by manager'},
            ).status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_worklog_cannot_use_another_employees_private_category(self):
        private_category = Category.objects.create(
            name='Private Work Category',
            color='#236b45',
            created_by=self.employee,
        )
        other_employee = User.objects.create_user(
            username='category_owner_test',
            password='password123',
            role=User.ROLE_EMPLOYEE,
        )
        self.client.force_authenticate(user=other_employee)

        response = self.client.post('/api/worklogs/', {
            'date': '2026-10-17',
            'category': private_category.name,
            'tasks': 'Private category test',
            'outcome': 'Should not save',
            'priority': 'Medium',
            'status': 'Done',
            'total_planned_time': 30,
        })

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('category', response.data)

    def test_employee_cannot_read_another_employees_worklog(self):
        other_employee = User.objects.create_user(
            username='worklog_owner_test',
            password='password123',
            role=User.ROLE_EMPLOYEE,
        )
        entry = WorklogEntry.objects.create(
            user=other_employee,
            date=date.today(),
            category=self.category.name,
            tasks='Private worklog',
            outcome='Private outcome',
        )
        self.client.force_authenticate(user=self.employee)

        self.assertEqual(
            self.client.get(f'/api/worklogs/{entry.id}/').status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_learning_track_nested_topics_and_totals_are_employee_scoped(self):
        other_employee = User.objects.create_user(
            username='learning_owner_test',
            password='password123',
            role=User.ROLE_EMPLOYEE,
        )
        own_topic = LearningTopic.objects.create(
            track=self.track,
            user=self.employee,
            module_or_topic='My topic',
            progress_percentage=40,
            time_invested_minutes=20,
        )
        LearningTopic.objects.create(
            track=self.track,
            user=other_employee,
            module_or_topic='Another employee private topic',
            progress_percentage=100,
            time_invested_minutes=90,
        )
        self.client.force_authenticate(user=self.employee)

        response = self.client.get('/api/learning-tracks/')
        track_data = next(track for track in response.data if track['id'] == self.track.id)

        self.assertEqual([topic['id'] for topic in track_data['topics']], [own_topic.id])
        self.assertEqual(track_data['total_topics'], 1)
        self.assertEqual(track_data['average_progress'], 40)
        self.assertEqual(track_data['total_time_invested'], 20)

    def test_employee_cannot_attach_topic_to_another_employees_track(self):
        other_employee = User.objects.create_user(
            username='foreign_track_owner',
            password='password123',
            role=User.ROLE_EMPLOYEE,
        )
        foreign_track = LearningTrack.objects.create(
            user=other_employee,
            name='Private track',
        )
        self.client.force_authenticate(user=self.employee)

        own_topic_response = self.client.post('/api/learning-topics/', {
            'track': self.track.id,
            'module_or_topic': 'My topic',
            'user': other_employee.id,
        })
        self.assertEqual(own_topic_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(own_topic_response.data['user'], self.employee.id)

        response = self.client.post('/api/learning-topics/', {
            'track': foreign_track.id,
            'module_or_topic': 'Attempted cross-account topic',
        })

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('track', response.data)

    def test_employee_cannot_reassign_learning_track_owner(self):
        other_employee = User.objects.create_user(
            username='track_reassignment_test',
            password='password123',
            role=User.ROLE_EMPLOYEE,
        )
        own_track = LearningTrack.objects.create(
            user=self.employee,
            name='My private track',
        )
        self.client.force_authenticate(user=self.employee)

        response = self.client.patch(
            f'/api/learning-tracks/{own_track.id}/',
            {'user': other_employee.id},
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        own_track.refresh_from_db()
        self.assertEqual(own_track.user_id, self.employee.id)

    def test_employee_can_create_and_edit_worklog(self):
        self.client.force_authenticate(user=self.employee)
        payload = {
            'date': '2026-10-17',
            'category': 'Python Learning',
            'user': self.manager.id,
            'tasks': 'Learn Dictionaries',
            'outcome': 'Mastered key-value storage and comprehension',
            'section': 'Chapter 4',
            'priority': 'High',
            'status': 'Done',
            'total_planned_time': 60,
            'start_time': '09:05:00',
            'end_time': '10:05:00',
            'remarks': 'Smooth learning session'
        }
        response = self.client.post('/api/worklogs/', payload)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['user'], self.employee.id)
        entry_id = response.data['id']
        self.assertEqual(response.data['total_actual_time'], 60)

        # Edit entry
        edit_payload = {'tasks': 'Learn Dictionaries and Sets'}
        patch_res = self.client.patch(f'/api/worklogs/{entry_id}/', edit_payload)
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data['tasks'], 'Learn Dictionaries and Sets')

    def test_manager_has_readonly_access(self):
        # Create worklog as employee
        entry = WorklogEntry.objects.create(
            user=self.employee,
            date=date.today(),
            category='Python Learning',
            tasks='Employee Task',
            outcome='Finished',
            priority='Medium',
            status='Done',
            total_planned_time=60,
            total_actual_time=60
        )
        # Authenticate as manager
        self.client.force_authenticate(user=self.manager)

        # Manager can view worklogs
        get_res = self.client.get('/api/worklogs/')
        self.assertEqual(get_res.status_code, status.HTTP_200_OK)

        # Manager cannot create worklogs
        post_res = self.client.post('/api/worklogs/', {'tasks': 'Manager task', 'outcome': 'outcome'})
        self.assertEqual(post_res.status_code, status.HTTP_403_FORBIDDEN)

        # Manager cannot delete worklogs
        del_res = self.client.delete(f'/api/worklogs/{entry.id}/')
        self.assertEqual(del_res.status_code, status.HTTP_403_FORBIDDEN)

    def test_dashboard_stats_and_daily_summary(self):
        WorklogEntry.objects.create(
            user=self.employee,
            date=date.today(),
            category='Python Learning',
            tasks='Dictionaries lesson',
            outcome='Understood lookups',
            priority='High',
            status='Done',
            total_planned_time=60,
            start_time=time(9, 5),
            end_time=time(10, 5),
            total_actual_time=60
        )
        self.client.force_authenticate(user=self.employee)

        stats_res = self.client.get('/api/dashboard/stats/?period=daily')
        self.assertEqual(stats_res.status_code, status.HTTP_200_OK)
        self.assertEqual(stats_res.data['summary']['total_tasks'], 1)
        self.assertEqual(stats_res.data['summary']['completed_tasks'], 1)
        self.assertEqual(stats_res.data['summary']['completion_percentage'], 100)

        summary_res = self.client.get('/api/reports/daily-summary/')
        self.assertEqual(summary_res.status_code, status.HTTP_200_OK)
        self.assertEqual(summary_res.data['scheduled_hours'], '9:05 AM – 6:30 PM')
        self.assertEqual(len(summary_res.data['tasks_completed']), 1)

    def test_export_endpoints(self):
        WorklogEntry.objects.create(
            user=self.employee,
            date=date.today(),
            category='Python Learning',
            tasks='=SUM(A1:A2)',
            outcome='Export verified',
            priority='High',
            status='Done',
            total_planned_time=45,
            total_actual_time=45
        )
        self.client.force_authenticate(user=self.employee)

        # CSV Export
        csv_res = self.client.get('/api/worklogs/export_csv/')
        self.assertEqual(csv_res.status_code, status.HTTP_200_OK)
        self.assertIn('text/csv', csv_res['Content-Type'])
        csv_text = csv_res.content.decode('utf-8')
        self.assertIn("'=SUM(A1:A2)", csv_text)

        # Excel Export
        xlsx_res = self.client.get('/api/worklogs/export_excel/')
        self.assertEqual(xlsx_res.status_code, status.HTTP_200_OK)
        self.assertIn('spreadsheetml.sheet', xlsx_res['Content-Type'])

    def test_export_requires_auth_and_isolates_accounts_and_leading_spaces(self):
        other_employee = User.objects.create_user(
            username='export_other',
            email='export-other@example.com',
            password='password123',
            role=User.ROLE_EMPLOYEE,
        )
        WorklogEntry.objects.create(
            user=self.employee,
            date=date.today(),
            category='Python Learning',
            tasks=' =HYPERLINK("http://evil.test")',
            outcome='Mine only',
            total_planned_time=30,
            total_actual_time=30,
        )
        WorklogEntry.objects.create(
            user=other_employee,
            date=date.today(),
            category='Python Learning',
            tasks='Secret Other Task',
            outcome='Should never appear in first employee export',
            total_planned_time=30,
            total_actual_time=30,
        )

        # Unauthenticated export fails
        self.assertEqual(
            self.client.get('/api/worklogs/export_csv/').status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

        self.client.force_authenticate(user=self.employee)
        csv_res = self.client.get('/api/worklogs/export_csv/')
        self.assertEqual(csv_res.status_code, status.HTTP_200_OK)
        csv_text = csv_res.content.decode('utf-8')
        self.assertIn('\' =HYPERLINK(', csv_text)
        self.assertNotIn('Secret Other Task', csv_text)

    def test_employee_list_requires_manager_role(self):
        self.client.force_authenticate(user=self.employee)
        self.assertEqual(self.client.get('/api/employees/').status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.manager)
        mgr_res = self.client.get('/api/employees/')
        self.assertEqual(mgr_res.status_code, status.HTTP_200_OK)
        self.assertIn(self.employee.id, [emp['id'] for emp in mgr_res.data])

    def test_worklog_pagination_and_query_validation(self):
        for idx in range(5):
            WorklogEntry.objects.create(
                user=self.employee,
                date=date.today(),
                category='Python Learning',
                tasks=f'Paginated Task {idx}',
                outcome='Done',
                total_planned_time=15,
                total_actual_time=15,
            )
        self.client.force_authenticate(user=self.employee)

        page_res = self.client.get('/api/worklogs/?page=1&page_size=2')
        self.assertEqual(page_res.status_code, status.HTTP_200_OK)
        self.assertEqual(page_res.data['count'], 5)
        self.assertEqual(len(page_res.data['results']), 2)

        self.assertEqual(
            self.client.get('/api/worklogs/?start_date=not-a-date').status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(
            self.client.get('/api/worklogs/?start_date=2026-10-20&end_date=2026-10-10').status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_dashboard_rejects_oversized_or_reversed_custom_ranges(self):
        self.client.force_authenticate(user=self.employee)
        self.assertEqual(
            self.client.get('/api/dashboard/stats/?period=custom&start_date=2026-10-20&end_date=2026-10-10').status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(
            self.client.get('/api/dashboard/stats/?period=custom&start_date=2024-01-01&end_date=2026-12-31').status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_overlap_check_is_isolated_and_validations_enforce_bounds(self):
        other_employee = User.objects.create_user(
            username='overlap_other',
            email='overlap-other@example.com',
            password='password123',
            role=User.ROLE_EMPLOYEE,
        )
        WorklogEntry.objects.create(
            user=other_employee,
            date=date.today(),
            category='Python Learning',
            tasks='Other Task 1',
            outcome='Outcome',
            start_time=time(9, 0),
            end_time=time(11, 0),
        )
        WorklogEntry.objects.create(
            user=other_employee,
            date=date.today(),
            category='Python Learning',
            tasks='Other Task 2',
            outcome='Outcome',
            start_time=time(10, 0),
            end_time=time(12, 0),
        )

        self.client.force_authenticate(user=self.employee)
        overlap_res = self.client.get(f'/api/worklogs/overlap_check/?user_id={other_employee.id}')
        self.assertEqual(overlap_res.status_code, status.HTTP_200_OK)
        self.assertEqual(overlap_res.data['count'], 0)

        # Blank tasks and negative actual time rejected
        bad_worklog = self.client.post('/api/worklogs/', {
            'date': '2026-10-17',
            'category': 'Python Learning',
            'tasks': '   ',
            'outcome': 'Valid outcome',
            'total_actual_time': -5,
        })
        self.assertEqual(bad_worklog.status_code, status.HTTP_400_BAD_REQUEST)

        # Learning topic negative time and reversed dates rejected
        bad_topic = self.client.post('/api/learning-topics/', {
            'track': self.track.id,
            'module_or_topic': 'SQL Joins',
            'date_started': '2026-10-20',
            'target_completion_date': '2026-10-10',
            'time_invested_minutes': -10,
        })
        self.assertEqual(bad_topic.status_code, status.HTTP_400_BAD_REQUEST)

    def test_end_to_end_account_lifecycle_and_isolation(self):
        # Register -> verify -> login -> CRUD -> logout -> re-login -> verify isolation
        reg_res = self.client.post('/api/auth/register/', {
            'username': 'e2e_user',
            'password': 'R8!mZ4@qL2#vB7$w',
            'email': 'e2e-user@example.com',
        })
        self.assertEqual(reg_res.status_code, status.HTTP_201_CREATED)

        verify_url = next(
            line for line in mail.outbox[0].body.splitlines()
            if line.startswith('http://frontend.test/')
        )
        query = parse_qs(urlparse(verify_url).query)
        self.assertEqual(
            self.client.post('/api/auth/email-verification-confirm/', {
                'uid': query['uid'][0],
                'token': query['token'][0],
            }).status_code,
            status.HTTP_200_OK,
        )

        login_res = self.client.post('/api/auth/login/', {
            'username': 'e2e_user',
            'password': 'R8!mZ4@qL2#vB7$w',
        })
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        token_a = login_res.data['token']
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token_a}')

        create_res = self.client.post('/api/worklogs/', {
            'date': '2026-10-18',
            'category': 'Python Learning',
            'tasks': 'E2E Task',
            'outcome': 'E2E Outcome',
            'total_planned_time': 30,
        })
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        entry_id = create_res.data['id']

        self.assertEqual(
            self.client.patch(f'/api/worklogs/{entry_id}/', {'status': 'Done'}).status_code,
            status.HTTP_200_OK,
        )
        self.assertEqual(self.client.post('/api/auth/logout/').status_code, status.HTTP_204_NO_CONTENT)

        # Re-login and verify record persisted
        relogin = self.client.post('/api/auth/login/', {
            'username': 'e2e_user',
            'password': 'R8!mZ4@qL2#vB7$w',
        })
        self.assertEqual(relogin.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {relogin.data["token"]}')
        fetched = self.client.get(f'/api/worklogs/{entry_id}/')
        self.assertEqual(fetched.status_code, status.HTTP_200_OK)
        self.assertEqual(fetched.data['status'], 'Done')

        # Another employee cannot read or delete this record
        self.client.force_authenticate(user=self.employee)
        self.assertEqual(self.client.get(f'/api/worklogs/{entry_id}/').status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(self.client.delete(f'/api/worklogs/{entry_id}/').status_code, status.HTTP_404_NOT_FOUND)


class SeedDataCommandTestCase(TestCase):
    @override_settings(DEBUG=True)
    def test_seed_data_creates_no_users_or_sample_activity(self):
        call_command('seed_data')

        self.assertFalse(User.objects.exists())
        self.assertFalse(WorklogEntry.objects.exists())
        self.assertFalse(LearningTopic.objects.exists())
        self.assertTrue(Category.objects.filter(is_default=True).exists())
        self.assertTrue(LearningTrack.objects.filter(user__isnull=True).exists())

    @override_settings(DEBUG=False)
    def test_seed_data_refuses_to_run_outside_debug_mode(self):
        with self.assertRaises(CommandError):
            call_command('seed_data')
