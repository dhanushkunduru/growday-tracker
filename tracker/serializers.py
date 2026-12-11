from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import Q
from django.utils.encoding import force_str
from django.utils.http import urlsafe_base64_decode

from .email_utils import email_verification_token_generator
from .models import User, Category, WorklogEntry, LearningTrack, LearningTopic
from .time_utils import (
    calculate_duration_minutes,
    detect_overlaps,
    minutes_to_hhmm,
    time_to_minutes
)


class UserRegistrationSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    email = serializers.EmailField()
    first_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    last_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    department = serializers.CharField(max_length=100, required=False, allow_blank=True)

    def validate_username(self, value):
        username = value.strip().lower()
        if User.objects.filter(username__iexact=username).exists():
            raise serializers.ValidationError('A user with this username already exists.')
        return username

    def validate_email(self, value):
        email = value.strip().lower()
        if email and User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError('A user with this email already exists.')
        return email

    def validate(self, attrs):
        user = User(
            username=attrs['username'],
            email=attrs.get('email', ''),
            first_name=attrs.get('first_name', ''),
            last_name=attrs.get('last_name', ''),
            department=attrs.get('department', 'Engineering'),
        )
        try:
            validate_password(attrs['password'], user=user)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({'password': exc.messages}) from exc
        return attrs


class EmailAddressSerializer(serializers.Serializer):
    email = serializers.EmailField()


class EmailVerificationConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()

    def validate(self, attrs):
        try:
            user_id = force_str(urlsafe_base64_decode(attrs['uid']))
            user = User.objects.get(pk=user_id)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist) as exc:
            raise serializers.ValidationError(
                {'token': 'This verification link is invalid or expired.'}
            ) from exc

        if not email_verification_token_generator.check_token(user, attrs['token']):
            raise serializers.ValidationError(
                {'token': 'This verification link is invalid or expired.'}
            )
        attrs['user'] = user
        return attrs


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        try:
            user_id = force_str(urlsafe_base64_decode(attrs['uid']))
            user = User.objects.get(pk=user_id)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist) as exc:
            raise serializers.ValidationError(
                {'token': 'This password reset link is invalid or expired.'}
            ) from exc

        if not default_token_generator.check_token(user, attrs['token']):
            raise serializers.ValidationError(
                {'token': 'This password reset link is invalid or expired.'}
            )

        try:
            validate_password(attrs['new_password'], user=user)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({'new_password': exc.messages}) from exc

        attrs['user'] = user
        return attrs


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'role',
            'department',
            'phone',
            'is_email_verified',
        ]
        read_only_fields = ['id', 'is_email_verified']


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'color', 'is_default', 'created_by']
        read_only_fields = ['id', 'created_by', 'is_default']

    def validate_name(self, value):
        name = value.strip()
        request = self.context.get('request')
        categories = Category.objects.filter(name__iexact=name)
        if request is not None:
            categories = categories.filter(
                Q(is_default=True) | Q(created_by=request.user)
            )
        if self.instance:
            categories = categories.exclude(pk=self.instance.pk)
        if categories.exists():
            raise serializers.ValidationError('A category with this name already exists.')
        return name


