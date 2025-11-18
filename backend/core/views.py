from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.middleware.csrf import get_token
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response

from .models import Project, HappyClient, Newsletter, ContactForm
from .serializers import ProjectSerializer, HappyClientSerializer, NewsletterSerializer, ContactFormSerializer


class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer
    permission_classes = [permissions.AllowAny]
    parser_classes = [MultiPartParser, FormParser]


class HappyClientViewSet(viewsets.ModelViewSet):
    queryset = HappyClient.objects.all()
    serializer_class = HappyClientSerializer
    parser_classes = [MultiPartParser, FormParser]
    
    def get_permissions(self):
        # Allow anyone to read, but only authenticated users can modify
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]


class NewsletterViewSet(viewsets.ModelViewSet):
    queryset = Newsletter.objects.all()
    serializer_class = NewsletterSerializer
    
    def get_permissions(self):
        # Allow anyone to subscribe (create), but only authenticated users can view/modify
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]
    
    def create(self, request, *args, **kwargs):
        # Check if email already exists
        email = request.data.get('email')
        if Newsletter.objects.filter(email=email).exists():
            return Response(
                {'error': 'This email is already subscribed to our newsletter.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        return super().create(request, *args, **kwargs)


class ContactFormViewSet(viewsets.ModelViewSet):
    queryset = ContactForm.objects.all()
    serializer_class = ContactFormSerializer
    
    def get_permissions(self):
        # Allow anyone to submit (create), but only authenticated users can view
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def admin_login(request):
    """Admin login endpoint"""
    try:
        username = request.data.get('username')
        password = request.data.get('password')
        
        if not username or not password:
            return Response(
                {'error': 'Username and password are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user = authenticate(request, username=username, password=password)
        
        if user is None:
            # Check if user exists to give better error message
            try:
                User.objects.get(username=username)
                return Response(
                    {'error': 'Invalid password'},
                    status=status.HTTP_401_UNAUTHORIZED
                )
            except User.DoesNotExist:
                return Response(
                    {'error': 'Invalid username or password'},
                    status=status.HTTP_401_UNAUTHORIZED
                )
        
        # Check if user is staff or superuser
        if not (user.is_staff or user.is_superuser):
            return Response(
                {'error': 'User does not have admin privileges. Please ensure the user has is_staff=True'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Create session for the user
        login(request, user)
        
        # Return user info (in production, use JWT tokens)
        return Response({
            'success': True,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email or '',
            }
        })
    except Exception as e:
        import traceback
        print(f"Login error: {str(e)}")
        print(traceback.format_exc())
        return Response(
            {'error': f'Login error: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def check_auth(request):
    """Check if user is authenticated"""
    return Response({
        'authenticated': True,
        'user': {
            'id': request.user.id,
            'username': request.user.username,
            'email': request.user.email,
        }
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def admin_logout(request):
    """Admin logout endpoint"""
    logout(request)
    return Response({'success': True, 'message': 'Logged out successfully'})


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
@ensure_csrf_cookie
def get_csrf_token(request):
    """Get CSRF token for the client"""
    return Response({'csrfToken': get_token(request)})


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def admin_signup(request):
    """Admin signup endpoint - creates superuser automatically"""
    try:
        username = request.data.get('username')
        email = request.data.get('email')
        password = request.data.get('password')
        password_confirm = request.data.get('password_confirm')
        
        # Validation
        if not username or not password or not password_confirm:
            return Response(
                {'error': 'Username, password, and password confirmation are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if password != password_confirm:
            return Response(
                {'error': 'Passwords do not match'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if len(password) < 8:
            return Response(
                {'error': 'Password must be at least 8 characters long'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if username already exists
        if User.objects.filter(username=username).exists():
            return Response(
                {'error': 'Username already exists'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if email already exists (if provided)
        if email and User.objects.filter(email=email).exists():
            return Response(
                {'error': 'Email already exists'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create superuser
        user = User.objects.create_user(
            username=username,
            email=email or '',
            password=password
        )
        user.is_staff = True
        user.is_superuser = True
        user.save()
        
        # Automatically log in the user
        login(request, user)
        
        return Response({
            'success': True,
            'message': 'Account created successfully',
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email or '',
            }
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        import traceback
        print(f"Signup error: {str(e)}")
        print(traceback.format_exc())
        return Response(
            {'error': f'Signup error: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
