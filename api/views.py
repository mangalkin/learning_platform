import sys
import subprocess
from django.conf import settings
from rest_framework import viewsets, generics
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.views import APIView
from .models import Comments
from .serializers import CommentSerializer
#from google import genai
import random
from django.utils import timezone
from datetime import timedelta
from django.db.models import Count, Q
from .models import Users, Languages, Tasks, Submissions, TestCases, Topics
from .serializers import (
    UserSerializer, LanguageSerializer, TaskSerializer, 
    SubmissionSerializer, RegisterSerializer, TopicSerializer
)

class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comments.objects.all()
    serializer_class = CommentSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        task_id = self.request.query_params.get('task')
        topic_id = self.request.query_params.get('topic')
        
        # Фільтруємо коментарі: віддаємо тільки для конкретної задачі або теми
        if task_id:
            queryset = queryset.filter(task_id=task_id)
        elif topic_id:
            queryset = queryset.filter(topic_id=topic_id)
            
        return queryset

    def perform_create(self, serializer):
        # Автоматично прив'язуємо коментар до того, хто зараз залогінений
        serializer.save(user=self.request.user)

class UserViewSet(viewsets.ModelViewSet):
    queryset = Users.objects.all()
    serializer_class = UserSerializer

class LanguageViewSet(viewsets.ModelViewSet):
    queryset = Languages.objects.all()
    serializer_class = LanguageSerializer

class TopicViewSet(viewsets.ModelViewSet):
    queryset = Topics.objects.all().order_by('topic_order')
    serializer_class = TopicSerializer
    permission_classes = [AllowAny]

class TaskViewSet(viewsets.ModelViewSet):
    queryset = Tasks.objects.all()
    serializer_class = TaskSerializer

    def get_queryset(self):
        # Починаємо з усіх задач
        queryset = Tasks.objects.all()
        
        # Отримуємо параметри фільтрації з URL-запиту від React
        difficulty = self.request.query_params.get('difficulty', None)
        topic_id = self.request.query_params.get('topic', None)
        
        # Якщо React передав складність - фільтруємо
        if difficulty:
            queryset = queryset.filter(difficulty=difficulty)
            
        # Якщо React передав тему - фільтруємо
        if topic_id:
            queryset = queryset.filter(topic_id=topic_id)
            
        return queryset

class RegisterView(generics.CreateAPIView):
    queryset = Users.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

class SubmissionViewSet(viewsets.ModelViewSet):
    queryset = Submissions.objects.all()
    serializer_class = SubmissionSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        data = request.data.copy()
        
        # --- ДІАГНОСТИКА ПОМИЛКИ 400 ---
        # Перевіряємо валідацію вручну, щоб вивести помилку в консоль
        serializer = self.get_serializer(data=data)
        if not serializer.is_valid():
            print("\n❌ ПОМИЛКА ВАЛІДАЦІЇ (Чому 400 Bad Request):")
            print(serializer.errors)
            print("-" * 30)
            return Response(serializer.errors, status=400)
        # -------------------------------

        task_id = data.get('task')
        code = data.get('code')

        try:
            task = Tasks.objects.get(id=task_id)
        except Tasks.DoesNotExist:
            return Response({"error": "Task not found"}, status=404)

        test_cases = TestCases.objects.filter(task=task)

        if not test_cases.exists():
            # Зберігаємо без перевірки
            serializer.save(user=request.user)
            return Response(serializer.data, status=201)

        # Логіка запуску коду
        all_tests_passed = True
        error_log = ""
        print(f"--- Checking task: {task.title} ---")

        for test in test_cases:
            try:
                result = subprocess.run(
                    [sys.executable, "-c", code], 
                    input=test.input_data,
                    text=True,
                    capture_output=True,
                    timeout=2.0
                )
                actual = result.stdout.strip()
                expected = test.output_data.strip()
                
                if result.stderr:
                    all_tests_passed = False
                    error_log = f"Error:\n{result.stderr}"
                    break
                if actual != expected:
                    all_tests_passed = False
                    error_log = f"Test failed!\nInput: {test.input_data}\nExpected: {expected}\nGot: {actual}"
                    break
            except subprocess.TimeoutExpired:
                all_tests_passed = False
                error_log = "Time Limit Exceeded"
                break
            except Exception as e:
                all_tests_passed = False
                error_log = f"System Error: {str(e)}"
                break

        status = 'accepted' if all_tests_passed else 'wrong_answer'
        if "Error" in error_log: status = 'compilation_error'
        if "Time Limit" in error_log: status = 'time_limit_exceeded'

        # Оновлюємо статус в даних перед збереженням
        serializer.save(user=request.user, status=status, error_log=error_log)
        
        response_data = serializer.data
        return Response(response_data, status=201)

