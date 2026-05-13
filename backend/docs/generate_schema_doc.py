#!/usr/bin/env python3
"""
Generate database schema documentation from Docker PostgreSQL database.
This script connects to the Docker database and generates comprehensive documentation.
"""

import psycopg2
from datetime import datetime
from collections import defaultdict

# Database connection parameters
DB_CONFIG = {
    'host': 'localhost',
    'port': '5433',  # Docker mapped port
    'database': 'kc_dreamcenter',
    'user': 'dbadmin',
    'password': 'localdev123'
}

def get_connection():
    """Create database connection"""
    return psycopg2.connect(**DB_CONFIG)

def get_table_count(conn):
    """Get total count of application tables"""
    with conn.cursor() as cur:
        cur.execute("""
            SELECT COUNT(*) FROM information_schema.tables
            WHERE table_schema = 'public'
            AND table_type = 'BASE TABLE'
            AND table_name NOT LIKE 'django_%'
            AND table_name NOT LIKE 'auth_%'
        """)
        return cur.fetchone()[0]

def get_all_tables(conn):
    """Get list of all application tables"""
    with conn.cursor() as cur:
        cur.execute("""
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
            AND table_type = 'BASE TABLE'
            AND table_name NOT LIKE 'django_%'
            AND table_name NOT LIKE 'auth_%'
            ORDER BY table_name
        """)
        return [row[0] for row in cur.fetchall()]

def get_table_columns(conn, table_name):
    """Get detailed column information for a table"""
    with conn.cursor() as cur:
        cur.execute("""
            SELECT
                c.column_name,
                c.data_type,
                c.is_nullable,
                c.column_default,
                CASE WHEN pk.column_name IS NOT NULL THEN 'PK' ELSE '' END as is_pk,
                CASE WHEN fk.column_name IS NOT NULL THEN fk.foreign_table_name ELSE '' END as fk_table
            FROM information_schema.columns c
            LEFT JOIN (
                SELECT ku.table_name, ku.column_name
                FROM information_schema.table_constraints tc
                JOIN information_schema.key_column_usage ku ON tc.constraint_name = ku.constraint_name
                WHERE tc.constraint_type = 'PRIMARY KEY' AND tc.table_schema = 'public'
            ) pk ON c.table_name = pk.table_name AND c.column_name = pk.column_name
            LEFT JOIN (
                SELECT
                    kcu.table_name,
                    kcu.column_name,
                    ccu.table_name AS foreign_table_name
                FROM information_schema.table_constraints AS tc
                JOIN information_schema.key_column_usage AS kcu ON tc.constraint_name = kcu.constraint_name
                JOIN information_schema.constraint_column_usage AS ccu ON ccu.constraint_name = tc.constraint_name
                WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_schema = 'public'
            ) fk ON c.table_name = fk.table_name AND c.column_name = fk.column_name
            WHERE c.table_schema = 'public' AND c.table_name = %s
            ORDER BY c.ordinal_position
        """, (table_name,))
        return cur.fetchall()

def get_all_enums(conn):
    """Get all enum types and their values"""
    with conn.cursor() as cur:
        cur.execute("""
            SELECT t.typname as enum_name, e.enumlabel as enum_value
            FROM pg_type t
            JOIN pg_enum e ON t.oid = e.enumtypid
            JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
            WHERE n.nspname = 'public'
            ORDER BY t.typname, e.enumsortorder
        """)
        enums = defaultdict(list)
        for enum_name, enum_value in cur.fetchall():
            enums[enum_name].append(enum_value)
        return dict(enums)

