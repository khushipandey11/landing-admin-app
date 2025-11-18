"""
Script to check and fix superuser status
Run: python manage.py shell < check_user.py
Or: python manage.py shell, then paste the code
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth.models import User

# List all users
print("\n=== All Users ===")
for user in User.objects.all():
    print(f"Username: {user.username}")
    print(f"  - is_staff: {user.is_staff}")
    print(f"  - is_superuser: {user.is_superuser}")
    print(f"  - is_active: {user.is_active}")
    print()

# Check if any superuser exists
superusers = User.objects.filter(is_superuser=True)
if superusers.exists():
    print(f"✓ Found {superusers.count()} superuser(s)")
    for su in superusers:
        print(f"  - {su.username}")
else:
    print("✗ No superusers found!")

# Instructions
print("\n=== To fix a user ===")
print("In Django shell, run:")
print("  from django.contrib.auth.models import User")
print("  user = User.objects.get(username='YOUR_USERNAME')")
print("  user.is_staff = True")
print("  user.is_superuser = True")
print("  user.save()")





