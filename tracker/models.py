from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone


class User(AbstractUser):
    ROLE_EMPLOYEE = 'employee'
    ROLE_MANAGER = 'manager'
    ROLE_CHOICES = [
        (ROLE_EMPLOYEE, 'Employee'),
        (ROLE_MANAGER, 'Manager'),
    ]

    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default=ROLE_EMPLOYEE)
    department = models.CharField(max_length=100, blank=True, default='Engineering')
    phone = models.CharField(max_length=30, blank=True, default='')
    is_email_verified = models.BooleanField(default=True)

    class Meta(AbstractUser.Meta):
        constraints = [
            models.UniqueConstraint(
                models.functions.Lower('email'),
                condition=~models.Q(email=''),
                name='unique_nonempty_user_email',
            ),
        ]

    def is_manager_user(self):
        return self.role == self.ROLE_MANAGER

    def is_employee_user(self):
        return self.role == self.ROLE_EMPLOYEE

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"


class Category(models.Model):
    name = models.CharField(max_length=100)
    color = models.CharField(max_length=30, default='#3b82f6')
    is_default = models.BooleanField(default=False)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='custom_categories')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['name']
        verbose_name_plural = 'Categories'
        constraints = [
            models.UniqueConstraint(
                models.functions.Lower('name'),
                condition=models.Q(is_default=True),
                name='unique_default_category_name',
            ),
            models.UniqueConstraint(
                models.functions.Lower('name'),
                'created_by',
                condition=models.Q(created_by__isnull=False),
                name='unique_owner_category_name',
            ),
        ]

    def __str__(self):
        return self.name


class WorklogEntry(models.Model):
    PRIORITY_HIGH = 'High'
    PRIORITY_MEDIUM = 'Medium'
    PRIORITY_LOW = 'Low'
    PRIORITY_CHOICES = [
        (PRIORITY_HIGH, 'High'),
        (PRIORITY_MEDIUM, 'Medium'),
        (PRIORITY_LOW, 'Low'),
    ]

    STATUS_NOT_STARTED = 'Not Started'
    STATUS_IN_PROGRESS = 'In Progress'
    STATUS_DONE = 'Done'
    STATUS_BLOCKED = 'Blocked'
    STATUS_CHOICES = [
        (STATUS_NOT_STARTED, 'Not Started'),
        (STATUS_IN_PROGRESS, 'In Progress'),
        (STATUS_DONE, 'Done'),
        (STATUS_BLOCKED, 'Blocked'),
    ]

    # Exact Google Sheet 12 columns
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='worklogs')
    date = models.DateField(default=timezone.now, db_index=True)
    category = models.CharField(max_length=100, db_index=True)
    tasks = models.TextField(help_text="Short description of the activity")
    outcome = models.TextField(help_text="Describe the specific result, concept learned, or work completed")
    section = models.CharField(max_length=255, blank=True, default='', help_text="Optional module, course, chapter, or topic name")
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default=PRIORITY_MEDIUM)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_NOT_STARTED)
    total_planned_time = models.IntegerField(default=0, help_text="Duration planned for the task in minutes")
    start_time = models.TimeField(null=True, blank=True, help_text="Actual time the task began")
    end_time = models.TimeField(null=True, blank=True, help_text="Actual time the task finished")
    total_actual_time = models.IntegerField(default=0, help_text="Total actual duration in minutes")
    remarks = models.TextField(blank=True, default='', help_text="Challenges, pending topics, notes, or next steps")

    # Operational flags
    is_manual_time = models.BooleanField(default=False, help_text="Indicates whether actual time was manually adjusted")
    is_break = models.BooleanField(default=False, help_text="Breaks are excluded from productive working time totals")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-date', 'start_time', 'id']

    def __str__(self):
        return f"{self.date} - {self.tasks[:30]} ({self.status})"


class LearningTrack(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='learning_tracks', null=True, blank=True)
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, default='')
    icon = models.CharField(max_length=50, blank=True, default='code')
    color = models.CharField(max_length=30, blank=True, default='#4f46e5')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['id']

    def __str__(self):
        return self.name


class LearningTopic(models.Model):
    STATUS_NOT_STARTED = 'Not Started'
    STATUS_IN_PROGRESS = 'In Progress'
    STATUS_COMPLETED = 'Completed'
    STATUS_ON_HOLD = 'On Hold'
    STATUS_CHOICES = [
        (STATUS_NOT_STARTED, 'Not Started'),
        (STATUS_IN_PROGRESS, 'In Progress'),
        (STATUS_COMPLETED, 'Completed'),
        (STATUS_ON_HOLD, 'On Hold'),
    ]

    track = models.ForeignKey(LearningTrack, on_delete=models.CASCADE, related_name='topics')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='learning_topics')
    module_or_topic = models.CharField(max_length=255)
    learning_objective = models.TextField(blank=True, default='')
    current_status = models.CharField(max_length=30, choices=STATUS_CHOICES, default=STATUS_NOT_STARTED)
    date_started = models.DateField(null=True, blank=True)
    target_completion_date = models.DateField(null=True, blank=True)
    actual_completion_date = models.DateField(null=True, blank=True)
    progress_percentage = models.IntegerField(default=0)  # 0 to 100
    time_invested_minutes = models.IntegerField(default=0)
    what_i_learned = models.TextField(blank=True, default='')
    what_i_still_need_to_learn = models.TextField(blank=True, default='')
    next_learning_action = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['track', 'id']

    def __str__(self):
        return f"{self.track.name} - {self.module_or_topic}"
