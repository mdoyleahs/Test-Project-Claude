#!/usr/bin/env python3
"""
Script to comprehensively document the Azure PostgreSQL database structure.
Generates both SQL dump and markdown documentation.
"""

import psycopg2
import json
from datetime import datetime
import os
import sys

# Database credentials
DB_HOST = 'kc-dreamcenter-postgres.postgres.database.azure.com'
DB_NAME = 'kc_dreamcenter'
DB_USER = 'dbadmin'
DB_PASSWORD = '5dT%gdj#@53FD5yTgx@'
DB_PORT = '5432'

def get_connection():
    """Create and return a database connection."""
    return psycopg2.connect(
        host=DB_HOST,
        database=DB_NAME,
        user=DB_USER,
        password=DB_PASSWORD,
        port=DB_PORT
    )

def get_tables(cur):
    """Get all tables in the database."""
    cur.execute("""
        SELECT
            table_schema,
            table_name,
            obj_description(pgc.oid, 'pg_class') as table_comment
        FROM information_schema.tables t
        LEFT JOIN pg_catalog.pg_class pgc ON pgc.relname = t.table_name
        WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
        ORDER BY table_schema, table_name;
    """)
    return cur.fetchall()

def get_columns(cur, schema, table):
    """Get all columns for a specific table."""
    cur.execute("""
        SELECT
            column_name,
            data_type,
            character_maximum_length,
            numeric_precision,
            numeric_scale,
            is_nullable,
            column_default,
            col_description(pgc.oid, a.attnum) as column_comment
        FROM information_schema.columns c
        LEFT JOIN pg_catalog.pg_class pgc ON pgc.relname = c.table_name
        LEFT JOIN pg_catalog.pg_attribute a ON a.attrelid = pgc.oid AND a.attname = c.column_name
        WHERE table_schema = %s AND table_name = %s
        ORDER BY ordinal_position;
    """, (schema, table))
    return cur.fetchall()

def get_constraints(cur, schema, table):
    """Get all constraints for a specific table."""
    cur.execute("""
        SELECT
            tc.constraint_name,
            tc.constraint_type,
            kcu.column_name,
            ccu.table_schema AS foreign_table_schema,
            ccu.table_name AS foreign_table_name,
            ccu.column_name AS foreign_column_name,
            rc.update_rule,
            rc.delete_rule
        FROM information_schema.table_constraints AS tc
        JOIN information_schema.key_column_usage AS kcu
            ON tc.constraint_name = kcu.constraint_name
            AND tc.table_schema = kcu.table_schema
        LEFT JOIN information_schema.constraint_column_usage AS ccu
            ON ccu.constraint_name = tc.constraint_name
            AND ccu.table_schema = tc.table_schema
        LEFT JOIN information_schema.referential_constraints AS rc
            ON rc.constraint_name = tc.constraint_name
            AND rc.constraint_schema = tc.table_schema
        WHERE tc.table_schema = %s AND tc.table_name = %s
        ORDER BY tc.constraint_type, tc.constraint_name;
    """, (schema, table))
    return cur.fetchall()

def get_indexes(cur, schema, table):
    """Get all indexes for a specific table."""
    cur.execute("""
        SELECT
            i.relname as index_name,
            a.attname as column_name,
            ix.indisunique as is_unique,
            ix.indisprimary as is_primary
        FROM pg_class t
        JOIN pg_index ix ON t.oid = ix.indrelid
        JOIN pg_class i ON i.oid = ix.indexrelid
        JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = ANY(ix.indkey)
        JOIN pg_namespace n ON n.oid = t.relnamespace
        WHERE n.nspname = %s AND t.relname = %s
        ORDER BY i.relname, a.attnum;
    """, (schema, table))
    return cur.fetchall()

def get_enums(cur):
    """Get all enum types in the database."""
    cur.execute("""
        SELECT
            n.nspname as schema_name,
            t.typname as enum_name,
            e.enumlabel as enum_value
        FROM pg_type t
        JOIN pg_enum e ON t.oid = e.enumtypid
        JOIN pg_namespace n ON n.oid = t.typnamespace
        ORDER BY n.nspname, t.typname, e.enumsortorder;
    """)
    return cur.fetchall()