class AIHelpView(APIView):
    def post(self, request):
        # Тимчасова заглушка, поки не вирішимо проблему з Python 3.14
        return Response({"advice": "ШІ-ментор тимчасово відпочиває. Але твій код вже перевіряється системою!"})
    

'''class AIHelpView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        code = request.data.get('code')
        error_log = request.data.get('error_log')
        task_title = request.data.get('task_title')

        # Перевірка ключа
        if not settings.GEMINI_API_KEY:
            return Response({"error": "API Key not found"}, status=500)

        print(f"🔑 AI Request. Key: {settings.GEMINI_API_KEY[:5]}...")

        try:
            # Створюємо клієнта (як у твоєму успішному тесті)
            client = genai.Client(api_key=settings.GEMINI_API_KEY)
            
            prompt = f"""
            Ти ментор з Python. Студент вирішує задачу: "{task_title}".
            Ось його код:
            {code}
            
            Ось помилка:
            {error_log}
            
            Поясни українською причину помилки (максимум 3 речення). Не пиши повний код рішення, дай підказку.
            """

            # Викликаємо САМЕ ТУ модель, яка спрацювала у тесті
            response = client.models.generate_content(
                model="gemini-3-flash-preview", 
                contents=prompt
            )
            
            # Повертаємо текст на фронтенд
            return Response({"explanation": response.text})

        except Exception as e:
            print(f"🔥 AI ERROR: {e}")
            return Response({"error": str(e)}, status=500)'''

class TopicViewSet(viewsets.ModelViewSet):
    queryset = Topics.objects.all()
    serializer_class = TopicSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        # Отримуємо ID мови з URL, якщо фронтенд його передав
        language_id = self.request.query_params.get('language', None)
        
        if language_id:
            queryset = queryset.filter(language_id=language_id)
            
        return queryset

class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        
        # Шукаємо всі успішні рішення цього користувача
        accepted_subs = Submissions.objects.filter(user=user, status='accepted')
        
        # Отримуємо унікальні ID вирішених задач
        solved_task_ids = set(accepted_subs.values_list('task_id', flat=True))
        
        # Загальна кількість задач на платформі
        total_tasks = Tasks.objects.count()

        # ✨ НОВИЙ КОД: Рахуємо задачі за складністю
        easy_count = Tasks.objects.filter(id__in=solved_task_ids, difficulty='easy').count()
        medium_count = Tasks.objects.filter(id__in=solved_task_ids, difficulty='medium').count()
        hard_count = Tasks.objects.filter(id__in=solved_task_ids, difficulty='hard').count()

        return Response({
            'username': user.username,
            'email': user.email,
            'role': user.role,
            'solved_count': len(solved_task_ids),
            'total_tasks': total_tasks,
            'solved_tasks': list(solved_task_ids),
            # ✨ НОВИЙ КОД: Передаємо статистику на фронтенд
            'stats': {
                'easy': easy_count,
                'medium': medium_count,
                'hard': hard_count
            }
        })

class LeaderboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        leaderboard = []
        users = Users.objects.all()
        
        for user in users:
            # Рахуємо тільки унікальні вирішені задачі (статус accepted)
            solved_count = Submissions.objects.filter(
                user=user, 
                status='accepted'
            ).values('task').distinct().count()
            
            leaderboard.append({
                'id': user.id,
                'username': user.username,
                'solved_count': solved_count
            })
        
        # Сортуємо список за кількістю вирішених задач (за спаданням)
        leaderboard = sorted(leaderboard, key=lambda x: x['solved_count'], reverse=True)
        
        # Повертаємо топ-10 студентів
        return Response(leaderboard[:10])

