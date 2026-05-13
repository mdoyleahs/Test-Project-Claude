"""
Authentication views for NPE-ERP.
Handles user registration, login, logout, and profile management.
"""

import logging
import uuid
from rest_framework import status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import login, logout
from django.views.decorators.csrf import ensure_csrf_cookie, csrf_protect
from django.utils.decorators import method_decorator
from django.middleware.csrf import get_token
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView, TokenVerifyView

logger = logging.getLogger(__name__)

from .models import User
from .serializers import (
    UserSerializer,
    UserRegistrationSerializer,
    LoginSerializer,
    PasswordChangeSerializer,
    PasswordResetRequestSerializer,
    ProfileSerializer,
    CustomTokenObtainPairSerializer
)


@ensure_csrf_cookie
@api_view(['GET'])
@permission_classes([AllowAny])
def get_csrf_token(request):
    """
    Get CSRF token for the frontend.
    This endpoint sets the CSRF cookie and returns the token.
    """
    return Response({
        'csrfToken': get_token(request)
    })


@method_decorator(ensure_csrf_cookie, name='dispatch')
class RegisterView(APIView):
    """User registration endpoint"""
    permission_classes = [AllowAny]

    def post(self, request):
        logger.info(f"Registration attempt for email: {request.data.get('email')}")
        logger.info(f"Request data: {request.data}")

        try:
            serializer = UserRegistrationSerializer(data=request.data)
            if serializer.is_valid():
                logger.info("Registration data is valid, attempting to create user...")
                user = serializer.save()

                # Generate JWT tokens for the new user (JWT authentication exclusively)
                from rest_framework_simplejwt.tokens import RefreshToken
                refresh = RefreshToken.for_user(user)
                access_token = str(refresh.access_token)
                refresh_token = str(refresh)

                user_serializer = UserSerializer(user)
                # Add is_staff to the user data
                user_data = user_serializer.data
                user_data['is_staff'] = user.is_staff
                user_data['first_name'] = user.profile.person.first_name if hasattr(user, 'profile') else ''
                user_data['last_name'] = user.profile.person.last_name if hasattr(user, 'profile') else ''
                logger.info(f"User {user.email} registered successfully with JWT tokens")
                return Response({
                    'user': user_data,
                    'access': access_token,
                    'refresh': refresh_token,
                    'message': 'Registration successful'
                }, status=status.HTTP_201_CREATED)
            else:
                logger.error(f"Registration validation failed: {serializer.errors}")
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            logger.error(f"Registration error: {str(e)}", exc_info=True)
            return Response({
                'error': 'Registration failed',
                'detail': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@method_decorator(csrf_protect, name='dispatch')
class LoginView(APIView):
    """User login endpoint"""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            login(request, user)

            # Generate JWT tokens (JWT authentication exclusively)
            from rest_framework_simplejwt.tokens import RefreshToken
            refresh = RefreshToken.for_user(user)
            access_token = str(refresh.access_token)
            refresh_token = str(refresh)

            user_serializer = UserSerializer(user)
            # Add is_staff to the user data
            user_data = user_serializer.data
            user_data['is_staff'] = user.is_staff
            user_data['first_name'] = user.profile.person.first_name if hasattr(user, 'profile') else ''
            user_data['last_name'] = user.profile.person.last_name if hasattr(user, 'profile') else ''
            return Response({
                'user': user_data,
                'access': access_token,
                'refresh': refresh_token,
                'message': 'Login successful'
            }, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LogoutView(APIView):
    """User logout endpoint"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        logout(request)
        return Response({
            'message': 'Logout successful'
        }, status=status.HTTP_200_OK)


class CurrentUserView(APIView):
    """Get current authenticated user"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class UpdateProfileView(APIView):
    """Update user profile"""
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        profile = request.user.profile
        serializer = ProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            # Check if profile is now complete
            updated_profile = serializer.save()

            # Auto-check profile completion based on required fields
            if updated_profile.address_id and updated_profile.person.phone:
                updated_profile.profile_complete = True
                updated_profile.save()

            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ChangePasswordView(APIView):
    """Change user password"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = PasswordChangeSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response({
                'message': 'Password changed successfully'
            }, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class SoftDeleteAccountView(APIView):
    """Soft delete user's own account"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        reason = request.data.get('reason', None)
        user = request.user
        success, message, email = user.soft_delete(reason)

        if success:
            return Response({
                'success': True,
                'message': message,
                'email': email
            }, status=status.HTTP_200_OK)
        else:
            return Response({
                'success': False,
                'message': message
            }, status=status.HTTP_400_BAD_REQUEST)


class AdminSoftDeleteAccountView(APIView):
    """Admin endpoint to soft delete any user account"""
    permission_classes = [IsAuthenticated]

    def post(self, request, user_id):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({
                'success': False,
                'message': 'Permission denied. Admin access required.'
            }, status=status.HTTP_403_FORBIDDEN)

        from django.db import connection
        import logging
        logger = logging.getLogger(__name__)

        reason = request.data.get('reason', None)
        logger.info(f"AdminSoftDelete - user_id: {user_id}, reason received: '{reason}', request.data: {request.data}")

        with connection.cursor() as cursor:
            logger.info(f"Calling soft_delete_user with user_id={str(user_id)}, reason={reason}")
            cursor.execute(
                "SELECT * FROM soft_delete_user(%s, %s)",
                [str(user_id), reason]
            )
            result = cursor.fetchone()
            logger.info(f"Result from soft_delete_user: {result}")

        success, message, email = result

        if success:
            return Response({
                'success': True,
                'message': message,
                'email': email
            }, status=status.HTTP_200_OK)
        else:
            return Response({
                'success': False,
                'message': message
            }, status=status.HTTP_400_BAD_REQUEST)


class ReactivateAccountView(APIView):
    """Admin endpoint to reactivate soft-deleted user accounts"""
    permission_classes = [IsAuthenticated]

    def post(self, request, user_id):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({
                'success': False,
                'message': 'Permission denied. Admin access required.'
            }, status=status.HTTP_403_FORBIDDEN)

        from django.db import connection

        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT * FROM reactivate_user(%s)",
                [str(user_id)]
            )
            result = cursor.fetchone()

        success, message, email = result

        if success:
            return Response({
                'success': True,
                'message': message,
                'email': email
            }, status=status.HTTP_200_OK)
        else:
            return Response({
                'success': False,
                'message': message
            }, status=status.HTTP_400_BAD_REQUEST)


class RequestPasswordResetView(APIView):
    """Request password reset email"""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        if serializer.is_valid():
            # TODO: Implement email sending logic
            # For now, just return success
            return Response({
                'message': 'Password reset email sent if account exists'
            }, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProfileCompletionView(APIView):
    """Check and update profile completion status"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get profile completion status"""
        try:
            profile = request.user.profile
            return Response({
                'profileComplete': profile.profile_complete,
                'hasAddress': profile.address_id is not None,
                'hasPhone': profile.person.phone is not None and profile.person.phone != ''
            })
        except:
            return Response({
                'profileComplete': False,
                'hasAddress': False,
                'hasPhone': False
            })

    def post(self, request):
        """Mark profile as complete"""
        try:
            profile = request.user.profile
            profile.profile_complete = True
            profile.save()
            return Response({
                'message': 'Profile marked as complete',
                'profileComplete': True
            })
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)


class ProfileUpdateView(APIView):
    """Update user profile with complete information"""
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        """Update profile information"""
        from .models import Address, CommunicationPreference
        from apps.households.models import Person, EmergencyContact

        try:
            logger.info(f"Profile update request from user: {request.user.email}")
            logger.info(f"Request data: {request.data}")

            profile = request.user.profile
            person = profile.person
            data = request.data

            # Update personal information on person record
            if 'phone' in data:
                person.phone = data['phone']
            if 'date_of_birth' in data:
                person.date_of_birth = data['date_of_birth']
            if 'gender' in data:
                person.gender = data['gender']
            person.save()

            # Update profile fields
            if 'preferred_language' in data:
                profile.preferred_language = data['preferred_language']
            if 'volunteer_availability' in data:
                profile.volunteer_availability = data['volunteer_availability']
            if 'days_available' in data:
                # Store as JSON array in the days_available field
                profile.days_available = data['days_available']
            profile.save()

            # Handle address creation or update
            if 'address' in data and data['address']:
                addr_data = data['address']
                if profile.address:
                    # Update existing address - use raw SQL to properly cast enum
                    from django.db import connection
                    address = profile.address
                    with connection.cursor() as cursor:
                        cursor.execute(
                            """
                            UPDATE addresses
                            SET street = %s, line_2 = %s, city = %s, state = %s, zip = %s,
                                country = %s, address_type = %s::addresstype, updated_at = NOW()
                            WHERE id = %s
                            """,
                            [
                                addr_data.get('street', address.street),
                                addr_data.get('line_2', ''),
                                addr_data.get('city', address.city),
                                addr_data.get('state', address.state),
                                addr_data.get('zip', address.zip),
                                addr_data.get('country', 'USA'),
                                'persons_address',
                                str(address.id)
                            ]
                        )
                    # Refresh the address object from database
                    address.refresh_from_db()
                else:
                    # Create new address - use raw SQL to properly cast enum
                    from django.db import connection
                    with connection.cursor() as cursor:
                        cursor.execute(
                            """
                            INSERT INTO addresses (id, address_type, street, line_2, city, state, zip, country, created_at, updated_at)
                            VALUES (%s, %s::addresstype, %s, %s, %s, %s, %s, %s, NOW(), NOW())
                            RETURNING id
                            """,
                            [
                                uuid.uuid4(),
                                'persons_address',
                                addr_data.get('street', ''),
                                addr_data.get('line_2', ''),
                                addr_data.get('city', ''),
                                addr_data.get('state', ''),
                                addr_data.get('zip', ''),
                                addr_data.get('country', 'USA')
                            ]
                        )
                        address_id = cursor.fetchone()[0]

                    address = Address.objects.get(id=address_id)
                    profile.address = address
                    profile.save()

            # Handle emergency contact with separate first and last names
            if 'emergency_contact' in data and data['emergency_contact']:
                from apps.households.models import UserEmergencyContact
                ec_data = data['emergency_contact']
                ec_first = ec_data.get('first_name', '')
                ec_last = ec_data.get('last_name', '')

                if ec_first and ec_last and ec_data.get('phone'):
                    # Check if user already has an emergency contact via junction table
                    user_ec_link = UserEmergencyContact.objects.filter(user=request.user).first()

                    if user_ec_link:
                        # Update existing emergency contact
                        ec = user_ec_link.emergency_contact
                        ec_email = ec_data.get('email', '')

                        # Check if email is changing and if new email already exists
                        if ec_email and ec_email != ec.person.email:
                            existing_person = Person.objects.filter(email=ec_email).first()
                            if existing_person:
                                # Switch to existing person instead of updating current one
                                ec.person = existing_person
                                # Update the existing person's info
                                existing_person.first_name = ec_first
                                existing_person.last_name = ec_last
                                existing_person.phone = ec_data.get('phone', '')
                                if ec_data.get('gender'):
                                    existing_person.gender = ec_data.get('gender', '')
                                existing_person.save()
                            else:
                                # Update current person with new email
                                ec.person.first_name = ec_first
                                ec.person.last_name = ec_last
                                ec.person.phone = ec_data.get('phone', '')
                                ec.person.email = ec_email
                                ec.person.gender = ec_data.get('gender', '')
                                ec.person.save()
                        else:
                            # Email not changing, just update other fields
                            ec.person.first_name = ec_first
                            ec.person.last_name = ec_last
                            ec.person.phone = ec_data.get('phone', '')
                            if not ec_email:  # If email is being removed
                                ec.person.email = ''
                            ec.person.gender = ec_data.get('gender', '')
                            ec.person.save()

                        ec.relationship = ec_data.get('relationship', 'other')
                        ec.save()
                    else:
                        # Check if a person with this email already exists
                        ec_email = ec_data.get('email', '')
                        ec_person = None

                        if ec_email:
                            # Try to find existing person by email
                            ec_person = Person.objects.filter(email=ec_email).first()

                        if ec_person:
                            # Update existing person's information (they might have outdated info)
                            ec_person.first_name = ec_first
                            ec_person.last_name = ec_last
                            ec_person.phone = ec_data.get('phone', '')
                            if ec_data.get('gender'):
                                ec_person.gender = ec_data.get('gender', '')
                            ec_person.save()
                        else:
                            # Create new person only if they don't exist
                            ec_person = Person.objects.create(
                                first_name=ec_first,
                                last_name=ec_last,
                                phone=ec_data.get('phone', ''),
                                email=ec_email if ec_email else None,  # Use None if no email provided
                                gender=ec_data.get('gender', '')
                            )

                        # Create emergency contact relationship
                        emergency_contact = EmergencyContact.objects.create(
                            person=ec_person,
                            relationship=ec_data.get('relationship', 'other')
                        )
                        # Create junction table entry linking user to emergency contact
                        UserEmergencyContact.objects.create(
                            user=request.user,
                            emergency_contact=emergency_contact,
                            priority=1
                        )

            # Handle communication preferences
            if 'communication_preferences' in data and data['communication_preferences']:
                pref_data = data['communication_preferences']
                # Get or create communication preferences
                comm_prefs, created = CommunicationPreference.objects.get_or_create(
                    user=request.user,
                    defaults={
                        'email_enabled': pref_data.get('email_enabled', True),
                        'sms_enabled': pref_data.get('sms_enabled', False),
                        'phone_enabled': pref_data.get('phone_enabled', False),
                        'newsletter_enabled': pref_data.get('newsletter_enabled', False)
                    }
                )

                if not created:
                    # Update existing preferences
                    comm_prefs.email_enabled = pref_data.get('email_enabled', comm_prefs.email_enabled)
                    comm_prefs.sms_enabled = pref_data.get('sms_enabled', comm_prefs.sms_enabled)
                    comm_prefs.phone_enabled = pref_data.get('phone_enabled', comm_prefs.phone_enabled)
                    comm_prefs.newsletter_enabled = pref_data.get('newsletter_enabled', comm_prefs.newsletter_enabled)
                    comm_prefs.save()

            return Response({
                'message': 'Profile updated successfully',
                'profileComplete': profile.profile_complete
            })

        except Exception as e:
            import traceback
            logger.error(f"Profile update error: {str(e)}")
            logger.error(traceback.format_exc())
            traceback.print_exc()
            return Response({
                'error': str(e),
                'detail': traceback.format_exc()
            }, status=status.HTTP_400_BAD_REQUEST)


class CheckAuthView(APIView):
    """Check if user is authenticated"""
    permission_classes = [AllowAny]

    def get(self, request):
        if request.user.is_authenticated:
            serializer = UserSerializer(request.user)
            # Include profile completion status
            profile_complete = False
            if hasattr(request.user, 'profile'):
                profile_complete = request.user.profile.profile_complete

            # Add is_staff to the user data
            user_data = serializer.data
            user_data['is_staff'] = request.user.is_staff
            user_data['first_name'] = request.user.profile.person.first_name if hasattr(request.user, 'profile') else ''
            user_data['last_name'] = request.user.profile.person.last_name if hasattr(request.user, 'profile') else ''

            return Response({
                'isAuthenticated': True,
                'user': user_data,
                'profileComplete': profile_complete
            })
        return Response({
            'isAuthenticated': False,
            'user': None,
            'profileComplete': False
        })


# Function-based views for backward compatibility
@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    """Handle user registration (backward compatibility)"""
    view = RegisterView()
    return view.post(request)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """Handle user login (backward compatibility)"""
    view = LoginView()
    return view.post(request)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """Handle user logout (backward compatibility)"""
    view = LogoutView()
    return view.post(request)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user(request):
    """Get current logged-in user (backward compatibility)"""
    view = CurrentUserView()
    return view.get(request)


@api_view(['GET'])
@permission_classes([AllowAny])
def check_auth(request):
    """Check if user is authenticated (backward compatibility)"""
    view = CheckAuthView()
    return view.get(request)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    """Change user password (backward compatibility)"""
    view = ChangePasswordView()
    return view.post(request)


# JWT Views
class CustomTokenObtainPairView(TokenObtainPairView):
    """Custom JWT login view that uses our custom serializer"""
    serializer_class = CustomTokenObtainPairSerializer
    permission_classes = [AllowAny]


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def jwt_logout_view(request):
    """
    Logout endpoint for JWT (mainly for refresh token blacklisting if needed)
    In a simple implementation, the frontend just needs to delete the tokens
    """
    try:
        # In production, you might want to blacklist the refresh token here
        # For now, we just return success and let frontend clear tokens
        return Response(
            {'detail': 'Successfully logged out'},
            status=status.HTTP_200_OK
        )
    except Exception as e:
        logger.error(f"Logout error: {str(e)}")
        return Response(
            {'error': str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )

