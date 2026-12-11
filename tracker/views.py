import csv
import logging
import smtplib
from datetime import datetime, date, timedelta
from io import BytesIO

from django.db import DatabaseError, IntegrityError, connection, transaction
from django.db.models import Q, Sum, Count
from django.http import HttpResponse
from django.utils import timezone
from rest_framework import viewsets, permissions, status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

from .models import User, Category, WorklogEntry, LearningTrack, LearningTopic
from .authentication import is_token_expired
from .email_utils import send_email_verification, send_password_reset_email
from .serializers import (
    UserSerializer,
    UserRegistrationSerializer,
    EmailAddressSerializer,
    EmailVerificationConfirmSerializer,
    PasswordResetConfirmSerializer,
    CategorySerializer,
    WorklogEntrySerializer,
    LearningTrackSerializer,
    LearningTopicSerializer,
)
from .permissions import CategoryPermission, IsEmployeeOrManagerReadOnly
from .time_utils import (
    calculate_union_working_time,
    detect_overlaps,
    minutes_to_hhmm,
    time_to_minutes,
    get_remaining_workday_minutes,
    TOTAL_WORKDAY_MINUTES,
)

logger = logging.getLogger(__name__)


def safe_spreadsheet_text(value):
    """Prevent exported user text from being interpreted as a spreadsheet formula."""
    text = '' if value is None else str(value)
    if text.startswith(('=', '+', '-', '@', '\t', '\r')) or text.lstrip(' ').startswith(('=', '+', '-', '@')):
        return "'" + text
    return text


def _parse_int_param(value, field_name):
    try:
        parsed = int(value)
    except (TypeError, ValueError) as exc:
        raise ValidationError({field_name: f'{field_name} must be a valid integer.'}) from exc
    if parsed <= 0:
        raise ValidationError({field_name: f'{field_name} must be a positive integer.'})
    return parsed


def _parse_iso_date(value, field_name):
    try:
        return datetime.strptime(value, '%Y-%m-%d').date()
    except (TypeError, ValueError) as exc:
        raise ValidationError({field_name: 'Enter a valid date in YYYY-MM-DD format.'}) from exc


def _resolve_target_user(request):
    user = request.user
    target_user_id = request.query_params.get('user_id')
    if user.role == User.ROLE_EMPLOYEE and not user.is_superuser:
        return user
    if target_user_id:
        uid = _parse_int_param(target_user_id, 'user_id')
        target_user = User.objects.filter(id=uid).first()
        if target_user is None:
            raise NotFound('Requested employee account was not found.')
        return target_user
    return User.objects.filter(role=User.ROLE_EMPLOYEE, is_active=True).order_by('id').first() or user


class WorklogPagination(PageNumberPagination):
    page_size = 25
    page_size_query_param = 'page_size'
    max_page_size = 100


class OptionalPageNumberPagination(PageNumberPagination):
    page_size = 50
    page_size_query_param = 'page_size'
    max_page_size = 100

    def paginate_queryset(self, queryset, request, view=None):
        if 'page' not in request.query_params and 'page_size' not in request.query_params:
            return None
        return super().paginate_queryset(queryset, request, view=view)


