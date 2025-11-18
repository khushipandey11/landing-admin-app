import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from core.models import HappyClient, Newsletter, ContactForm

# Add sample clients
print("Adding sample clients...")
clients_data = [
    {
        'name': 'Sarah Johnson',
        'designation': 'CEO, TechCorp',
        'description': 'Working with Flipr Studio was an absolute pleasure. They delivered our project on time and exceeded all expectations. Highly recommended!'
    },
    {
        'name': 'Michael Chen',
        'designation': 'CTO, InnovateLabs',
        'description': 'The team at Flipr Studio is incredibly talented. They transformed our vision into reality with exceptional attention to detail.'
    }
]

for client_data in clients_data:
    client, created = HappyClient.objects.get_or_create(
        name=client_data['name'],
        defaults=client_data
    )
    if created:
        print(f"✓ Created client: {client.name}")
    else:
        print(f"- Client already exists: {client.name}")

# Add sample newsletter subscribers
print("\nAdding sample newsletter subscribers...")
emails = ['john@example.com', 'jane@example.com', 'bob@example.com']

for email in emails:
    subscriber, created = Newsletter.objects.get_or_create(
        email=email,
        defaults={'is_active': True}
    )
    if created:
        print(f"✓ Created subscriber: {email}")
    else:
        print(f"- Subscriber already exists: {email}")

# Add sample contact form submissions
print("\nAdding sample contact submissions...")
contacts_data = [
    {
        'full_name': 'Alice Williams',
        'email': 'alice@example.com',
        'mobile': '+1234567890',
        'city': 'New York',
        'message': 'I would like to discuss a potential project with your team.'
    },
    {
        'full_name': 'David Brown',
        'email': 'david@example.com',
        'mobile': '+0987654321',
        'city': 'San Francisco',
        'message': 'Interested in your web development services. Please contact me.'
    }
]

for contact_data in contacts_data:
    contact, created = ContactForm.objects.get_or_create(
        email=contact_data['email'],
        defaults=contact_data
    )
    if created:
        print(f"✓ Created contact: {contact.full_name}")
    else:
        print(f"- Contact already exists: {contact.full_name}")

print("\n✅ Sample data added successfully!")