def get_functions(cur):
    """Get all user-defined functions."""
    cur.execute("""
        SELECT
            n.nspname as schema_name,
            p.proname as function_name,
            pg_get_functiondef(p.oid) as function_definition
        FROM pg_proc p
        LEFT JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname NOT IN ('pg_catalog', 'information_schema')
        ORDER BY n.nspname, p.proname;
    """)
    return cur.fetchall()

def get_sequences(cur):
    """Get all sequences in the database."""
    cur.execute("""
        SELECT
            schemaname,
            sequencename,
            last_value,
            start_value,
            increment_by,
            max_value,
            min_value,
            cache_size
        FROM pg_sequences
        WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
        ORDER BY schemaname, sequencename;
    """)
    return cur.fetchall()

def get_views(cur):
    """Get all views in the database."""
    cur.execute("""
        SELECT
            schemaname,
            viewname,
            definition
        FROM pg_views
        WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
        ORDER BY schemaname, viewname;
    """)
    return cur.fetchall()

def generate_sql_dump(database_info):
    """Generate a complete SQL dump of the database structure."""
    sql_lines = []

    sql_lines.append("-- KC Dream Center Database Schema")
    sql_lines.append(f"-- Generated: {datetime.now().isoformat()}")
    sql_lines.append(f"-- Database: {DB_NAME}")
    sql_lines.append(f"-- Host: {DB_HOST}")
    sql_lines.append("")
    sql_lines.append("-- ================================================")
    sql_lines.append("-- ENUMS")
    sql_lines.append("-- ================================================")
    sql_lines.append("")

    # Group enums by type
    current_enum = None
    for enum_info in database_info['enums']:
        schema_name, enum_name, enum_value = enum_info
        full_enum_name = f"{schema_name}.{enum_name}"

        if full_enum_name != current_enum:
            if current_enum:
                sql_lines.append(");")
                sql_lines.append("")
            sql_lines.append(f"CREATE TYPE {full_enum_name} AS ENUM (")
            current_enum = full_enum_name
            sql_lines.append(f"    '{enum_value}'")
        else:
            sql_lines[-1] += ","
            sql_lines.append(f"    '{enum_value}'")

    if current_enum:
        sql_lines.append(");")
        sql_lines.append("")

    sql_lines.append("-- ================================================")
    sql_lines.append("-- SEQUENCES")
    sql_lines.append("-- ================================================")
    sql_lines.append("")

    for seq in database_info['sequences']:
        schema, name, last_val, start_val, increment, max_val, min_val, cache = seq
        sql_lines.append(f"CREATE SEQUENCE {schema}.{name}")
        sql_lines.append(f"    START WITH {start_val}")
        sql_lines.append(f"    INCREMENT BY {increment}")
        if min_val:
            sql_lines.append(f"    MINVALUE {min_val}")
        if max_val:
            sql_lines.append(f"    MAXVALUE {max_val}")
        sql_lines.append(f"    CACHE {cache};")
        sql_lines.append("")

    sql_lines.append("-- ================================================")
    sql_lines.append("-- TABLES")
    sql_lines.append("-- ================================================")
    sql_lines.append("")

    for table_name, table_data in database_info['tables'].items():
        schema, table = table_name.split('.')

        sql_lines.append(f"-- Table: {table_name}")
        if table_data.get('comment'):
            sql_lines.append(f"-- {table_data['comment']}")
        sql_lines.append(f"CREATE TABLE {table_name} (")

        # Columns
        col_lines = []
        for col in table_data['columns']:
            col_def = f"    {col['name']} {col['type']}"
            if col['length']:
                col_def += f"({col['length']})"
            elif col['precision'] and col['scale']:
                col_def += f"({col['precision']},{col['scale']})"
            elif col['precision']:
                col_def += f"({col['precision']})"

            if col['nullable'] == 'NO':
                col_def += " NOT NULL"

            if col['default']:
                col_def += f" DEFAULT {col['default']}"

            col_lines.append(col_def)

        # Add constraints inline
        for constraint in table_data['constraints']:
            if constraint['type'] == 'PRIMARY KEY':
                col_lines.append(f"    CONSTRAINT {constraint['name']} PRIMARY KEY ({constraint['column']})")
            elif constraint['type'] == 'FOREIGN KEY':
                col_lines.append(f"    CONSTRAINT {constraint['name']} FOREIGN KEY ({constraint['column']}) "
                               f"REFERENCES {constraint['foreign_table']}({constraint['foreign_column']})")
                if constraint['update_rule'] != 'NO ACTION':
                    col_lines[-1] += f" ON UPDATE {constraint['update_rule']}"
                if constraint['delete_rule'] != 'NO ACTION':
                    col_lines[-1] += f" ON DELETE {constraint['delete_rule']}"
            elif constraint['type'] == 'UNIQUE':
                col_lines.append(f"    CONSTRAINT {constraint['name']} UNIQUE ({constraint['column']})")
            elif constraint['type'] == 'CHECK':
                col_lines.append(f"    CONSTRAINT {constraint['name']} CHECK ({constraint['column']})")

        sql_lines.append(",\n".join(col_lines))
        sql_lines.append(");")
        sql_lines.append("")

        # Create indexes
        for index in table_data['indexes']:
            if not index['is_primary']:  # Primary keys already created
                idx_type = "UNIQUE INDEX" if index['is_unique'] else "INDEX"
                sql_lines.append(f"CREATE {idx_type} {index['name']} ON {table_name} ({index['column']});")

        if table_data['indexes']:
            sql_lines.append("")

    sql_lines.append("-- ================================================")
    sql_lines.append("-- VIEWS")
    sql_lines.append("-- ================================================")
    sql_lines.append("")

    for view in database_info['views']:
        schema, name, definition = view
        sql_lines.append(f"CREATE VIEW {schema}.{name} AS")
        sql_lines.append(definition)
        sql_lines.append("")

    sql_lines.append("-- ================================================")
    sql_lines.append("-- FUNCTIONS")
    sql_lines.append("-- ================================================")
    sql_lines.append("")

    for func in database_info['functions']:
        schema, name, definition = func
        sql_lines.append(definition)
        sql_lines.append("")

    return "\n".join(sql_lines)