class HealthCheckView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        try:
            with connection.cursor() as cursor:
                cursor.execute('SELECT 1')
                cursor.fetchone()
        except DatabaseError:
            logger.exception('Database health check failed')
            return Response(
                {'status': 'unavailable', 'database': 'unavailable'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response({'status': 'ok', 'database': 'ok'})


# Default categories matching user's Google Sheet
DEFAULT_CATEGORIES = [
    {"name": "HTML/CSS Learning", "color": "#e34c26"},
    {"name": "JavaScript Learning", "color": "#f7df1e"},
    {"name": "React.js Learning", "color": "#61dafb"},
    {"name": "Python Learning", "color": "#3776ab"},
    {"name": "Django Learning", "color": "#092e20"},
    {"name": "SQLite/SQL Learning", "color": "#003b57"},
    {"name": "GenAI Course", "color": "#8b5cf6"},
    {"name": "Mentoring", "color": "#10b981"},
    {"name": "Student Monitoring", "color": "#f59e0b"},
    {"name": "Meetings", "color": "#3b82f6"},
    {"name": "Administrative Work", "color": "#64748b"},
    {"name": "Other", "color": "#94a3b8"},
]


class AuthViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]
    throttle_scope = 'auth'
    public_actions = {
        'login',
        'register',
        'setup_status',
        'password_reset',
        'password_reset_confirm',
        'email_verification',
        'email_verification_confirm',
    }

    def get_permissions(self):
        if self.action in self.public_actions:
            return [permissions.AllowAny()]
        return super().get_permissions()

    def get_authenticators(self):
        action_name = getattr(self, 'action', None)
        if action_name is None and getattr(self, 'request', None) is not None:
            action_name = self.action_map.get(self.request.method.lower())
        if action_name in self.public_actions:
            return []
        return super().get_authenticators()

    def get_throttles(self):
        if self.action in self.public_actions:
            return [ScopedRateThrottle()]
        return super().get_throttles()

    @action(detail=False, methods=['post'])
    def login(self, request):
        username = request.data.get('username', '').strip()
        password = request.data.get('password', '')

        if not username or not password:
            return Response(
                {"detail": "Please provide both username and password."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Allow login via username or email
        user = User.objects.filter(Q(username__iexact=username) | Q(email__iexact=username)).first()
        if user and user.check_password(password):
            if not user.is_email_verified:
                return Response(
                    {'detail': 'Verify your email address before signing in.'},
                    status=status.HTTP_403_FORBIDDEN,
                )
            token = Token.objects.filter(user=user).first()
            if token and is_token_expired(token):
                token.delete()
            token, _ = Token.objects.get_or_create(user=user)
            return Response({
                "token": token.key,
                "user": UserSerializer(user).data
            })
        return Response(
            {"detail": "Invalid credentials. Please verify your username and password."},
            status=status.HTTP_401_UNAUTHORIZED
        )

    @action(detail=False, methods=['post'])
    def register(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        account = serializer.validated_data

        try:
            with transaction.atomic():
                user = User.objects.create_user(
                    username=account['username'],
                    email=account.get('email', ''),
                    password=account['password'],
                    role=User.ROLE_EMPLOYEE,
                    first_name=account.get('first_name', ''),
                    last_name=account.get('last_name', ''),
                    department=account.get('department') or 'Engineering',
                    is_email_verified=False,
                )
                send_email_verification(user)
        except IntegrityError:
            return Response(
                {'detail': 'An account with these details already exists.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except (smtplib.SMTPException, OSError):
            logger.exception('Could not send account verification email')
            return Response(
                {'detail': 'Email delivery is temporarily unavailable. Please try again later.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response(
            {'detail': 'Check your email to verify your account before signing in.'},
            status=status.HTTP_201_CREATED,
        )

    @action(detail=False, methods=['post'])
    def email_verification(self, request):
        serializer = EmailAddressSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = User.objects.filter(
            email__iexact=serializer.validated_data['email'],
            is_email_verified=False,
        ).first()
        if user:
            try:
                send_email_verification(user)
            except (smtplib.SMTPException, OSError):
                logger.exception('Could not resend account verification email')
        return Response(
            {'detail': 'If an unverified account matches that email, a verification link will be sent.'},
            status=status.HTTP_202_ACCEPTED,
        )

    @action(detail=False, methods=['post'])
    def email_verification_confirm(self, request):
        serializer = EmailVerificationConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        if not user.is_email_verified:
            user.is_email_verified = True
            user.save(update_fields=['is_email_verified'])
        Token.objects.filter(user=user).delete()
        return Response({'detail': 'Email verified. You can now sign in.'})

    @action(detail=False, methods=['post'])
    def password_reset(self, request):
        serializer = EmailAddressSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = User.objects.filter(
            email__iexact=serializer.validated_data['email'],
            is_email_verified=True,
        ).first()
        if user:
            try:
                send_password_reset_email(user)
            except (smtplib.SMTPException, OSError):
                logger.exception('Could not send password reset email')
        return Response(
            {'detail': 'If a verified account matches that email, password reset instructions will be sent.'},
            status=status.HTTP_202_ACCEPTED,
        )

    @action(detail=False, methods=['post'])
    def password_reset_confirm(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        user.set_password(serializer.validated_data['new_password'])
        user.save(update_fields=['password'])
        Token.objects.filter(user=user).delete()
        return Response({'detail': 'Password reset. Sign in with your new password.'})

    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def logout(self, request):
        token = request.auth
        if isinstance(token, Token):
            token.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def me(self, request):
        return Response({
            "user": UserSerializer(request.user).data
        })

    @action(detail=False, methods=['post'], permission_classes=[permissions.AllowAny])
    def setup_status(self, request):
        """Checks if initial users and default data exist."""
        has_users = User.objects.exists()
        has_employee = User.objects.filter(role='employee').exists()
        has_manager = User.objects.filter(role='manager').exists()
        return Response({
            "has_users": has_users,
            "has_employee": has_employee,
            "has_manager": has_manager,
        })


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [CategoryPermission]

    def get_queryset(self):
        # Auto-create default categories if none exist
        if not Category.objects.filter(is_default=True).exists():
            for cat in DEFAULT_CATEGORIES:
                Category.objects.get_or_create(
                    name=cat['name'],
                    defaults={'color': cat['color'], 'is_default': True}
                )
        user = self.request.user
        if user.role == User.ROLE_MANAGER or user.is_superuser:
            return Category.objects.all()
        return Category.objects.filter(Q(is_default=True) | Q(created_by=user))

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class WorklogEntryViewSet(viewsets.ModelViewSet):
    serializer_class = WorklogEntrySerializer
    permission_classes = [IsEmployeeOrManagerReadOnly]
    pagination_class = WorklogPagination

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        items = list(page if page is not None else queryset[:100])

        # Prefetch same-day entries once per page to avoid N+1 queries in overlap_warnings
        date_entries_map = {}
        pairs = {(entry.user_id, entry.date) for entry in items if entry.user_id and entry.date}
        if pairs:
            pair_filter = Q()
            for uid, entry_date in pairs:
                pair_filter |= Q(user_id=uid, date=entry_date)
            for entry in WorklogEntry.objects.filter(pair_filter).only(
                'id', 'user_id', 'date', 'start_time', 'end_time', 'tasks'
            ):
                date_entries_map.setdefault((entry.user_id, entry.date), []).append(entry)

        context = self.get_serializer_context()
        context['date_entries_map'] = date_entries_map
        serializer = self.get_serializer(items, many=True, context=context)
        if page is not None:
            return self.get_paginated_response(serializer.data)
        return Response(serializer.data)

    def get_queryset(self):
        user = self.request.user
        queryset = WorklogEntry.objects.select_related('user').all()

        # If employee, show employee's worklogs.
        # If manager, can view target user if user_id param passed, or all employee logs
        target_user_id = self.request.query_params.get('user_id')
        if user.role == User.ROLE_EMPLOYEE and not user.is_superuser:
            queryset = queryset.filter(user=user)
        elif target_user_id:
            queryset = queryset.filter(user_id=_parse_int_param(target_user_id, 'user_id'))

        # Filters
        date_param = self.request.query_params.get('date')
        if date_param:
            queryset = queryset.filter(date=_parse_iso_date(date_param, 'date'))

        start_date_str = self.request.query_params.get('start_date')
        end_date_str = self.request.query_params.get('end_date')
        start_date = _parse_iso_date(start_date_str, 'start_date') if start_date_str else None
        end_date = _parse_iso_date(end_date_str, 'end_date') if end_date_str else None
        if start_date and end_date and end_date < start_date:
            raise ValidationError({'end_date': 'End date cannot be earlier than start date.'})
        if start_date:
            queryset = queryset.filter(date__gte=start_date)
        if end_date:
            queryset = queryset.filter(date__lte=end_date)

        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category__iexact=category)

        priority = self.request.query_params.get('priority')
        if priority:
            queryset = queryset.filter(priority__iexact=priority)

        status_param = self.request.query_params.get('status')
        if status_param:
            queryset = queryset.filter(status__iexact=status_param)

        section = self.request.query_params.get('section')
        if section:
            queryset = queryset.filter(section__icontains=section)

        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(tasks__icontains=search) |
                Q(outcome__icontains=search) |
                Q(section__icontains=search) |
                Q(remarks__icontains=search) |
                Q(category__icontains=search)
            )

        # Ordering
        ordering = self.request.query_params.get('ordering', '-date')
        allowed_orderings = [
            'date', '-date', 'start_time', '-start_time',
            'total_actual_time', '-total_actual_time',
            'total_planned_time', '-total_planned_time',
            'priority', '-priority', 'status', '-status'
        ]
        if ordering in allowed_orderings:
            queryset = queryset.order_by(ordering, 'id')
        else:
            queryset = queryset.order_by('-date', 'start_time', 'id')

        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get'])
    def overlap_check(self, request):
        """Checks for overlaps on a specific date for the allowed target user."""
        date_param = request.query_params.get('date')
        target_date = (
            _parse_iso_date(date_param, 'date')
            if date_param
            else timezone.now().date()
        )
        if request.user.role == User.ROLE_EMPLOYEE and not request.user.is_superuser:
            user_id = request.user.id
        else:
            raw_user_id = request.query_params.get('user_id')
            user_id = _parse_int_param(raw_user_id, 'user_id') if raw_user_id else request.user.id

        entries = WorklogEntry.objects.filter(user_id=user_id, date=target_date)
        overlaps = detect_overlaps(entries)
        return Response({"date": target_date.strftime('%Y-%m-%d'), "overlaps": overlaps, "count": len(overlaps)})

    @action(detail=False, methods=['get'])
    def export_csv(self, request):
        """Exports filtered worklog entries as CSV with all 12 columns."""
        queryset = self.filter_queryset(self.get_queryset())[:5000]
        response = HttpResponse(content_type='text/csv; charset=utf-8')
        response['Content-Disposition'] = f'attachment; filename="worklog_export_{timezone.now().strftime("%Y%m%d_%H%M%S")}.csv"'

        writer = csv.writer(response)
        # Exact 12 Google Sheet columns
        headers = [
            'Date',
            'Category',
            'Tasks',
            'Outcome (As Specific as Possible)',
            'Section',
            'Priority',
            'Status',
            'Total Planned Time (Minutes)',
            'Start Time',
            'End Time',
            'Total Actual Time (Minutes)',
            'Remarks'
        ]
        writer.writerow(headers)

        for entry in queryset:
            writer.writerow([
                entry.date.strftime('%Y-%m-%d') if entry.date else '',
                safe_spreadsheet_text(entry.category),
                safe_spreadsheet_text(entry.tasks),
                safe_spreadsheet_text(entry.outcome),
                safe_spreadsheet_text(entry.section),
                safe_spreadsheet_text(entry.priority),
                safe_spreadsheet_text(entry.status),
                entry.total_planned_time,
                entry.start_time.strftime('%H:%M') if entry.start_time else '',
                entry.end_time.strftime('%H:%M') if entry.end_time else '',
                entry.total_actual_time,
                safe_spreadsheet_text(entry.remarks)
            ])

        return response

    @action(detail=False, methods=['get'])
    def export_excel(self, request):
        """Exports filtered worklog entries as formatted Excel (.xlsx) with all 12 columns."""
        queryset = self.filter_queryset(self.get_queryset())[:5000]
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Worklog Tracker"

        # Styles
        header_fill = PatternFill(start_color="1E293B", end_color="1E293B", fill_type="solid")
        header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
        total_fill = PatternFill(start_color="F1F5F9", end_color="F1F5F9", fill_type="solid")
        total_font = Font(name="Calibri", size=11, bold=True, color="0F172A")
        thin_border = Border(
            left=Side(style='thin', color='E2E8F0'),
            right=Side(style='thin', color='E2E8F0'),
            top=Side(style='thin', color='E2E8F0'),
            bottom=Side(style='thin', color='E2E8F0')
        )

        headers = [
            'Date',
            'Category',
            'Tasks',
            'Outcome (As Specific as Possible)',
            'Section',
            'Priority',
            'Status',
            'Total Planned Time (Min)',
            'Start Time',
            'End Time',
            'Total Actual Time (Min)',
            'Remarks'
        ]

        ws.append(headers)
        for col_idx in range(1, 13):
            cell = ws.cell(row=1, column=col_idx)
            cell.fill = header_fill
            cell.font = header_font
            cell.alignment = Alignment(horizontal="center", vertical="center")

        total_planned = 0
        total_actual = 0

        for row_idx, entry in enumerate(queryset, start=2):
            total_planned += (entry.total_planned_time or 0)
            total_actual += (entry.total_actual_time or 0)
            row_data = [
                entry.date.strftime('%Y-%m-%d') if entry.date else '',
                safe_spreadsheet_text(entry.category),
                safe_spreadsheet_text(entry.tasks),
                safe_spreadsheet_text(entry.outcome),
                safe_spreadsheet_text(entry.section),
                safe_spreadsheet_text(entry.priority),
                safe_spreadsheet_text(entry.status),
                entry.total_planned_time,
                entry.start_time.strftime('%H:%M') if entry.start_time else '',
                entry.end_time.strftime('%H:%M') if entry.end_time else '',
                entry.total_actual_time,
                safe_spreadsheet_text(entry.remarks)
            ]
            ws.append(row_data)
            for col_idx in range(1, 13):
                c = ws.cell(row=row_idx, column=col_idx)
                c.border = thin_border
                c.alignment = Alignment(vertical="center")

        # Summary Row
        summary_row = ws.max_row + 1
        ws.cell(row=summary_row, column=3, value="Total Summary:").font = total_font
        planned_cell = ws.cell(row=summary_row, column=8, value=total_planned)
        planned_cell.font = total_font
        planned_cell.fill = total_fill
        actual_cell = ws.cell(row=summary_row, column=11, value=total_actual)
        actual_cell.font = total_font
        actual_cell.fill = total_fill

        # Auto-adjust column widths
        for col in ws.columns:
            max_len = max(len(str(cell.value or '')) for cell in col)
            col_letter = openpyxl.utils.get_column_letter(col[0].column)
            ws.column_dimensions[col_letter].width = min(max(max_len + 3, 12), 45)

        stream = BytesIO()
        wb.save(stream)
        stream.seek(0)

        response = HttpResponse(
            stream.getvalue(),
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = f'attachment; filename="worklog_export_{timezone.now().strftime("%Y%m%d_%H%M%S")}.xlsx"'
        return response


class LearningTrackViewSet(viewsets.ModelViewSet):
    serializer_class = LearningTrackSerializer
    permission_classes = [IsEmployeeOrManagerReadOnly]
    pagination_class = OptionalPageNumberPagination

    def get_queryset(self):
        user = self.request.user
        target_user_id = self.request.query_params.get('user_id')
        if user.role == User.ROLE_EMPLOYEE and not user.is_superuser:
            return LearningTrack.objects.filter(Q(user=user) | Q(user__isnull=True)).prefetch_related('topics')
        elif target_user_id:
            uid = _parse_int_param(target_user_id, 'user_id')
            return LearningTrack.objects.filter(Q(user_id=uid) | Q(user__isnull=True)).prefetch_related('topics')
        return LearningTrack.objects.all().prefetch_related('topics')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class LearningTopicViewSet(viewsets.ModelViewSet):
    serializer_class = LearningTopicSerializer
    permission_classes = [IsEmployeeOrManagerReadOnly]
    pagination_class = OptionalPageNumberPagination

    def get_queryset(self):
        user = self.request.user
        target_user_id = self.request.query_params.get('user_id')
        queryset = LearningTopic.objects.select_related('track', 'user').all()

        if user.role == User.ROLE_EMPLOYEE and not user.is_superuser:
            queryset = queryset.filter(user=user)
        elif target_user_id:
            queryset = queryset.filter(user_id=_parse_int_param(target_user_id, 'user_id'))

        track_id = self.request.query_params.get('track_id')
        if track_id:
            queryset = queryset.filter(track_id=_parse_int_param(track_id, 'track_id'))

        status_param = self.request.query_params.get('status')
        if status_param:
            queryset = queryset.filter(current_status__iexact=status_param)

        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(module_or_topic__icontains=search) |
                Q(learning_objective__icontains=search) |
                Q(what_i_learned__icontains=search) |
                Q(what_i_still_need_to_learn__icontains=search) |
                Q(next_learning_action__icontains=search)
            )

        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class EmployeeListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role != User.ROLE_MANAGER and not request.user.is_superuser:
            raise PermissionDenied('Only managers and administrators can list employees.')
        employees = User.objects.filter(role=User.ROLE_EMPLOYEE, is_active=True).order_by('first_name', 'username')
        return Response([
            {
                'id': emp.id,
                'username': emp.username,
                'first_name': emp.first_name,
                'last_name': emp.last_name,
                'full_name': f"{emp.first_name} {emp.last_name}".strip() or emp.username,
                'email': emp.email,
                'department': emp.department,
            }
            for emp in employees
        ])


class DashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        period = request.query_params.get('period', 'daily')  # daily, weekly, monthly, custom
        if period not in {'daily', 'weekly', 'monthly', 'custom'}:
            raise ValidationError({'period': 'Period must be daily, weekly, monthly, or custom.'})

        date_str = request.query_params.get('date')
        start_date_str = request.query_params.get('start_date')
        end_date_str = request.query_params.get('end_date')

        target_user = _resolve_target_user(request)
        ref_date = _parse_iso_date(date_str, 'date') if date_str else timezone.now().date()

        if period == 'daily':
            start_date = ref_date
            end_date = ref_date
        elif period == 'weekly':
            # Monday to Sunday of ref_date week
            start_date = ref_date - timedelta(days=ref_date.weekday())
            end_date = start_date + timedelta(days=6)
        elif period == 'monthly':
            start_date = ref_date.replace(day=1)
            next_month = ref_date.replace(day=28) + timedelta(days=4)
            end_date = next_month - timedelta(days=next_month.day)
        elif period == 'custom' and start_date_str and end_date_str:
            start_date = _parse_iso_date(start_date_str, 'start_date')
            end_date = _parse_iso_date(end_date_str, 'end_date')
            if end_date < start_date:
                raise ValidationError({'end_date': 'End date cannot be earlier than start date.'})
            if (end_date - start_date).days > 366:
                raise ValidationError({'end_date': 'Custom date range cannot exceed 366 days.'})
        elif period == 'custom' and (start_date_str or end_date_str):
            single = _parse_iso_date(start_date_str or end_date_str, 'start_date' if start_date_str else 'end_date')
            start_date = single
            end_date = single
        else:
            start_date = ref_date
            end_date = ref_date

        entries_qs = WorklogEntry.objects.filter(
            user=target_user,
            date__gte=start_date,
            date__lte=end_date
        )
        entries_list = list(entries_qs)

        total_tasks = len(entries_list)
        completed_tasks = sum(1 for e in entries_list if e.status == 'Done')
        in_progress_tasks = sum(1 for e in entries_list if e.status == 'In Progress')
        not_started_tasks = sum(1 for e in entries_list if e.status == 'Not Started')
        blocked_tasks = sum(1 for e in entries_list if e.status == 'Blocked')
        pending_tasks = not_started_tasks + blocked_tasks

        # Planned time
        total_planned_minutes = sum(e.total_planned_time or 0 for e in entries_list)

        # Productive actual time: union of intervals without double-counting overlaps and excluding breaks
        productive_actual_minutes = calculate_union_working_time(entries_list, exclude_breaks=True)
        break_minutes = sum((e.total_actual_time or 0) for e in entries_list if e.is_break)

        # Learning hours vs Mentoring/Work hours
        def _is_learning(entry):
            cat = (entry.category or '').lower()
            return 'learning' in cat or 'genai' in cat or 'course' in cat

        learning_entries = [e for e in entries_list if _is_learning(e)]
        learning_minutes = calculate_union_working_time(learning_entries, exclude_breaks=True)

        mentoring_work_entries = [e for e in entries_list if not _is_learning(e)]
        mentoring_minutes = calculate_union_working_time(mentoring_work_entries, exclude_breaks=True)

        # Completion percentage
        completion_percentage = round((completed_tasks / total_tasks * 100)) if total_tasks > 0 else 0

        # Time difference
        time_difference_minutes = productive_actual_minutes - total_planned_minutes

        # Remaining scheduled workday time
        remaining_workday_min = get_remaining_workday_minutes()

        # Check for overlaps
        overlaps = detect_overlaps(entries_list)

        # Charts data
        # 1. Planned vs Actual by date
        # 2. Daily task completion by date
        date_map = {}
        curr = start_date
        while curr <= end_date:
            date_key = curr.strftime('%Y-%m-%d')
            date_map[date_key] = {
                'date': date_key,
                'planned_hours': 0.0,
                'actual_hours': 0.0,
                'completed': 0,
                'in_progress': 0,
                'pending': 0,
                'total': 0,
            }
            curr += timedelta(days=1)

        for entry in entries_list:
            dk = entry.date.strftime('%Y-%m-%d')
            if dk in date_map:
                date_map[dk]['total'] += 1
                if entry.status == 'Done':
                    date_map[dk]['completed'] += 1
                elif entry.status == 'In Progress':
                    date_map[dk]['in_progress'] += 1
                else:
                    date_map[dk]['pending'] += 1
                date_map[dk]['planned_hours'] = round(date_map[dk]['planned_hours'] + (entry.total_planned_time or 0) / 60, 2)
                date_map[dk]['actual_hours'] = round(date_map[dk]['actual_hours'] + (entry.total_actual_time or 0) / 60, 2)

        chart_timeline = list(date_map.values())

        # Category breakdown
        cat_counts = {}
        for entry in entries_list:
            cat = entry.category or 'Other'
            if cat not in cat_counts:
                cat_counts[cat] = {'category': cat, 'minutes': 0, 'hours': 0.0, 'tasks': 0}
            cat_counts[cat]['minutes'] += (entry.total_actual_time or 0)
            cat_counts[cat]['tasks'] += 1
            cat_counts[cat]['hours'] = round(cat_counts[cat]['minutes'] / 60, 2)

        category_distribution = sorted(cat_counts.values(), key=lambda x: x['minutes'], reverse=True)

        # Learning tracks progress
        tracks = LearningTrack.objects.filter(Q(user=target_user) | Q(user__isnull=True)).prefetch_related('topics')
        learning_progress_data = []
        for track in tracks:
            topics = [t for t in track.topics.all() if t.user_id == target_user.id]
            total_top = len(topics)
            comp_top = sum(1 for t in topics if t.current_status == 'Completed')
            avg_prog = round(sum(t.progress_percentage for t in topics) / total_top) if total_top > 0 else 0
            learning_progress_data.append({
                'track': track.name,
                'color': track.color,
                'progress': avg_prog,
                'total_topics': total_top,
                'completed_topics': comp_top,
            })

        return Response({
            'period': period,
            'start_date': start_date.strftime('%Y-%m-%d'),
            'end_date': end_date.strftime('%Y-%m-%d'),
            'target_user': {
                'id': target_user.id,
                'username': target_user.username,
                'name': f"{target_user.first_name} {target_user.last_name}".strip() or target_user.username,
                'role': target_user.role,
            },
            'summary': {
                'total_tasks': total_tasks,
                'completed_tasks': completed_tasks,
                'in_progress_tasks': in_progress_tasks,
                'pending_tasks': pending_tasks,
                'total_planned_minutes': total_planned_minutes,
                'total_planned_display': minutes_to_hhmm(total_planned_minutes),
                'total_planned_hours': round(total_planned_minutes / 60, 2),
                'total_actual_minutes': productive_actual_minutes,
                'total_actual_display': minutes_to_hhmm(productive_actual_minutes),
                'total_actual_hours': round(productive_actual_minutes / 60, 2),
                'break_minutes': break_minutes,
                'break_display': minutes_to_hhmm(break_minutes),
                'learning_minutes': learning_minutes,
                'learning_display': minutes_to_hhmm(learning_minutes),
                'learning_hours': round(learning_minutes / 60, 2),
                'mentoring_minutes': mentoring_minutes,
                'mentoring_display': minutes_to_hhmm(mentoring_minutes),
                'mentoring_hours': round(mentoring_minutes / 60, 2),
                'completion_percentage': completion_percentage,
                'time_difference_minutes': time_difference_minutes,
                'time_difference_display': minutes_to_hhmm(time_difference_minutes),
                'remaining_workday_minutes': remaining_workday_min,
                'remaining_workday_display': minutes_to_hhmm(remaining_workday_min),
                'total_workday_minutes': TOTAL_WORKDAY_MINUTES,
                'total_workday_display': minutes_to_hhmm(TOTAL_WORKDAY_MINUTES),
            },
            'charts': {
                'timeline': chart_timeline,
                'category_distribution': category_distribution,
                'learning_progress': learning_progress_data,
                'status_distribution': [
                    {'name': 'Done', 'value': completed_tasks, 'color': '#2d6a3e'},
                    {'name': 'In Progress', 'value': in_progress_tasks, 'color': '#7da832'},
                    {'name': 'Not Started', 'value': not_started_tasks, 'color': '#94a3b8'},
                    {'name': 'Blocked', 'value': blocked_tasks, 'color': '#dc2626'},
                ]
            },
            'overlaps': overlaps,
        })


class DailySummaryReportView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        date_str = request.query_params.get('date')
        target_user = _resolve_target_user(request)
        target_date = _parse_iso_date(date_str, 'date') if date_str else timezone.now().date()

        entries = WorklogEntry.objects.filter(user=target_user, date=target_date)

        completed_entries = entries.filter(status='Done')
        pending_entries = entries.filter(status__in=['Not Started', 'Blocked', 'In Progress'])

        learning_entries = entries.filter(Q(category__icontains='Learning') | Q(category__icontains='GenAI') | Q(category__icontains='Course'))
        mentoring_admin_entries = entries.exclude(Q(category__icontains='Learning') | Q(category__icontains='GenAI') | Q(category__icontains='Course'))

        learning_time = calculate_union_working_time(learning_entries, exclude_breaks=True)
        mentoring_admin_time = calculate_union_working_time(mentoring_admin_entries, exclude_breaks=True)
        total_time = calculate_union_working_time(entries, exclude_breaks=True)

        # Outcomes and learning completed
        learning_completed = [
            {'category': e.category, 'task': e.tasks, 'outcome': e.outcome, 'section': e.section}
            for e in learning_entries.filter(status='Done') if e.outcome
        ]

        tasks_completed = [
            {'task': e.tasks, 'category': e.category, 'outcome': e.outcome, 'time': minutes_to_hhmm(e.total_actual_time)}
            for e in completed_entries
        ]

        pending_tasks = [
            {'task': e.tasks, 'category': e.category, 'status': e.status, 'priority': e.priority, 'remarks': e.remarks}
            for e in pending_entries
        ]

        challenges = [
            e.remarks for e in entries if e.remarks and ('challenge' in e.remarks.lower() or 'blocked' in e.remarks.lower() or 'issue' in e.remarks.lower() or e.status == 'Blocked')
        ]
        if not challenges:
            # Collect general remarks as notes
            challenges = [e.remarks for e in entries if e.remarks]

        next_steps = [
            e.remarks for e in entries if e.remarks and ('next' in e.remarks.lower() or 'tomorrow' in e.remarks.lower() or 'plan' in e.remarks.lower())
        ]

        return Response({
            'date': target_date.strftime('%d %B %Y'),
            'date_raw': target_date.strftime('%Y-%m-%d'),
            'target_user_id': target_user.id,
            'employee_name': f"{target_user.first_name} {target_user.last_name}".strip() or target_user.username,
            'department': target_user.department,
            'scheduled_hours': '9:05 AM – 6:30 PM',
            'total_actual_hours': minutes_to_hhmm(total_time),
            'tasks_completed': tasks_completed,
            'tasks_completed_count': len(tasks_completed),
            'learning_completed': learning_completed,
            'time_invested_learning': minutes_to_hhmm(learning_time),
            'mentoring_and_admin_time': minutes_to_hhmm(mentoring_admin_time),
            'pending_tasks': pending_tasks,
            'pending_tasks_count': len(pending_tasks),
            'challenges': challenges,
            'next_day_plan': next_steps,
            'entries_count': entries.count()
        })


class WeeklySummaryReportView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        start_date_str = request.query_params.get('start_date')
        target_user = _resolve_target_user(request)

        if start_date_str:
            ref_date = _parse_iso_date(start_date_str, 'start_date')
            start_date = ref_date - timedelta(days=ref_date.weekday())
        else:
            today = timezone.now().date()
            start_date = today - timedelta(days=today.weekday())

        end_date = start_date + timedelta(days=6)
        entries = list(WorklogEntry.objects.filter(user=target_user, date__gte=start_date, date__lte=end_date))

        total_tasks = len(entries)
        completed = sum(1 for e in entries if e.status == 'Done')
        total_productive_minutes = calculate_union_working_time(entries, exclude_breaks=True)
        total_planned_minutes = sum(e.total_planned_time or 0 for e in entries)

        # Daily breakdown
        days = []
        curr = start_date
        while curr <= end_date:
            day_entries = [e for e in entries if e.date == curr]
            day_time = calculate_union_working_time(day_entries, exclude_breaks=True)
            days.append({
                'day': curr.strftime('%A'),
                'date': curr.strftime('%Y-%m-%d'),
                'tasks_count': len(day_entries),
                'completed_count': sum(1 for e in day_entries if e.status == 'Done'),
                'actual_time': minutes_to_hhmm(day_time),
                'actual_minutes': day_time,
            })
            curr += timedelta(days=1)

        return Response({
            'target_user_id': target_user.id,
            'employee_name': f"{target_user.first_name} {target_user.last_name}".strip() or target_user.username,
            'week_range': f"{start_date.strftime('%d %b %Y')} - {end_date.strftime('%d %b %Y')}",
            'start_date': start_date.strftime('%Y-%m-%d'),
            'end_date': end_date.strftime('%Y-%m-%d'),
            'total_tasks': total_tasks,
            'completed_tasks': completed,
            'completion_rate': round(completed / total_tasks * 100) if total_tasks > 0 else 0,
            'total_actual_time': minutes_to_hhmm(total_productive_minutes),
            'total_planned_time': minutes_to_hhmm(total_planned_minutes),
            'daily_breakdown': days,
        })
