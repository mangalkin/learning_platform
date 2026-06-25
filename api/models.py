from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager

# 1. Довідник мов
class Languages(models.Model):
    name = models.CharField(unique=True, max_length=50)
    slug = models.CharField(unique=True, max_length=50)
    description = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'languages'
        verbose_name = 'Language'
        verbose_name_plural = 'Languages'

    def __str__(self):
        return self.name

# --- МЕНЕДЖЕР КОРИСТУВАЧІВ (НОВЕ) ---
class UserManager(BaseUserManager):
    def create_user(self, username, email, password=None):
        if not email:
            raise ValueError('Email is required')
        user = self.model(username=username, email=self.normalize_email(email))
        user.set_password(password) # Хешує пароль правильним методом
        user.save(using=self._db)
        return user

    def create_superuser(self, username, email, password=None):
        user = self.create_user(username, email, password)
        user.role = 'admin'
        user.is_admin = True
        user.save(using=self._db)
        return user

# 2. Наші користувачі (ОНОВЛЕНО для авторизації)
class Users(AbstractBaseUser):
    ROLE_CHOICES = [
        ('student', 'Student'),
        ('admin', 'Admin'),
    ]
    
    username = models.CharField(unique=True, max_length=50)
    email = models.CharField(unique=True, max_length=100)
    
    # Мапінг: Django звертається до 'password', а в базі лежить 'password_hash'
    password = models.CharField(max_length=255, db_column='password_hash')
    
    role = models.CharField(max_length=7, choices=ROLE_CHOICES, default='student')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    # Поля для Django Auth
    last_login = models.DateTimeField(blank=True, null=True)
    is_admin = models.BooleanField(default=False)

    objects = UserManager() # Підключаємо наш менеджер

    USERNAME_FIELD = 'username'
    REQUIRED_FIELDS = ['email']

    class Meta:
        db_table = 'users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'

    def __str__(self):
        return self.username

    # Методи прав доступу (дозволяємо все активним юзерам)
    def has_perm(self, perm, obj=None):
        return True

    def has_module_perms(self, app_label):
        return True

    @property
    def is_staff(self):
        return self.is_admin

# 3. Теми
class Topics(models.Model):
    language = models.ForeignKey(Languages, on_delete=models.CASCADE)
    title = models.CharField(max_length=100)
    content = models.TextField(blank=True, null=True)
    topic_order = models.IntegerField(default=0)
    theory = models.TextField(blank=True, null=True, verbose_name="Текст лекції (Теорія)")

    class Meta:
        db_table = 'topics'
        verbose_name = 'Topic'
        verbose_name_plural = 'Topics'
    
    def __str__(self):
        return f"{self.language.name} - {self.title}"

# 4. Задачі
class Tasks(models.Model):
    DIFFICULTY_CHOICES = [
        ('easy', 'Easy'),
        ('medium', 'Medium'),
        ('hard', 'Hard'),
    ]

    topic = models.ForeignKey(Topics, on_delete=models.CASCADE)
    title = models.CharField(max_length=150)
    description = models.TextField()
    difficulty = models.CharField(max_length=6, choices=DIFFICULTY_CHOICES)
    time_limit = models.FloatField(default=1.0)
    memory_limit = models.IntegerField(default=256)

    class Meta:
        db_table = 'tasks'
        verbose_name = 'Task'
        verbose_name_plural = 'Tasks'

    def __str__(self):
        return self.title

# 5. Тест-кейси для задач
class TestCases(models.Model):
    task = models.ForeignKey(Tasks, on_delete=models.CASCADE, related_name='test_cases')
    input_data = models.TextField()
    output_data = models.TextField()
    is_public = models.BooleanField(default=False)

    class Meta:
        db_table = 'test_cases'
        verbose_name = 'Test Case'
        verbose_name_plural = 'Test Cases'

    def __str__(self):
        return f"Test for {self.task.title}"

# 6. Рішення студентів
class Submissions(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('wrong_answer', 'Wrong Answer'),
        ('compilation_error', 'Compilation Error'),
        ('time_limit_exceeded', 'Time Limit Exceeded'),
    ]
    error_log = models.TextField(blank=True, null=True)

    user = models.ForeignKey(Users, on_delete=models.CASCADE)
    task = models.ForeignKey(Tasks, on_delete=models.CASCADE)
    language = models.ForeignKey(Languages, on_delete=models.CASCADE)
    code = models.TextField()
    status = models.CharField(max_length=21, choices=STATUS_CHOICES, default='pending')
    execution_time = models.FloatField(blank=True, null=True)
    memory_used = models.IntegerField(blank=True, null=True)
    submitted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'submissions'
        verbose_name = 'Submission'
        verbose_name_plural = 'Submissions'

# 7. Коментарі (ЄДИНА ПРАВИЛЬНА ВЕРСІЯ)
class Comments(models.Model):
    user = models.ForeignKey(Users, on_delete=models.CASCADE, verbose_name="Користувач")
    task = models.ForeignKey(Tasks, on_delete=models.CASCADE, null=True, blank=True, verbose_name="Задача")
    topic = models.ForeignKey(Topics, on_delete=models.CASCADE, null=True, blank=True, verbose_name="Тема (Лекція)")
    
    # ✨ Додали default="", щоб Django не питав, що робити зі старими записами
    text = models.TextField(verbose_name="Текст коментаря", default="")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Дата створення")

    class Meta:
        db_table = 'comments'
        ordering = ['-created_at'] 
        verbose_name = 'Comment'
        verbose_name_plural = 'Comments'

    def __str__(self):
        return f"Коментар від {self.user.username}"

# 8. Навички (для ШІ)
class UserTopicSkills(models.Model):
    user = models.ForeignKey(Users, on_delete=models.CASCADE)
    topic = models.ForeignKey(Topics, on_delete=models.CASCADE)
    skill_level = models.FloatField(default=0.0)
    last_updated = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'user_topic_skills'
        unique_together = (('user', 'topic'),)