def generate_documentation():
    """Generate the complete schema documentation"""
    conn = get_connection()

    # Generate timestamp
    timestamp = datetime.now().isoformat()

    # Get counts
    table_count = get_table_count(conn)
    tables = get_all_tables(conn)
    enums = get_all_enums(conn)

    # Start building documentation
    doc = f"""# KC Dream Center Database Schema Documentation

**Generated:** {timestamp}
**Database:** `kc_dreamcenter` (Docker)
**Host:** `localhost:5433` (mapped from container port 5432)
**Container:** `kcdc-postgres`

## Table of Contents

1. [Overview](#overview)
2. [Application Tables](#application-tables)
3. [Enums](#enums)

## Overview

**Total Application Tables:** {table_count}
**Total Enums:** {len(enums)}

This documentation reflects the actual schema from the Docker PostgreSQL database (`kcdc-postgres`), which is the source of truth for the development environment.

## Application Tables

The tables are organized by functional domain:

"""

    # Group tables by domain
    domains = {
        'User Management': ['users', 'profiles', 'persons', 'addresses', 'households', 'household_members',
                           'emergency_contacts', 'user_emergency_contacts'],
        'Permissions & Roles': ['roles', 'permissions', 'role_permissions', 'user_roles'],
        'Events': ['events', 'event_registrations', 'event_requirements', 'locations', 'recurrence_rules'],
        'Donations': ['campaigns', 'donations', 'recurring_donations', 'payment_methods', 'donation_receipts',
                     'stripe_customers'],
        'Pantry Services': ['pantry_services', 'pantry_schedules', 'pantry_appointments', 'pantry_service_requirements'],
        'Volunteer Management': ['volunteer_opportunities', 'volunteer_opportunity_occurrences',
                                'volunteer_registrations', 'volunteer_opportunity_requirements'],
        'Partners': ['partners'],
        'Communications': ['communication_preferences', 'communication_settings', 'contact_inquiries'],
        'Documents & Waivers': ['documents', 'image_library', 'waiver_templates', 'waiver_submissions', 'waiver_settings'],
        'Requirements': ['requirements'],
        'System': ['audit_logs', 'integrations', 'organization_settings']
    }

    # Generate table documentation
    for domain, domain_tables in domains.items():
        doc += f"### {domain}\n\n"

        for table_name in domain_tables:
            if table_name not in tables:
                continue

            doc += f"#### public.{table_name}\n\n"
            doc += "| Column | Type | Nullable | Default | Constraints |\n"
            doc += "|--------|------|----------|---------|-------------|\n"

            columns = get_table_columns(conn, table_name)
            for col in columns:
                col_name, data_type, is_nullable, default, is_pk, fk_table = col

                # Format nullable
                nullable = "✓" if is_nullable == "YES" else "✗"

                # Format default
                default_str = default if default else "-"
                if default_str and len(default_str) > 50:
                    default_str = default_str[:47] + "..."

                # Format constraints
                constraints = []
                if is_pk == 'PK':
                    constraints.append("🔑 PRIMARY KEY")
                if fk_table:
                    constraints.append(f"🔗 FK → {fk_table}")
                constraint_str = ", ".join(constraints) if constraints else "-"

                doc += f"| {col_name} | {data_type} | {nullable} | {default_str} | {constraint_str} |\n"

            doc += "\n"

    # Generate enum documentation
    doc += "## Enums\n\n"
    doc += "The following enumeration types are defined in the database:\n\n"

    for enum_name in sorted(enums.keys()):
        doc += f"### public.{enum_name}\n\n"
        doc += "**Values:**\n"
        for value in enums[enum_name]:
            doc += f"- `{value}`\n"
        doc += "\n"

    # Add footer
    doc += """---

## Notes

- **Source of Truth**: This documentation is generated from the Docker PostgreSQL database (`kcdc-postgres`)
- **Container**: `kcdc-postgres` running PostgreSQL 15
- **Access**: `localhost:5433` (mapped from container port 5432)
- **Database**: `kc_dreamcenter`
- **User**: `dbadmin`

To regenerate this documentation, run:
```bash
python backend/docs/generate_schema_doc.py > backend/docs/database-schema.md
```
"""

    conn.close()
    return doc

if __name__ == '__main__':
    print(generate_documentation())