class RecommendationView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        user_submissions = Submissions.objects.filter(user=user)
        
        # Сценарій А: Новий користувач
        if not user_submissions.exists():
            recommended = Tasks.objects.filter(difficulty='easy').order_by('topic__topic_order')[:3]
            serializer = TaskSerializer(recommended, many=True)
            return Response(serializer.data)

        # --- 1. ОПТИМІЗАЦІЯ ДАНИХ (Робимо всі запити ДО циклу) ---
        solved_task_ids = set(user_submissions.filter(status='accepted').values_list('task_id', flat=True))
        
        # Свіжі помилки (за останні 7 днів) - пріоритет вищий
        seven_days_ago = timezone.now() - timedelta(days=7)
        recent_fails = set(user_submissions.exclude(status='accepted')
                           .filter(submitted_at__gte=seven_days_ago)
                           .values_list('task_id', flat=True))
        
        all_fails = set(user_submissions.exclude(status='accepted').values_list('task_id', flat=True))
        
        # Визначаємо активні теми
        active_tasks = Tasks.objects.filter(id__in=solved_task_ids.union(all_fails))
        active_topic_ids = set(active_tasks.values_list('topic_id', flat=True))
        
        # Рахуємо "Рівень майстерності" по кожній темі (скільки задач якої складності вирішено)
        # Вийде словник: {topic_id: {'easy': 2, 'medium': 1, 'hard': 0}}
        topic_mastery = {}
        for sub in user_submissions.filter(status='accepted').select_related('task'):
            t_id = sub.task.topic_id
            diff = sub.task.difficulty
            if t_id not in topic_mastery:
                topic_mastery[t_id] = {'easy': 0, 'medium': 0, 'hard': 0}
            topic_mastery[t_id][diff] += 1

        # Беремо нерозв'язані задачі
        available_tasks = Tasks.objects.exclude(id__in=solved_task_ids).select_related('topic')
        
        active_topics = Topics.objects.filter(id__in=active_topic_ids)
        max_order = max([t.topic_order for t in active_topics if t.topic_order is not None] + [0]) if active_topics else 0
        
        task_scores = []
        
        # --- 2. ОЦІНЮВАННЯ ЗАДАЧ (The Scoring Engine) ---
        for task in available_tasks:
            score = 0
            t_id = task.topic_id
            
            # Правило 1: Фокус на поточних темах
            if t_id in active_topic_ids:
                score += 30
                
                mastery = topic_mastery.get(t_id, {'easy': 0, 'medium': 0, 'hard': 0})
                
                # Аналіз помилок
                if task.id in recent_fails:
                    score += 40  # Свіжа помилка - треба виправити негайно!
                elif task.id in all_fails:
                    score += 15  # Стара помилка - можна колись добити
                
                # Адаптивна складність
                if mastery['easy'] >= 2 and task.difficulty == 'medium':
                    score += 35  # Вже профі в легких - даємо середню
                elif mastery['medium'] >= 2 and task.difficulty == 'hard':
                    score += 40  # Вже профі в середніх - даємо складну
                elif mastery['easy'] < 2 and task.difficulty == 'easy':
                    score += 25  # Тільки почав тему - тримай ще легку
                    
            # Правило 2: Зона найближчого розвитку (Наступна тема)
            if task.topic and task.topic.topic_order == max_order + 1:
                if task.difficulty == 'easy':
                    score += 50  # Найвищий пріоритет для просування вперед по курсу
                    
            # Правило 3: Ефект несподіванки (Random Noise)
            # Додаємо від 0 до 10 балів випадково, щоб список рекомендацій здавався "живим"
            score += random.randint(0, 10)
            
            # Додаємо задачу, якщо вона набрала хоч якісь бали
            if score > 10:
                task_scores.append({'task': task, 'score': score})
        
        # Сортуємо від найбільшого бала до найменшого
        task_scores.sort(key=lambda x: x['score'], reverse=True)
        
        # --- 3. ФІЛЬТР РІЗНОМАНІТНОСТІ (Diversity Filter) ---
        final_tasks = []
        used_topics = set()
        
        # Спочатку намагаємося взяти задачі з РІЗНИХ тем
        for item in task_scores:
            task = item['task']
            if task.topic_id not in used_topics:
                final_tasks.append(task)
                used_topics.add(task.topic_id)
            if len(final_tasks) == 3:
                break
                
        # Якщо різних тем не вистачило, добираємо просто задачі з найвищим балом
        if len(final_tasks) < 3:
            for item in task_scores:
                if item['task'] not in final_tasks:
                    final_tasks.append(item['task'])
                if len(final_tasks) == 3:
                    break
                    
        serializer = TaskSerializer(final_tasks, many=True)
        return Response(serializer.data)