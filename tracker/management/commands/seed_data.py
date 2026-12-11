from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from tracker.models import Category, LearningTrack
from tracker.views import DEFAULT_CATEGORIES


DEFAULT_TRACKS = (
    {
        'name': 'HTML and CSS',
        'description': 'Semantic markup, responsive layouts, and accessible styling.',
        'icon': 'layout',
        'color': '#e34c26',
    },
    {
        'name': 'JavaScript',
        'description': 'Core language features, asynchronous programming, and browser APIs.',
        'icon': 'code',
        'color': '#f7df1e',
    },
    {
        'name': 'React.js',
        'description': 'Components, state management, and frontend application patterns.',
        'icon': 'atom',
        'color': '#61dafb',
    },
    {
        'name': 'Python',
        'description': 'Python fundamentals, collections, and application development.',
        'icon': 'terminal',
        'color': '#3776ab',
    },
    {
        'name': 'Django',
        'description': 'Django models, APIs, authentication, and database patterns.',
        'icon': 'layers',
        'color': '#092e20',
    },
    {
        'name': 'SQLite and SQL',
        'description': 'Relational data, SQL queries, and database design.',
        'icon': 'database',
        'color': '#003b57',
    },
    {
        'name': 'Generative AI',
        'description': 'Language models, prompt design, and retrieval-augmented systems.',
        'icon': 'sparkles',
        'color': '#8b5cf6',
    },
)


class Command(BaseCommand):
    help = 'Seeds shared categories and empty learning track templates for local development.'

    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError('seed_data is restricted to DEBUG mode.')

        categories_created = 0
        for category in DEFAULT_CATEGORIES:
            _, created = Category.objects.get_or_create(
                name=category['name'],
                defaults={
                    'color': category['color'],
                    'is_default': True,
                },
            )
            categories_created += int(created)

        tracks_created = 0
        for track_data in DEFAULT_TRACKS:
            _, created = LearningTrack.objects.get_or_create(
                name=track_data['name'],
                user=None,
                defaults={
                    'description': track_data['description'],
                    'icon': track_data['icon'],
                    'color': track_data['color'],
                },
            )
            tracks_created += int(created)

        self.stdout.write(
            self.style.SUCCESS(
                f'Seeded {categories_created} shared categories and '
                f'{tracks_created} empty learning track templates.'
            )
        )