def generate_markdown_docs(database_info):
    """Generate comprehensive markdown documentation."""
    md_lines = []

    md_lines.append("# KC Dream Center Database Schema Documentation")
    md_lines.append("")
    md_lines.append(f"**Generated:** {datetime.now().isoformat()}")
    md_lines.append(f"**Database:** `{DB_NAME}`")
    md_lines.append(f"**Host:** `{DB_HOST}`")
    md_lines.append(f"**Port:** `{DB_PORT}`")
    md_lines.append("")

    md_lines.append("## Table of Contents")
    md_lines.append("")
    md_lines.append("1. [Overview](#overview)")
    md_lines.append("2. [Django System Tables](#django-system-tables)")
    md_lines.append("3. [Application Tables](#application-tables)")
    md_lines.append("4. [Enums](#enums)")
    md_lines.append("5. [Sequences](#sequences)")
    md_lines.append("6. [Views](#views)")
    md_lines.append("7. [Functions](#functions)")
    md_lines.append("8. [Relationships](#relationships)")
    md_lines.append("9. [Indexes](#indexes)")
    md_lines.append("")

    md_lines.append("## Overview")
    md_lines.append("")
    md_lines.append(f"Total Tables: **{len(database_info['tables'])}**")
    md_lines.append(f"Total Enums: **{len(set((e[0], e[1]) for e in database_info['enums']))}**")
    md_lines.append(f"Total Sequences: **{len(database_info['sequences'])}**")
    md_lines.append(f"Total Views: **{len(database_info['views'])}**")
    md_lines.append(f"Total Functions: **{len(database_info['functions'])}**")
    md_lines.append("")

    # Separate Django tables from application tables
    django_tables = []
    app_tables = []

    for table_name in sorted(database_info['tables'].keys()):
        if any(table_name.endswith(t) for t in [
            'django_migrations', 'django_content_type', 'django_session',
            'django_admin_log', 'auth_group', 'auth_group_permissions',
            'auth_permission', 'auth_user_groups', 'auth_user_user_permissions'
        ]):
            django_tables.append(table_name)
        else:
            app_tables.append(table_name)

    md_lines.append("## Django System Tables")
    md_lines.append("")
    md_lines.append("These are Django's built-in tables for authentication, permissions, and system management:")
    md_lines.append("")

    for table_name in django_tables:
        table_data = database_info['tables'][table_name]
        md_lines.append(f"### {table_name}")
        if table_data.get('comment'):
            md_lines.append(f"> {table_data['comment']}")
        md_lines.append("")

        md_lines.append("| Column | Type | Nullable | Default | Description |")
        md_lines.append("|--------|------|----------|---------|-------------|")

        for col in table_data['columns']:
            col_type = col['type']
            if col['length']:
                col_type += f"({col['length']})"
            elif col['precision']:
                if col['scale']:
                    col_type += f"({col['precision']},{col['scale']})"
                else:
                    col_type += f"({col['precision']})"

            nullable = "✓" if col['nullable'] == 'YES' else "✗"
            default = col['default'] if col['default'] else "-"
            comment = col.get('comment', '')

            # Mark primary keys and foreign keys
            key_markers = []
            for constraint in table_data['constraints']:
                if constraint['column'] == col['name']:
                    if constraint['type'] == 'PRIMARY KEY':
                        key_markers.append("🔑 PK")
                    elif constraint['type'] == 'FOREIGN KEY':
                        key_markers.append(f"🔗 FK → {constraint['foreign_table']}")

            if key_markers:
                comment = f"{' '.join(key_markers)} {comment}".strip()

            md_lines.append(f"| {col['name']} | {col_type} | {nullable} | {default} | {comment} |")

        md_lines.append("")

    md_lines.append("## Application Tables")
    md_lines.append("")
    md_lines.append("These are the custom tables for the KC Dream Center application:")
    md_lines.append("")

    # Group application tables by functional area
    table_groups = {
        'User Management': ['users', 'profiles', 'persons', 'addresses', 'emergency_contacts', 'household_members'],
        'Permissions & Roles': ['roles', 'permissions', 'role_permissions', 'user_roles'],
        'Events': ['events', 'event_registrations', 'locations', 'recurrence_rules'],
        'Donations': ['donations', 'campaigns', 'donation_receipts', 'recurring_donations', 'payment_methods'],
        'Pantry Services': ['pantry_services', 'pantry_schedules', 'pantry_appointments'],
        'Volunteer Management': ['volunteer_opportunities', 'volunteer_registrations', 'volunteer_groups',
                                'volunteer_group_members', 'volunteer_opportunity_occurrences'],
        'Partners': ['partners'],
        'Communications': ['communication_preferences', 'communication_settings'],
        'Documents & Waivers': ['documents', 'waiver_templates', 'waiver_submissions'],
        'System': ['audit_logs', 'organization_settings', 'integrations']
    }

    for group_name, group_tables in table_groups.items():
        group_has_tables = False
        for table_name in app_tables:
            if table_name.split('.')[-1] in group_tables:
                if not group_has_tables:
                    md_lines.append(f"### {group_name}")
                    md_lines.append("")
                    group_has_tables = True

                table_data = database_info['tables'][table_name]
                md_lines.append(f"#### {table_name}")
                if table_data.get('comment'):
                    md_lines.append(f"> {table_data['comment']}")
                md_lines.append("")

                md_lines.append("| Column | Type | Nullable | Default | Description |")
                md_lines.append("|--------|------|----------|---------|-------------|")

                for col in table_data['columns']:
                    col_type = col['type']
                    if col['length']:
                        col_type += f"({col['length']})"
                    elif col['precision']:
                        if col['scale']:
                            col_type += f"({col['precision']},{col['scale']})"
                        else:
                            col_type += f"({col['precision']})"

                    nullable = "✓" if col['nullable'] == 'YES' else "✗"
                    default = col['default'] if col['default'] else "-"
                    comment = col.get('comment', '')

                    # Mark keys
                    key_markers = []
                    for constraint in table_data['constraints']:
                        if constraint['column'] == col['name']:
                            if constraint['type'] == 'PRIMARY KEY':
                                key_markers.append("🔑 PK")
                            elif constraint['type'] == 'FOREIGN KEY':
                                ref_table = constraint['foreign_table'].split('.')[-1]
                                key_markers.append(f"🔗 FK → {ref_table}")

                    if key_markers:
                        comment = f"{' '.join(key_markers)} {comment}".strip()

                    md_lines.append(f"| {col['name']} | {col_type} | {nullable} | {default} | {comment} |")

                # Add constraints section if there are any
                constraints = [c for c in table_data['constraints'] if c['type'] != 'PRIMARY KEY']
                if constraints:
                    md_lines.append("")
                    md_lines.append("**Constraints:**")
                    md_lines.append("")
                    for constraint in constraints:
                        if constraint['type'] == 'FOREIGN KEY':
                            md_lines.append(f"- `{constraint['name']}`: {constraint['column']} → "
                                          f"{constraint['foreign_table']}.{constraint['foreign_column']}")
                            if constraint['delete_rule'] != 'NO ACTION':
                                md_lines[-1] += f" (ON DELETE {constraint['delete_rule']})"
                        elif constraint['type'] == 'UNIQUE':
                            md_lines.append(f"- `{constraint['name']}`: UNIQUE ({constraint['column']})")
                        elif constraint['type'] == 'CHECK':
                            md_lines.append(f"- `{constraint['name']}`: CHECK ({constraint['column']})")

                # Add indexes section
                indexes = [idx for idx in table_data['indexes'] if not idx['is_primary']]
                if indexes:
                    md_lines.append("")
                    md_lines.append("**Indexes:**")
                    md_lines.append("")
                    for index in indexes:
                        idx_type = "UNIQUE" if index['is_unique'] else "INDEX"
                        md_lines.append(f"- `{index['name']}`: {idx_type} on {index['column']}")

                md_lines.append("")

    # Enums section
    if database_info['enums']:
        md_lines.append("## Enums")
        md_lines.append("")

        current_enum = None
        enum_values = []

        for enum_info in database_info['enums']:
            schema_name, enum_name, enum_value = enum_info
            full_enum_name = f"{schema_name}.{enum_name}"

            if full_enum_name != current_enum:
                if current_enum:
                    md_lines.append(f"### {current_enum}")
                    md_lines.append("")
                    md_lines.append("Values:")
                    for val in enum_values:
                        md_lines.append(f"- `{val}`")
                    md_lines.append("")
                    enum_values = []

                current_enum = full_enum_name

            enum_values.append(enum_value)

        if current_enum:
            md_lines.append(f"### {current_enum}")
            md_lines.append("")
            md_lines.append("Values:")
            for val in enum_values:
                md_lines.append(f"- `{val}`")
            md_lines.append("")

    # Sequences section
    if database_info['sequences']:
        md_lines.append("## Sequences")
        md_lines.append("")
        md_lines.append("| Sequence | Start | Increment | Min | Max | Cache |")
        md_lines.append("|----------|-------|-----------|-----|-----|-------|")

        for seq in database_info['sequences']:
            schema, name, last_val, start_val, increment, max_val, min_val, cache = seq
            md_lines.append(f"| {schema}.{name} | {start_val} | {increment} | {min_val} | {max_val} | {cache} |")

        md_lines.append("")

    # Views section
    if database_info['views']:
        md_lines.append("## Views")
        md_lines.append("")

        for view in database_info['views']:
            schema, name, definition = view
            md_lines.append(f"### {schema}.{name}")
            md_lines.append("")
            md_lines.append("```sql")
            md_lines.append(definition.strip())
            md_lines.append("```")
            md_lines.append("")

    # Functions section
    if database_info['functions']:
        md_lines.append("## Functions")
        md_lines.append("")

        for func in database_info['functions']:
            schema, name, definition = func
            md_lines.append(f"### {schema}.{name}")
            md_lines.append("")
            md_lines.append("```sql")
            md_lines.append(definition.strip())
            md_lines.append("```")
            md_lines.append("")

    # Relationships diagram
    md_lines.append("## Relationships")
    md_lines.append("")
    md_lines.append("### Entity Relationship Overview")
    md_lines.append("")
    md_lines.append("```mermaid")
    md_lines.append("erDiagram")

    # Generate relationships for mermaid diagram
    relationships_added = set()
    for table_name, table_data in database_info['tables'].items():
        source_table = table_name.split('.')[-1]
        for constraint in table_data['constraints']:
            if constraint['type'] == 'FOREIGN KEY':
                target_table = constraint['foreign_table'].split('.')[-1]
                rel_key = f"{source_table}-{target_table}"
                if rel_key not in relationships_added:
                    md_lines.append(f"    {source_table} ||--o{{ {target_table} : references")
                    relationships_added.add(rel_key)

    md_lines.append("```")
    md_lines.append("")

    # Indexes summary
    md_lines.append("## Indexes")
    md_lines.append("")
    md_lines.append("### Index Summary by Table")
    md_lines.append("")

    for table_name in sorted(database_info['tables'].keys()):
        table_data = database_info['tables'][table_name]
        indexes = table_data.get('indexes', [])
        if indexes:
            md_lines.append(f"#### {table_name}")
            md_lines.append("")
            md_lines.append("| Index Name | Column | Type |")
            md_lines.append("|------------|--------|------|")

            for index in indexes:
                idx_type = "Primary" if index['is_primary'] else ("Unique" if index['is_unique'] else "Index")
                md_lines.append(f"| {index['name']} | {index['column']} | {idx_type} |")

            md_lines.append("")

    return "\n".join(md_lines)

