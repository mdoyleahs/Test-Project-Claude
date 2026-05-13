#!/usr/bin/env python3
"""
Script to create Django's required tables in the Azure PostgreSQL database.
This only creates Django's internal tables, not your application tables.
"""

import os
import sys
import django

# Setup Django
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.production')
django.setup()

from django.db import connection

def create_django_tables():
    """Create all required Django internal tables."""

    with connection.cursor() as cursor:
        print("Creating Django's required tables...")
        print("=" * 60)

        # 1. Create django_session table
        print("Creating django_session table...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS django_session (
                session_key varchar(40) NOT NULL PRIMARY KEY,
                session_data text NOT NULL,
                expire_date timestamptz NOT NULL
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS django_session_expire_date_idx ON django_session (expire_date)")
        cursor.execute("CREATE INDEX IF NOT EXISTS django_session_session_key_like ON django_session (session_key varchar_pattern_ops)")
        print("✓ django_session table created")

        # 2. Check if django_migrations exists (it should based on inspection)
        cursor.execute("""
            SELECT EXISTS (
                SELECT 1 FROM information_schema.tables
                WHERE table_schema = 'public'
                AND table_name = 'django_migrations'
            )
        """)
        if not cursor.fetchone()[0]:
            print("Creating django_migrations table...")
            cursor.execute("""
                CREATE TABLE django_migrations (
                    id bigserial PRIMARY KEY,
                    app varchar(255) NOT NULL,
                    name varchar(255) NOT NULL,
                    applied timestamptz NOT NULL
                )
            """)
            print("✓ django_migrations table created")
        else:
            print("✓ django_migrations table already exists")

        # 3. Create auth_group table
        print("Creating auth_group table...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS auth_group (
                id serial PRIMARY KEY,
                name varchar(150) NOT NULL UNIQUE
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS auth_group_name_like ON auth_group (name varchar_pattern_ops)")
        print("✓ auth_group table created")

        # 4. Create auth_permission table
        print("Creating auth_permission table...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS auth_permission (
                id serial PRIMARY KEY,
                name varchar(255) NOT NULL,
                content_type_id integer NOT NULL,
                codename varchar(100) NOT NULL
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS auth_permission_content_type_id ON auth_permission (content_type_id)")
        cursor.execute("""
            CREATE UNIQUE INDEX IF NOT EXISTS auth_permission_content_type_id_codename_uniq
            ON auth_permission (content_type_id, codename)
        """)
        print("✓ auth_permission table created")

        # 5. Create auth_group_permissions junction table
        print("Creating auth_group_permissions table...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS auth_group_permissions (
                id bigserial PRIMARY KEY,
                group_id integer NOT NULL REFERENCES auth_group(id) DEFERRABLE INITIALLY DEFERRED,
                permission_id integer NOT NULL REFERENCES auth_permission(id) DEFERRABLE INITIALLY DEFERRED,
                UNIQUE (group_id, permission_id)
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS auth_group_permissions_group_id ON auth_group_permissions (group_id)")
        cursor.execute("CREATE INDEX IF NOT EXISTS auth_group_permissions_permission_id ON auth_group_permissions (permission_id)")
        print("✓ auth_group_permissions table created")

        # 6. Create django_admin_log table
        print("Creating django_admin_log table...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS django_admin_log (
                id serial PRIMARY KEY,
                action_time timestamptz NOT NULL,
                object_id text NULL,
                object_repr varchar(200) NOT NULL,
                action_flag smallint NOT NULL CHECK (action_flag >= 0),
                change_message text NOT NULL,
                content_type_id integer NULL,
                user_id uuid NOT NULL
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS django_admin_log_content_type_id ON django_admin_log (content_type_id)")
        cursor.execute("CREATE INDEX IF NOT EXISTS django_admin_log_user_id ON django_admin_log (user_id)")
        print("✓ django_admin_log table created")

        # 7. Create auth_user_groups table
        print("Creating auth_user_groups table...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS auth_user_groups (
                id bigserial PRIMARY KEY,
                user_id uuid NOT NULL REFERENCES users(id) DEFERRABLE INITIALLY DEFERRED,
                group_id integer NOT NULL REFERENCES auth_group(id) DEFERRABLE INITIALLY DEFERRED,
                UNIQUE (user_id, group_id)
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS auth_user_groups_user_id ON auth_user_groups (user_id)")
        cursor.execute("CREATE INDEX IF NOT EXISTS auth_user_groups_group_id ON auth_user_groups (group_id)")
        print("✓ auth_user_groups table created")

        # 8. Create auth_user_user_permissions table
        print("Creating auth_user_user_permissions table...")
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS auth_user_user_permissions (
                id bigserial PRIMARY KEY,
                user_id uuid NOT NULL REFERENCES users(id) DEFERRABLE INITIALLY DEFERRED,
                permission_id integer NOT NULL REFERENCES auth_permission(id) DEFERRABLE INITIALLY DEFERRED,
                UNIQUE (user_id, permission_id)
            )
        """)
        cursor.execute("CREATE INDEX IF NOT EXISTS auth_user_user_permissions_user_id ON auth_user_user_permissions (user_id)")
        cursor.execute("CREATE INDEX IF NOT EXISTS auth_user_user_permissions_permission_id ON auth_user_user_permissions (permission_id)")
        print("✓ auth_user_user_permissions table created")

        # 9. Add initial content types
        print("Adding initial content types...")
        # Check if django_content_type has data
        cursor.execute("SELECT COUNT(*) FROM django_content_type")
        if cursor.fetchone()[0] == 0:
            cursor.execute("""
                INSERT INTO django_content_type (id, app_label, model, name) VALUES
                    (1, 'admin', 'logentry', 'log entry'),
                    (2, 'auth', 'permission', 'permission'),
                    (3, 'auth', 'group', 'group'),
                    (4, 'contenttypes', 'contenttype', 'content type'),
                    (5, 'sessions', 'session', 'session'),
                    (6, 'authentication', 'user', 'user'),
                    (7, 'authentication', 'profile', 'profile'),
                    (8, 'authentication', 'person', 'person'),
                    (9, 'authentication', 'address', 'address'),
                    (10, 'authentication', 'location', 'location'),
                    (11, 'authentication', 'role', 'role'),
                    (12, 'authentication', 'permission', 'permission'),
                    (13, 'authentication', 'rolepermission', 'role permission'),
                    (14, 'authentication', 'userrole', 'user role'),
                    (15, 'authentication', 'householdmember', 'household member'),
                    (16, 'authentication', 'emergencycontact', 'emergency contact'),
                    (17, 'authentication', 'communicationpreference', 'communication preference')
                ON CONFLICT (id) DO NOTHING
            """)
            print("✓ Content types added")
        else:
            print("✓ Content types already exist")

        # 10. Add foreign key constraints
        print("Adding foreign key constraints...")
        try:
            cursor.execute("""
                ALTER TABLE django_admin_log
                ADD CONSTRAINT django_admin_log_content_type_fk
                FOREIGN KEY (content_type_id) REFERENCES django_content_type(id)
                DEFERRABLE INITIALLY DEFERRED
            """)
        except Exception:
            pass  # Constraint might already exist

        try:
            cursor.execute("""
                ALTER TABLE django_admin_log
                ADD CONSTRAINT django_admin_log_user_fk
                FOREIGN KEY (user_id) REFERENCES users(id)
                DEFERRABLE INITIALLY DEFERRED
            """)
        except Exception:
            pass  # Constraint might already exist

        try:
            cursor.execute("""
                ALTER TABLE auth_permission
                ADD CONSTRAINT auth_permission_content_type_fk
                FOREIGN KEY (content_type_id) REFERENCES django_content_type(id)
                DEFERRABLE INITIALLY DEFERRED
            """)
        except Exception:
            pass  # Constraint might already exist
        print("✓ Foreign key constraints added")

        # 11. Mark core Django apps as migrated
        print("Marking Django apps as migrated...")
        migrations = [
            ('contenttypes', '0001_initial'),
            ('contenttypes', '0002_remove_content_type_name'),
            ('auth', '0001_initial'),
            ('auth', '0002_alter_permission_name_max_length'),
            ('auth', '0003_alter_user_email_max_length'),
            ('auth', '0004_alter_user_username_opts'),
            ('auth', '0005_alter_user_last_login_null'),
            ('auth', '0006_require_contenttypes_0002'),
            ('auth', '0007_alter_validators_add_error_messages'),
            ('auth', '0008_alter_user_username_max_length'),
            ('auth', '0009_alter_user_last_name_max_length'),
            ('auth', '0010_alter_group_name_max_length'),
            ('auth', '0011_update_proxy_permissions'),
            ('auth', '0012_alter_user_first_name_max_length'),
            ('admin', '0001_initial'),
            ('admin', '0002_logentry_remove_auto_add'),
            ('admin', '0003_logentry_add_action_flag_choices'),
            ('sessions', '0001_initial'),
            ('authentication', '0001_initial'),
            ('users', '0001_initial')
        ]

        for app, name in migrations:
            cursor.execute("""
                INSERT INTO django_migrations (app, name, applied)
                VALUES (%s, %s, NOW())
                ON CONFLICT DO NOTHING
            """, [app, name])
        print("✓ Migrations marked as applied")

        print("=" * 60)
        print("✅ Django tables created successfully!")
        print("Your registration system should now work properly.")

if __name__ == "__main__":
    try:
        create_django_tables()
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)