class WorklogEntrySerializer(serializers.ModelSerializer):
    user_name = serializers.ReadOnlyField(source='user.username')
    planned_time_display = serializers.SerializerMethodField()
    actual_time_display = serializers.SerializerMethodField()
    difference_minutes = serializers.SerializerMethodField()
    difference_display = serializers.SerializerMethodField()
    overlap_warnings = serializers.SerializerMethodField()

    class Meta:
        model = WorklogEntry
        fields = [
            'id',
            'user',
            'user_name',
            'date',
            'category',
            'tasks',
            'outcome',
            'section',
            'priority',
            'status',
            'total_planned_time',
            'start_time',
            'end_time',
            'total_actual_time',
            'remarks',
            'is_manual_time',
            'is_break',
            'created_at',
            'updated_at',
            'planned_time_display',
            'actual_time_display',
            'difference_minutes',
            'difference_display',
            'overlap_warnings',
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']

    def validate_category(self, value):
        request = self.context.get('request')
        if request is None:
            return value

        categories = Category.objects.filter(name__iexact=value)
        if not request.user.is_superuser:
            categories = categories.filter(
                Q(is_default=True) | Q(created_by=request.user)
            )
        category = categories.first()
        if category is None:
            raise serializers.ValidationError(
                'Choose a shared default category or one of your own categories.'
            )
        return category.name

    def validate_tasks(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Tasks description cannot be blank.')
        return cleaned

    def validate_outcome(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Outcome cannot be blank.')
        return cleaned

    def get_planned_time_display(self, obj):
        return minutes_to_hhmm(obj.total_planned_time)

    def get_actual_time_display(self, obj):
        return minutes_to_hhmm(obj.total_actual_time)

    def get_difference_minutes(self, obj):
        return obj.total_actual_time - obj.total_planned_time

    def get_difference_display(self, obj):
        diff = obj.total_actual_time - obj.total_planned_time
        return minutes_to_hhmm(diff)

    def get_overlap_warnings(self, obj):
        if not obj.date or not obj.start_time or not obj.end_time or not obj.user_id:
            return []
        date_entries_map = self.context.get('date_entries_map')
        if date_entries_map is not None:
            same_day_entries = [
                entry for entry in date_entries_map.get((obj.user_id, obj.date), ())
                if entry.id != obj.id
            ]
        else:
            same_day_entries = list(
                WorklogEntry.objects.filter(user_id=obj.user_id, date=obj.date).exclude(id=obj.id)
            )
        return detect_overlaps(same_day_entries + [obj])

    def validate(self, data):
        start_time = data.get('start_time', getattr(self.instance, 'start_time', None))
        end_time = data.get('end_time', getattr(self.instance, 'end_time', None))
        total_actual_time = data.get('total_actual_time')
        is_manual_time = data.get('is_manual_time', getattr(self.instance, 'is_manual_time', False))
        total_planned_time = data.get(
            'total_planned_time',
            getattr(self.instance, 'total_planned_time', 0),
        )

        if total_planned_time is not None and total_planned_time < 0:
            raise serializers.ValidationError({"total_planned_time": "Planned time cannot be negative."})
        if total_planned_time is not None and total_planned_time > 10080:
            raise serializers.ValidationError({"total_planned_time": "Planned time cannot exceed 10,080 minutes (7 days)."})

        if total_actual_time is not None and total_actual_time < 0:
            raise serializers.ValidationError({"total_actual_time": "Actual time cannot be negative."})
        if total_actual_time is not None and total_actual_time > 1440:
            raise serializers.ValidationError({"total_actual_time": "Actual time cannot exceed 1,440 minutes (24 hours)."})

        # Auto calculate actual time if start_time and end_time provided and not explicitly manually entered
        if start_time and end_time:
            computed = calculate_duration_minutes(start_time, end_time)
            if total_actual_time is None or not is_manual_time:
                data['total_actual_time'] = computed
                data['is_manual_time'] = False
            else:
                if total_actual_time != computed:
                    data['is_manual_time'] = True
        elif total_actual_time is not None and total_actual_time > 0:
            data['is_manual_time'] = True

        return data


class LearningTopicSerializer(serializers.ModelSerializer):
    track_name = serializers.ReadOnlyField(source='track.name')
    track_color = serializers.ReadOnlyField(source='track.color')
    time_invested_display = serializers.SerializerMethodField()

    class Meta:
        model = LearningTopic
        fields = [
            'id',
            'track',
            'track_name',
            'track_color',
            'user',
            'module_or_topic',
            'learning_objective',
            'current_status',
            'date_started',
            'target_completion_date',
            'actual_completion_date',
            'progress_percentage',
            'time_invested_minutes',
            'time_invested_display',
            'what_i_learned',
            'what_i_still_need_to_learn',
            'next_learning_action',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']

    def get_time_invested_display(self, obj):
        return minutes_to_hhmm(obj.time_invested_minutes)

    def validate_module_or_topic(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Module or topic name cannot be blank.')
        return cleaned

    def validate_progress_percentage(self, value):
        if value < 0 or value > 100:
            raise serializers.ValidationError("Progress percentage must be between 0 and 100.")
        return value

    def validate_time_invested_minutes(self, value):
        if value < 0:
            raise serializers.ValidationError("Time invested cannot be negative.")
        if value > 100000:
            raise serializers.ValidationError("Time invested value is unreasonably large.")
        return value

    def validate_track(self, value):
        request = self.context.get('request')
        if request and request.user.is_authenticated and not request.user.is_superuser:
            if value.user_id not in (None, request.user.id):
                raise serializers.ValidationError(
                    'You can only add topics to your own track or a shared template.'
                )
        return value

    def validate(self, attrs):
        date_started = attrs.get('date_started', getattr(self.instance, 'date_started', None))
        target_date = attrs.get(
            'target_completion_date',
            getattr(self.instance, 'target_completion_date', None),
        )
        actual_date = attrs.get(
            'actual_completion_date',
            getattr(self.instance, 'actual_completion_date', None),
        )
        if date_started and target_date and target_date < date_started:
            raise serializers.ValidationError({
                'target_completion_date': 'Target completion date cannot be earlier than start date.'
            })
        if date_started and actual_date and actual_date < date_started:
            raise serializers.ValidationError({
                'actual_completion_date': 'Actual completion date cannot be earlier than start date.'
            })
        return attrs


class LearningTrackSerializer(serializers.ModelSerializer):
    topics = serializers.SerializerMethodField()
    total_topics = serializers.SerializerMethodField()
    completed_topics = serializers.SerializerMethodField()
    in_progress_topics = serializers.SerializerMethodField()
    average_progress = serializers.SerializerMethodField()
    total_time_invested = serializers.SerializerMethodField()
    total_time_display = serializers.SerializerMethodField()

    class Meta:
        model = LearningTrack
        fields = [
            'id',
            'user',
            'name',
            'description',
            'icon',
            'color',
            'created_at',
            'topics',
            'total_topics',
            'completed_topics',
            'in_progress_topics',
            'average_progress',
            'total_time_invested',
            'total_time_display',
        ]
        read_only_fields = ['id', 'user', 'created_at']

    def validate_name(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError('Track name cannot be blank.')
        return cleaned

    def _visible_topics(self, obj):
        topics = obj.topics.all()
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return topics.none()

        user = request.user
        if user.role == User.ROLE_EMPLOYEE and not user.is_superuser:
            return topics.filter(user=user)

        target_user_id = request.query_params.get('user_id')
        if target_user_id:
            return topics.filter(user_id=target_user_id)
        return topics

    def get_topics(self, obj):
        topics = self._visible_topics(obj)
        return LearningTopicSerializer(
            topics,
            many=True,
            context=self.context,
        ).data

    def get_total_topics(self, obj):
        return self._visible_topics(obj).count()

    def get_completed_topics(self, obj):
        return self._visible_topics(obj).filter(current_status='Completed').count()

    def get_in_progress_topics(self, obj):
        return self._visible_topics(obj).filter(current_status='In Progress').count()

    def get_average_progress(self, obj):
        topics = list(self._visible_topics(obj))
        if not topics:
            return 0
        total = sum(t.progress_percentage for t in topics)
        return round(total / len(topics))

    def get_total_time_invested(self, obj):
        return sum(t.time_invested_minutes for t in self._visible_topics(obj))

    def get_total_time_display(self, obj):
        return minutes_to_hhmm(self.get_total_time_invested(obj))
