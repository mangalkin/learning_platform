from rest_framework import serializers
from .models import Users, Languages, Tasks, Submissions, Topics, Comments

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = Users
        fields = '__all__'

class LanguageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Languages
        fields = '__all__'
# Оновлений серіалізатор для рішень
class SubmissionSerializer(serializers.ModelSerializer):
    # Додаємо поле, яке бере назву (title) із зв'язаної задачі (task)
    task_title = serializers.CharField(source='task.title', read_only=True)
    user = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = Submissions
        fields = ['id', 'user', 'task', 'task_title', 'language', 'code', 'status', 'submitted_at', 'error_log']
        read_only_fields = ['user']

class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tasks
        fields = '__all__'

class TopicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Topics
        fields = ['id', 'title', 'language', 'description', 'theory']
        fields = '__all__'

class SubmissionSerializer(serializers.ModelSerializer):
    task_title = serializers.CharField(source='task.title', read_only=True)
    user = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = Submissions
        fields = ['id', 'user', 'task', 'task_title', 'language', 'code', 'status', 'submitted_at', 'error_log']


class CommentSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True) # Щоб на фронтенді показувало ім'я, а не ID

    class Meta:
        model = Comments
        fields = ['id', 'user', 'username', 'task', 'topic', 'text', 'created_at']
        read_only_fields = ['user']

# Серіалізатор для реєстрації нового користувача
class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)


    class Meta:
        model = Users
        fields = ['username', 'email', 'password', 'role']

    def create(self, validated_data):
        # Тепер ми використовуємо вбудований метод create_user, 
        # який сам правильно захешує пароль
        user = Users.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password']
        )
        return user