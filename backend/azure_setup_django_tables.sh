#!/bin/bash

# Azure App Service Django Tables Setup Script
# Run this on Azure App Service via SSH/Kudu console

echo "Setting up Django tables on Azure..."
echo "=================================="

# Navigate to the app directory
cd /home/site/wwwroot/backend || cd /home/site/wwwroot

# Run the Python setup script
python setup_django_tables.py

# Alternative: Run migrations (if you prefer)
# python manage.py migrate --run-syncdb

echo "=================================="
echo "Setup complete!"
echo ""
echo "To verify, you can run:"
echo "python manage.py dbshell -c 'SELECT COUNT(*) FROM django_session;'"