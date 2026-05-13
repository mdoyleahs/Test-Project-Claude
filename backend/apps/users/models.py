"""
User models for NPE-ERP.
This app now uses the authentication app's models which map to existing database tables.
"""

# Import the models from authentication app for backward compatibility
from apps.authentication.models import User, Profile

# Re-export for backward compatibility if other parts of the code import from here
__all__ = ['User', 'Profile']