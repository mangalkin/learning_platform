from django.contrib import admin
from .models import Users, Topics, Languages, Tasks, Submissions
from .models import Comments

# Змінюємо стандартні написи Django на наші власні
admin.site.site_header = "Панель Викладача | Python Mentor"
admin.site.site_title = "Кабінет Викладача"
admin.site.index_title = "Керування навчальною платформою"

@admin.register(Comments)
class CommentsAdmin(admin.ModelAdmin):
    list_display = ('user', 'task', 'topic', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('text', 'user__username')
    
# Налаштовуємо відображення Користувачів
@admin.register(Users)
class UsersAdmin(admin.ModelAdmin):
    list_display = ('username', 'email', 'role', 'created_at') # Колонки в таблиці
    search_fields = ('username', 'email') # Пошук по імені та пошті
    list_filter = ('role',) # Фільтр збоку (студент чи адмін)
    ordering = ('-created_at',) # Сортування від нових до старих

# Налаштовуємо відображення Задач
@admin.register(Tasks)
class TasksAdmin(admin.ModelAdmin):
    list_display = ('title', 'topic', 'difficulty', 'time_limit')
    search_fields = ('title', 'description')
    list_filter = ('difficulty', 'topic')

# Налаштовуємо відображення Рішень (Submissions) - НАЙВАЖЛИВІШЕ ДЛЯ ВИКЛАДАЧА
@admin.register(Submissions)
class SubmissionsAdmin(admin.ModelAdmin):
    list_display = ('user', 'task', 'status', 'submitted_at')
    search_fields = ('user__username', 'task__title') # Можна шукати рішення конкретного студента!
    list_filter = ('status', 'task__topic') # Фільтр по статусу (прийнято/помилка) і по темах
    readonly_fields = ('submitted_at',) # Захист від випадкової зміни часу здачі
    
    # Робимо так, щоб викладач міг читати код прямо в списку (опціонально)
    # def get_code_snippet(self, obj):
    #     return obj.code[:50] + "..." if len(obj.code) > 50 else obj.code
    # get_code_snippet.short_description = 'Code Snippet'

# Теми та мови залишаємо базовими, їх не так часто треба фільтрувати
admin.site.register(Topics)
admin.site.register(Languages)