def main():
    """Main function to document the database."""
    print("Connecting to Azure PostgreSQL database...")

    try:
        conn = get_connection()
        cur = conn.cursor()

        print("Gathering database information...")

        # Initialize database info structure
        database_info = {
            'tables': {},
            'enums': get_enums(cur),
            'functions': get_functions(cur),
            'sequences': get_sequences(cur),
            'views': get_views(cur)
        }

        # Get all tables and their details
        tables = get_tables(cur)
        print(f"Found {len(tables)} tables")

        for schema, table, comment in tables:
            full_table_name = f"{schema}.{table}"
            print(f"  Processing {full_table_name}...")

            columns = get_columns(cur, schema, table)
            constraints = get_constraints(cur, schema, table)
            indexes = get_indexes(cur, schema, table)

            database_info['tables'][full_table_name] = {
                'comment': comment,
                'columns': [
                    {
                        'name': col[0],
                        'type': col[1],
                        'length': col[2],
                        'precision': col[3],
                        'scale': col[4],
                        'nullable': col[5],
                        'default': col[6],
                        'comment': col[7]
                    }
                    for col in columns
                ],
                'constraints': [
                    {
                        'name': con[0],
                        'type': con[1],
                        'column': con[2],
                        'foreign_schema': con[3],
                        'foreign_table': f"{con[3]}.{con[4]}" if con[3] and con[4] else None,
                        'foreign_column': con[5],
                        'update_rule': con[6],
                        'delete_rule': con[7]
                    }
                    for con in constraints
                ],
                'indexes': [
                    {
                        'name': idx[0],
                        'column': idx[1],
                        'is_unique': idx[2],
                        'is_primary': idx[3]
                    }
                    for idx in indexes
                ]
            }

        print("\nGenerating SQL dump...")
        sql_dump = generate_sql_dump(database_info)

        print("Generating markdown documentation...")
        markdown_docs = generate_markdown_docs(database_info)

        # Create directories if they don't exist
        os.makedirs('/Users/thomaslafountain/GitHub/NPE-ERP/backend/schema', exist_ok=True)

        # Write SQL dump
        sql_path = '/Users/thomaslafountain/GitHub/NPE-ERP/backend/schema/schema.sql'
        with open(sql_path, 'w') as f:
            f.write(sql_dump)
        print(f"✓ SQL dump written to {sql_path}")

        # Write markdown documentation
        md_path = '/Users/thomaslafountain/GitHub/NPE-ERP/docs/database-schema.md'
        with open(md_path, 'w') as f:
            f.write(markdown_docs)
        print(f"✓ Markdown documentation written to {md_path}")

        cur.close()
        conn.close()

        print("\nDatabase documentation complete!")

    except Exception as e:
        print(f"Error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()