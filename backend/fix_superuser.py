#!/usr/bin/env python
"""
Quick script to check and fix superuser status
Usage: python fix_superuser.py
"""
import os
import sys
import django

# Setup Django
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth.models import User

def main():
    print("=" * 50)
    print("Checking Users...")
    print("=" * 50)
    
    users = User.objects.all()
    if not users.exists():
        print("\n❌ No users found!")
        print("\nTo create a superuser, run:")
        print("  python manage.py createsuperuser")
        return
    
    print(f"\nFound {users.count()} user(s):\n")
    
    for user in users:
        print(f"Username: {user.username}")
        print(f"  - Email: {user.email or '(not set)'}")
        print(f"  - is_staff: {user.is_staff}")
        print(f"  - is_superuser: {user.is_superuser}")
        print(f"  - is_active: {user.is_active}")
        
        # Check if needs fixing
        if not (user.is_staff or user.is_superuser):
            print(f"  ⚠️  WARNING: User is not staff or superuser!")
            response = input(f"\n  Fix this user? Make {user.username} a superuser? (y/n): ")
            if response.lower() == 'y':
                user.is_staff = True
                user.is_superuser = True
                user.save()
                print(f"  ✅ Fixed! {user.username} is now a superuser.")
        print()
    
    # Summary
    superusers = User.objects.filter(is_superuser=True)
    if superusers.exists():
        print("=" * 50)
        print(f"✅ Found {superusers.count()} superuser(s) ready to use:")
        for su in superusers:
            print(f"   - {su.username}")
        print("=" * 50)
    else:
        print("=" * 50)
        print("❌ No superusers found!")
        print("\nTo create a superuser, run:")
        print("  python manage.py createsuperuser")
        print("=" * 50)

if __name__ == '__main__':
    main()





