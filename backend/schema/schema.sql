--
-- PostgreSQL database dump
--

\restrict 5RmsYuMr9lZz734nrFo76nl74c7tEhjbMX7X1dCjZ3JnqhhcICs3vvmQLV00GEa

-- Dumped from database version 15.14
-- Dumped by pg_dump version 15.14

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: addresstype; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.addresstype AS ENUM (
    'ministry_location',
    'persons_address'
);


ALTER TYPE public.addresstype OWNER TO dbadmin;

--
-- Name: appointment_status; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.appointment_status AS ENUM (
    'scheduled',
    'completed',
    'cancelled',
    'no_show'
);


ALTER TYPE public.appointment_status OWNER TO dbadmin;

--
-- Name: best_contact_time; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.best_contact_time AS ENUM (
    'morning',
    'afternoon',
    'evening',
    'anytime',
    'weekdays_only',
    'weekends_only'
);


ALTER TYPE public.best_contact_time OWNER TO dbadmin;

--
-- Name: contact_method; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.contact_method AS ENUM (
    'phone',
    'email',
    'text'
);


ALTER TYPE public.contact_method OWNER TO dbadmin;

--
-- Name: day_of_week; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.day_of_week AS ENUM (
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday'
);


ALTER TYPE public.day_of_week OWNER TO dbadmin;

--
-- Name: document_type; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.document_type AS ENUM (
    'pdf',
    'docx'
);


ALTER TYPE public.document_type OWNER TO dbadmin;

--
-- Name: donation_frequency; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.donation_frequency AS ENUM (
    'weekly',
    'monthly',
    'quarterly',
    'yearly'
);


ALTER TYPE public.donation_frequency OWNER TO dbadmin;

--
-- Name: donation_status; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.donation_status AS ENUM (
    'pending',
    'completed',
    'failed',
    'cancelled',
    'refunded',
    'pledged'
);


ALTER TYPE public.donation_status OWNER TO dbadmin;

--
-- Name: donation_type; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.donation_type AS ENUM (
    'one_time',
    'recurring',
    'pledge'
);


ALTER TYPE public.donation_type OWNER TO dbadmin;

--
-- Name: emergency_contact_relationship; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.emergency_contact_relationship AS ENUM (
    'spouse',
    'sibling',
    'child',
    'friend',
    'aunt',
    'uncle',
    'mother',
    'father',
    'pastor',
    'other'
);


ALTER TYPE public.emergency_contact_relationship OWNER TO dbadmin;

--
-- Name: event_category; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.event_category AS ENUM (
    'community',
    'holiday',
    'educational',
    'sports',
    'volunteer'
);


ALTER TYPE public.event_category OWNER TO dbadmin;

--
-- Name: gender; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.gender AS ENUM (
    'male',
    'female'
);


ALTER TYPE public.gender OWNER TO dbadmin;

--
-- Name: household_relationship; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.household_relationship AS ENUM (
    'spouse',
    'child'
);


ALTER TYPE public.household_relationship OWNER TO dbadmin;

--
-- Name: image_category; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.image_category AS ENUM (
    'volunteer_opportunity',
    'event',
    'campaign',
    'partner',
    'general'
);


ALTER TYPE public.image_category OWNER TO dbadmin;

--
-- Name: inquiry_status; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.inquiry_status AS ENUM (
    'new',
    'in_progress',
    'responded',
    'closed'
);


ALTER TYPE public.inquiry_status OWNER TO dbadmin;

--
-- Name: pantry_type; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.pantry_type AS ENUM (
    'food',
    'clothing'
);


ALTER TYPE public.pantry_type OWNER TO dbadmin;

--
-- Name: partner_type; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.partner_type AS ENUM (
    'corporate',
    'nonprofit',
    'government',
    'community',
    'faith_based',
    'other'
);


ALTER TYPE public.partner_type OWNER TO dbadmin;

--
-- Name: payment_method_type; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.payment_method_type AS ENUM (
    'card',
    'bank',
    'cash',
    'check'
);


ALTER TYPE public.payment_method_type OWNER TO dbadmin;

--
-- Name: permission_action; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.permission_action AS ENUM (
    'create',
    'read',
    'update',
    'delete',
    'manage'
);


ALTER TYPE public.permission_action OWNER TO dbadmin;

--
-- Name: permission_resource; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.permission_resource AS ENUM (
    'profiles',
    'events',
    'signups',
    'donations',
    'users',
    'roles',
    'permissions',
    'reports',
    'system'
);


ALTER TYPE public.permission_resource OWNER TO dbadmin;

--
-- Name: registration_status; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.registration_status AS ENUM (
    'registered',
    'attended',
    'cancelled',
    'no_show'
);


ALTER TYPE public.registration_status OWNER TO dbadmin;

--
-- Name: user_language; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.user_language AS ENUM (
    'english',
    'spanish'
);


ALTER TYPE public.user_language OWNER TO dbadmin;

--
-- Name: volunteer_availability; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.volunteer_availability AS ENUM (
    'daily',
    'weekly',
    'monthly',
    'quarterly',
    'never'
);


ALTER TYPE public.volunteer_availability OWNER TO dbadmin;

--
-- Name: volunteer_category; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.volunteer_category AS ENUM (
    'street_outreach',
    'pantry',
    'community_outreach',
    'mobile_food_distribution',
    'kidz',
    'adopt_a_block'
);


ALTER TYPE public.volunteer_category OWNER TO dbadmin;

--
-- Name: volunteer_status; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.volunteer_status AS ENUM (
    'registered',
    'attended',
    'no_show',
    'cancelled'
);


ALTER TYPE public.volunteer_status OWNER TO dbadmin;

--
-- Name: waiver_type; Type: TYPE; Schema: public; Owner: dbadmin
--

CREATE TYPE public.waiver_type AS ENUM (
    'adult',
    'minor'
);


ALTER TYPE public.waiver_type OWNER TO dbadmin;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: addresses; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.addresses (
    id uuid NOT NULL,
    address_type public.addresstype,
    street character varying(255) NOT NULL,
    line_2 character varying(255),
    city character varying(100) NOT NULL,
    state character varying(50) NOT NULL,
    zip character varying(20) NOT NULL,
    country character varying(100) DEFAULT 'USA'::character varying,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.addresses OWNER TO dbadmin;

--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.audit_logs (
    id uuid NOT NULL,
    table_name character varying(100) NOT NULL,
    record_id uuid NOT NULL,
    action character varying(20) NOT NULL,
    user_id uuid,
    old_values jsonb,
    new_values jsonb,
    ip_address inet,
    user_agent text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.audit_logs OWNER TO dbadmin;

--
-- Name: auth_group; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.auth_group (
    id integer NOT NULL,
    name character varying(150) NOT NULL
);


ALTER TABLE public.auth_group OWNER TO dbadmin;

--
-- Name: auth_group_permissions; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.auth_group_permissions (
    id bigint NOT NULL,
    group_id integer NOT NULL,
    permission_id integer NOT NULL
);


ALTER TABLE public.auth_group_permissions OWNER TO dbadmin;

--
-- Name: auth_permission; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.auth_permission (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    content_type_id integer NOT NULL,
    codename character varying(100) NOT NULL
);


ALTER TABLE public.auth_permission OWNER TO dbadmin;

--
-- Name: auth_user_groups; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.auth_user_groups (
    id bigint NOT NULL,
    user_id uuid NOT NULL,
    group_id integer NOT NULL
);


ALTER TABLE public.auth_user_groups OWNER TO dbadmin;

--
-- Name: auth_user_user_permissions; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.auth_user_user_permissions (
    id bigint NOT NULL,
    user_id uuid NOT NULL,
    permission_id integer NOT NULL
);


ALTER TABLE public.auth_user_user_permissions OWNER TO dbadmin;

--
-- Name: campaigns; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.campaigns (
    id uuid NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    goal numeric(12,2) NOT NULL,
    featured_image_id uuid,
    start_date date NOT NULL,
    end_date date NOT NULL,
    is_active boolean DEFAULT true,
    category character varying(100),
    created_by uuid,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.campaigns OWNER TO dbadmin;

--
-- Name: communication_preferences; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.communication_preferences (
    id uuid NOT NULL,
    user_id uuid,
    email_enabled boolean DEFAULT true,
    sms_enabled boolean DEFAULT false,
    phone_enabled boolean DEFAULT false,
    newsletter_enabled boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.communication_preferences OWNER TO dbadmin;

--
-- Name: communication_settings; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.communication_settings (
    id uuid NOT NULL,
    email_provider character varying(50),
    email_from_address character varying(255),
    email_from_name character varying(255),
    email_reply_to character varying(255),
    smtp_host character varying(255),
    smtp_port integer,
    smtp_username character varying(255),
    smtp_password_encrypted text,
    sms_provider character varying(50),
    sms_from_number character varying(20),
    sms_api_key_encrypted text,
    push_notifications_enabled boolean DEFAULT false,
    email_notifications_enabled boolean DEFAULT true,
    sms_notifications_enabled boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.communication_settings OWNER TO dbadmin;

--
-- Name: contact_inquiries; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.contact_inquiries (
    id uuid NOT NULL,
    person_id uuid NOT NULL,
    address_id uuid NOT NULL,
    preferred_contact_method public.contact_method NOT NULL,
    best_time_to_contact public.best_contact_time NOT NULL,
    message text NOT NULL,
    status public.inquiry_status DEFAULT 'new'::public.inquiry_status,
    captcha_verified boolean DEFAULT false,
    consent_given boolean DEFAULT false NOT NULL,
    notes text,
    contacted_by uuid,
    contacted_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.contact_inquiries OWNER TO dbadmin;

--
-- Name: django_admin_log; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.django_admin_log (
    id integer NOT NULL,
    action_time timestamp with time zone NOT NULL,
    object_id text,
    object_repr character varying(200) NOT NULL,
    action_flag smallint NOT NULL,
    change_message text NOT NULL,
    content_type_id integer,
    user_id uuid NOT NULL
);


ALTER TABLE public.django_admin_log OWNER TO dbadmin;

--
-- Name: django_content_type; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.django_content_type (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    app_label character varying(100) NOT NULL,
    model character varying(100) NOT NULL
);


ALTER TABLE public.django_content_type OWNER TO dbadmin;

--
-- Name: django_migrations; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.django_migrations (
    id bigint NOT NULL,
    app character varying(255) NOT NULL,
    name character varying(255) NOT NULL,
    applied timestamp with time zone NOT NULL
);


ALTER TABLE public.django_migrations OWNER TO dbadmin;

--
-- Name: django_migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: dbadmin
--

CREATE SEQUENCE public.django_migrations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.django_migrations_id_seq OWNER TO dbadmin;

--
-- Name: django_migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: dbadmin
--

ALTER SEQUENCE public.django_migrations_id_seq OWNED BY public.django_migrations.id;


--
-- Name: django_session; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.django_session (
    session_key character varying(40) NOT NULL,
    session_data text NOT NULL,
    expire_date timestamp with time zone NOT NULL
);


ALTER TABLE public.django_session OWNER TO dbadmin;

--
-- Name: documents; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.documents (
    id uuid NOT NULL,
    entity_type character varying(50) NOT NULL,
    entity_id uuid NOT NULL,
    document_type character varying(50) NOT NULL,
    file_name character varying(255) NOT NULL,
    file_size integer,
    mime_type character varying(100),
    blob_url character varying(500) NOT NULL,
    container_name character varying(100) NOT NULL,
    uploaded_by uuid,
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT documents_entity_type_check CHECK (((entity_type)::text = ANY ((ARRAY['waiver_template'::character varying, 'waiver_submission'::character varying, 'event'::character varying, 'campaign'::character varying, 'partner'::character varying, 'general'::character varying])::text[])))
);


ALTER TABLE public.documents OWNER TO dbadmin;

--
-- Name: donation_receipts; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.donation_receipts (
    id uuid NOT NULL,
    donation_id uuid,
    receipt_number character varying(100) NOT NULL,
    receipt_document_id uuid NOT NULL,
    tax_year integer NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.donation_receipts OWNER TO dbadmin;

--
-- Name: TABLE donation_receipts; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.donation_receipts IS 'Tax receipts for donations.
Generated after donation status = ''completed''.
';


--
-- Name: donations; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.donations (
    id uuid NOT NULL,
    user_id uuid,
    campaign_id uuid,
    recurring_donation_id uuid,
    amount numeric(12,2) NOT NULL,
    currency character varying(3) DEFAULT 'USD'::character varying,
    type public.donation_type NOT NULL,
    status public.donation_status DEFAULT 'pending'::public.donation_status,
    payment_method_id uuid,
    stripe_payment_intent_id character varying(255),
    stripe_charge_id character varying(255),
    stripe_invoice_id character varying(255),
    pledge_date date,
    pledge_fulfilled_date date,
    notes text,
    anonymous boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.donations OWNER TO dbadmin;

--
-- Name: TABLE donations; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.donations IS 'Tracks individual donation transactions.
- One-time donations: type=''one_time'', stripe_payment_intent_id populated
- Recurring donations: type=''recurring'', recurring_donation_id links to subscription, stripe_invoice_id populated
- Pledges: type=''pledge'', pledge_date set, no Stripe IDs until fulfilled
';


--
-- Name: emergency_contacts; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.emergency_contacts (
    id uuid NOT NULL,
    person_id uuid NOT NULL,
    relationship public.emergency_contact_relationship NOT NULL,
    other_relationship_description character varying(255),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.emergency_contacts OWNER TO dbadmin;

--
-- Name: event_registrations; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.event_registrations (
    id uuid NOT NULL,
    event_id uuid NOT NULL,
    household_id uuid,
    registered_by_user_id uuid NOT NULL,
    registered_for_user_id uuid,
    registered_for_household_member_id uuid,
    registered_date timestamp without time zone DEFAULT now(),
    status public.registration_status DEFAULT 'registered'::public.registration_status,
    check_in_time timestamp without time zone,
    check_out_time timestamp without time zone,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    number_of_attendees integer DEFAULT 1
);


ALTER TABLE public.event_registrations OWNER TO dbadmin;

--
-- Name: TABLE event_registrations; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.event_registrations IS 'Each person gets their own registration record.
household_id groups family registrations together.
registered_by_user_id = who created the registration (parent)
registered_for_* = who the registration is for (adult or minor)
No hours tracking needed for events (unlike volunteer opportunities).
';


--
-- Name: event_requirements; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.event_requirements (
    id uuid NOT NULL,
    event_id uuid NOT NULL,
    requirement_id uuid NOT NULL,
    created_by uuid,
    updated_by uuid,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.event_requirements OWNER TO dbadmin;

--
-- Name: TABLE event_requirements; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.event_requirements IS 'Junction table linking requirements to events.
Example: Christmas Party may require "Signed Waiver" and "RSVP by Dec 15"
';


--
-- Name: events; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.events (
    id uuid NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    featured_image_id uuid,
    category public.event_category NOT NULL,
    event_date date NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    location_id uuid,
    max_attendees integer NOT NULL,
    contact_person uuid,
    is_active boolean DEFAULT true,
    created_by uuid,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.events OWNER TO dbadmin;

--
-- Name: household_members; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.household_members (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    person_id uuid NOT NULL,
    relationship public.household_relationship NOT NULL,
    household_id uuid NOT NULL,
    is_minor boolean DEFAULT false,
    waiver_completed boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.household_members OWNER TO dbadmin;

--
-- Name: households; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.households (
    id uuid NOT NULL,
    name character varying(255),
    primary_contact_user_id uuid NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.households OWNER TO dbadmin;

--
-- Name: TABLE households; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.households IS 'Represents a family unit. Used to group related registrations and metrics.
Primary contact is the main adult user who manages the household.
';


--
-- Name: image_library; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.image_library (
    id uuid NOT NULL,
    title character varying(255) NOT NULL,
    file_name character varying(255) NOT NULL,
    file_size integer,
    mime_type character varying(100) NOT NULL,
    blob_url character varying(500) NOT NULL,
    container_name character varying(100) NOT NULL,
    alt_text character varying(255),
    category public.image_category,
    is_active boolean DEFAULT true,
    uploaded_by uuid,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.image_library OWNER TO dbadmin;

--
-- Name: integrations; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.integrations (
    id uuid NOT NULL,
    type character varying(50) NOT NULL,
    name character varying(255) NOT NULL,
    enabled boolean DEFAULT false,
    status character varying(50) DEFAULT 'disconnected'::character varying,
    config jsonb,
    last_sync timestamp without time zone,
    sync_frequency character varying(50),
    error_message text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.integrations OWNER TO dbadmin;

--
-- Name: locations; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.locations (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    address_id uuid,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.locations OWNER TO dbadmin;

--
-- Name: organization_settings; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.organization_settings (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    logo_id uuid,
    primary_color character varying(7),
    secondary_color character varying(7),
    accent_color character varying(7),
    font_family character varying(100),
    heading_font_family character varying(100),
    timezone character varying(50) DEFAULT 'America/Chicago'::character varying,
    date_format character varying(50) DEFAULT 'MM/DD/YYYY'::character varying,
    time_format character varying(50) DEFAULT '12h'::character varying,
    currency character varying(3) DEFAULT 'USD'::character varying,
    language character varying(20) DEFAULT 'en'::character varying,
    address_id uuid,
    phone character varying(20),
    email character varying(255),
    website character varying(500),
    facebook_url character varying(500),
    twitter_url character varying(500),
    instagram_url character varying(500),
    youtube_url character varying(500),
    linkedin_url character varying(500),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.organization_settings OWNER TO dbadmin;

--
-- Name: pantry_appointments; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.pantry_appointments (
    id uuid NOT NULL,
    service_id uuid,
    schedule_id uuid,
    user_id uuid NOT NULL,
    appointment_date date NOT NULL,
    appointment_time time without time zone NOT NULL,
    status public.appointment_status DEFAULT 'scheduled'::public.appointment_status,
    household_size integer NOT NULL,
    check_in_time timestamp without time zone,
    check_out_time timestamp without time zone,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.pantry_appointments OWNER TO dbadmin;

--
-- Name: TABLE pantry_appointments; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.pantry_appointments IS 'Individual appointment bookings.
appointment_time represents the START of the time slot.
Actual appointment ends at appointment_time + service.appointment_duration_minutes
';


--
-- Name: pantry_schedules; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.pantry_schedules (
    id uuid NOT NULL,
    service_id uuid NOT NULL,
    day_of_week public.day_of_week NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.pantry_schedules OWNER TO dbadmin;

--
-- Name: TABLE pantry_schedules; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.pantry_schedules IS 'Defines which days each pantry is open and operating hours.
Example - Food Pantry: Monday (10:00-16:00), Wednesday (10:00-16:00), Friday (10:00-16:00)
Example - Clothing Pantry: Tuesday (09:00-16:30), Thursday (09:00-16:30), Friday (09:00-16:30)
';


--
-- Name: pantry_service_requirements; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.pantry_service_requirements (
    id uuid NOT NULL,
    service_id uuid NOT NULL,
    requirement_id uuid NOT NULL,
    created_by uuid,
    updated_by uuid,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.pantry_service_requirements OWNER TO dbadmin;

--
-- Name: TABLE pantry_service_requirements; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.pantry_service_requirements IS 'Junction table linking requirements to pantry services.
Example: Food Pantry may require "Proof of Residency" and "ID Required"
';


--
-- Name: pantry_services; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.pantry_services (
    id uuid NOT NULL,
    type public.pantry_type NOT NULL,
    location_id uuid,
    max_appointments_per_slot integer NOT NULL,
    visit_limit_days integer NOT NULL,
    appointment_duration_minutes integer NOT NULL,
    is_active boolean DEFAULT true,
    contact_person uuid,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.pantry_services OWNER TO dbadmin;

--
-- Name: TABLE pantry_services; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.pantry_services IS 'Defines global settings for each pantry type.
Example - Food Pantry: max 2 per slot, 15min appointments, can return every 14 days
Example - Clothing Pantry: max 1 per slot, 30min appointments, can return every 28 days
';


--
-- Name: partners; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.partners (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    partner_logo_id uuid,
    website character varying(500),
    partner_type public.partner_type,
    is_active boolean DEFAULT true,
    display_on_website boolean DEFAULT false,
    display_order integer,
    contact_name uuid,
    partnership_start_date date,
    partnership_end_date date,
    notes text,
    created_by uuid,
    updated_by uuid,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.partners OWNER TO dbadmin;

--
-- Name: payment_methods; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.payment_methods (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    stripe_payment_method_id character varying(255) NOT NULL,
    type public.payment_method_type NOT NULL,
    last_four character varying(4),
    brand character varying(50),
    bank_name character varying(255),
    expiry_month integer,
    expiry_year integer,
    is_default boolean DEFAULT false,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.payment_methods OWNER TO dbadmin;

--
-- Name: TABLE payment_methods; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.payment_methods IS 'Stores saved payment methods from Stripe.
stripe_payment_method_id references Stripe''s PaymentMethod object.
';


--
-- Name: permissions; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.permissions (
    id uuid NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    resource public.permission_resource NOT NULL,
    action public.permission_action NOT NULL,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.permissions OWNER TO dbadmin;

--
-- Name: persons; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.persons (
    id uuid NOT NULL,
    first_name character varying(100) NOT NULL,
    last_name character varying(100) NOT NULL,
    email character varying(255),
    phone character varying(20),
    date_of_birth date,
    gender public.gender,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.persons OWNER TO dbadmin;

--
-- Name: profiles; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.profiles (
    id uuid NOT NULL,
    user_id uuid,
    person_id uuid NOT NULL,
    address_id uuid,
    preferred_language public.user_language DEFAULT 'english'::public.user_language,
    volunteer_availability public.volunteer_availability,
    has_volunteered_before boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    profile_complete boolean DEFAULT false,
    days_available jsonb DEFAULT '[]'::jsonb
);


ALTER TABLE public.profiles OWNER TO dbadmin;

--
-- Name: recurrence_rules; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.recurrence_rules (
    id uuid NOT NULL,
    entity_type character varying(50) NOT NULL,
    entity_id uuid NOT NULL,
    rrule text NOT NULL,
    dtstart timestamp without time zone NOT NULL,
    dtend timestamp without time zone,
    timezone character varying(50) DEFAULT 'America/Chicago'::character varying,
    exceptions timestamp without time zone[],
    created_by uuid,
    updated_by uuid,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.recurrence_rules OWNER TO dbadmin;

--
-- Name: recurring_donations; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.recurring_donations (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    payment_method_id uuid NOT NULL,
    campaign_id uuid,
    amount numeric(12,2) NOT NULL,
    currency character varying(3) DEFAULT 'USD'::character varying,
    frequency public.donation_frequency NOT NULL,
    stripe_subscription_id character varying(255) NOT NULL,
    stripe_customer_id character varying(255) NOT NULL,
    next_payment_date date,
    started_at timestamp without time zone DEFAULT now() NOT NULL,
    cancelled_at timestamp without time zone,
    is_active boolean DEFAULT true,
    cancellation_reason text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.recurring_donations OWNER TO dbadmin;

--
-- Name: TABLE recurring_donations; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.recurring_donations IS 'Tracks recurring donation subscriptions.
Each successful charge creates a new record in donations table with recurring_donation_id.
stripe_customer_id links to Stripe Customer object.
';


--
-- Name: requirements; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.requirements (
    id uuid NOT NULL,
    requirement character varying(255) NOT NULL,
    created_by uuid,
    updated_by uuid,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.requirements OWNER TO dbadmin;

--
-- Name: role_permissions; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.role_permissions (
    id uuid NOT NULL,
    role_id uuid NOT NULL,
    permission_id uuid NOT NULL,
    granted_by uuid,
    granted_at timestamp without time zone DEFAULT now(),
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.role_permissions OWNER TO dbadmin;

--
-- Name: roles; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.roles (
    id uuid NOT NULL,
    name character varying(50) NOT NULL,
    description text,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.roles OWNER TO dbadmin;

--
-- Name: stripe_customers; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.stripe_customers (
    id uuid NOT NULL,
    user_id uuid,
    stripe_customer_id character varying(255) NOT NULL,
    stripe_account_id character varying(255),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.stripe_customers OWNER TO dbadmin;

--
-- Name: TABLE stripe_customers; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.stripe_customers IS 'Links users to Stripe Customer objects.
Created when user makes first donation or saves payment method.
';


--
-- Name: user_emergency_contacts; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.user_emergency_contacts (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    emergency_contact_id uuid NOT NULL,
    priority integer DEFAULT 1,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.user_emergency_contacts OWNER TO dbadmin;

--
-- Name: TABLE user_emergency_contacts; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.user_emergency_contacts IS 'Junction table allowing users to have multiple emergency contacts.
Priority indicates order of contact (1 = first to call, 2 = second, etc.)
';


--
-- Name: user_roles; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.user_roles (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    role_id uuid NOT NULL,
    assigned_by uuid,
    assigned_at timestamp without time zone DEFAULT now(),
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.user_roles OWNER TO dbadmin;

--
-- Name: users; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.users (
    id uuid NOT NULL,
    email character varying(255) NOT NULL,
    password character varying(255),
    email_verified boolean DEFAULT false,
    household_id uuid,
    is_active boolean DEFAULT true,
    is_staff boolean DEFAULT false,
    is_superuser boolean DEFAULT false,
    is_deleted boolean DEFAULT false,
    deleted_at timestamp without time zone,
    deletion_reason text,
    last_login timestamp without time zone,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.users OWNER TO dbadmin;

--
-- Name: TABLE users; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.users IS 'Password is nullable to support guest registrations.
When password is NULL = guest account (created via pantry appointment without signup)
When password is set = full account (user completed registration or set password)

Soft delete fields:
- is_deleted: Flag indicating account is soft deleted (default: false)
- deleted_at: Timestamp when account was soft deleted
- deletion_reason: Optional reason for deletion (user-provided or admin note)
';


--
-- Name: volunteer_opportunities; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.volunteer_opportunities (
    id uuid NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    featured_image_id uuid,
    category public.volunteer_category NOT NULL,
    location_id uuid,
    minimum_age integer DEFAULT 0,
    is_transportation_required boolean DEFAULT false,
    contact_person uuid,
    is_active boolean DEFAULT true,
    created_by uuid,
    updated_by uuid,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.volunteer_opportunities OWNER TO dbadmin;

--
-- Name: volunteer_opportunity_occurrences; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.volunteer_opportunity_occurrences (
    id uuid NOT NULL,
    opportunity_id uuid NOT NULL,
    recurrence_rule_id uuid,
    occurrence_datetime timestamp without time zone NOT NULL,
    end_datetime timestamp without time zone NOT NULL,
    timezone character varying(50) DEFAULT 'America/Chicago'::character varying,
    max_volunteers integer NOT NULL,
    is_cancelled boolean DEFAULT false,
    cancellation_reason text,
    is_individually_modified boolean DEFAULT false,
    override_title character varying(255),
    override_description text,
    override_location_id uuid,
    override_minimum_age integer,
    override_transportation_required boolean,
    override_featured_image_id uuid,
    created_by uuid,
    updated_by uuid,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.volunteer_opportunity_occurrences OWNER TO dbadmin;

--
-- Name: volunteer_opportunity_requirements; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.volunteer_opportunity_requirements (
    id uuid NOT NULL,
    opportunity_id uuid NOT NULL,
    requirement_id uuid NOT NULL,
    created_by uuid,
    updated_by uuid,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.volunteer_opportunity_requirements OWNER TO dbadmin;

--
-- Name: volunteer_registrations; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.volunteer_registrations (
    id uuid NOT NULL,
    occurrence_id uuid NOT NULL,
    household_id uuid,
    registered_by_user_id uuid NOT NULL,
    registered_for_user_id uuid,
    registered_for_household_member_id uuid,
    registered_date timestamp without time zone DEFAULT now(),
    status public.volunteer_status DEFAULT 'registered'::public.volunteer_status,
    hours_served numeric(5,2),
    check_in_time timestamp without time zone,
    check_out_time timestamp without time zone,
    created_by uuid,
    updated_by uuid,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.volunteer_registrations OWNER TO dbadmin;

--
-- Name: waiver_settings; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.waiver_settings (
    id uuid NOT NULL,
    waiver_expiration_days integer DEFAULT 365 NOT NULL,
    send_expiration_reminder boolean DEFAULT true,
    reminder_days_before_expiration integer DEFAULT 30,
    updated_by uuid,
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.waiver_settings OWNER TO dbadmin;

--
-- Name: TABLE waiver_settings; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.waiver_settings IS 'Global waiver settings. Only one row should exist.
Controls expiration periods and when waivers are required.
';


--
-- Name: waiver_submissions; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.waiver_submissions (
    id uuid NOT NULL,
    template_id uuid NOT NULL,
    user_id uuid NOT NULL,
    household_member_id uuid,
    signed_pdf_url character varying(500) NOT NULL,
    signature_image_url character varying(500),
    signature_data text,
    signed_at timestamp without time zone DEFAULT now() NOT NULL,
    expires_at timestamp without time zone NOT NULL,
    is_expired boolean DEFAULT false,
    ip_address inet,
    user_agent text,
    created_at timestamp without time zone DEFAULT now(),
    field_data jsonb
);


ALTER TABLE public.waiver_submissions OWNER TO dbadmin;

--
-- Name: TABLE waiver_submissions; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.waiver_submissions IS 'Tracks individual waiver signatures.
For adults: household_member_id is NULL
For minors: household_member_id points to the child, user_id is the parent who signed
expires_at is calculated at creation: signed_at + waiver_settings.expiration_days
Each person can have multiple submissions over time as waivers expire and are re-signed.
';


--
-- Name: waiver_template_fields; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.waiver_template_fields (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    template_id uuid NOT NULL,
    field_name character varying(100) NOT NULL,
    field_label character varying(255),
    field_type character varying(50) NOT NULL,
    page_number integer NOT NULL,
    x_position numeric(8,2) NOT NULL,
    y_position numeric(8,2) NOT NULL,
    width numeric(8,2),
    height numeric(8,2),
    required boolean DEFAULT true,
    autofill_key character varying(100),
    assigned_to character varying(50),
    created_by uuid,
    updated_by uuid,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.waiver_template_fields OWNER TO dbadmin;

--
-- Name: waiver_templates; Type: TABLE; Schema: public; Owner: dbadmin
--

CREATE TABLE public.waiver_templates (
    id uuid NOT NULL,
    waiver_type public.waiver_type NOT NULL,
    title character varying(255) NOT NULL,
    content text NOT NULL,
    version integer DEFAULT 1 NOT NULL,
    is_active boolean DEFAULT false,
    effective_date date NOT NULL,
    created_by uuid,
    updated_by uuid,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    document_id uuid
);


ALTER TABLE public.waiver_templates OWNER TO dbadmin;

--
-- Name: TABLE waiver_templates; Type: COMMENT; Schema: public; Owner: dbadmin
--

COMMENT ON TABLE public.waiver_templates IS 'Stores waiver template content with version tracking.
When content is updated, create new version and set old is_active = false.
Users sign specific versions, maintaining legal audit trail.
';


--
-- Name: django_migrations id; Type: DEFAULT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.django_migrations ALTER COLUMN id SET DEFAULT nextval('public.django_migrations_id_seq'::regclass);


--
-- Name: addresses addresses_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.addresses
    ADD CONSTRAINT addresses_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: auth_group auth_group_name_key; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.auth_group
    ADD CONSTRAINT auth_group_name_key UNIQUE (name);


--
-- Name: auth_group_permissions auth_group_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.auth_group_permissions
    ADD CONSTRAINT auth_group_permissions_pkey PRIMARY KEY (id);


--
-- Name: auth_group auth_group_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.auth_group
    ADD CONSTRAINT auth_group_pkey PRIMARY KEY (id);


--
-- Name: auth_permission auth_permission_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.auth_permission
    ADD CONSTRAINT auth_permission_pkey PRIMARY KEY (id);


--
-- Name: auth_user_groups auth_user_groups_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.auth_user_groups
    ADD CONSTRAINT auth_user_groups_pkey PRIMARY KEY (id);


--
-- Name: auth_user_user_permissions auth_user_user_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.auth_user_user_permissions
    ADD CONSTRAINT auth_user_user_permissions_pkey PRIMARY KEY (id);


--
-- Name: campaigns campaigns_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.campaigns
    ADD CONSTRAINT campaigns_pkey PRIMARY KEY (id);


--
-- Name: communication_preferences communication_preferences_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.communication_preferences
    ADD CONSTRAINT communication_preferences_pkey PRIMARY KEY (id);


--
-- Name: communication_preferences communication_preferences_user_id_key; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.communication_preferences
    ADD CONSTRAINT communication_preferences_user_id_key UNIQUE (user_id);


--
-- Name: communication_settings communication_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.communication_settings
    ADD CONSTRAINT communication_settings_pkey PRIMARY KEY (id);


--
-- Name: contact_inquiries contact_inquiries_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.contact_inquiries
    ADD CONSTRAINT contact_inquiries_pkey PRIMARY KEY (id);


--
-- Name: django_admin_log django_admin_log_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.django_admin_log
    ADD CONSTRAINT django_admin_log_pkey PRIMARY KEY (id);


--
-- Name: django_content_type django_content_type_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.django_content_type
    ADD CONSTRAINT django_content_type_pkey PRIMARY KEY (id);


--
-- Name: django_migrations django_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.django_migrations
    ADD CONSTRAINT django_migrations_pkey PRIMARY KEY (id);


--
-- Name: django_session django_session_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.django_session
    ADD CONSTRAINT django_session_pkey PRIMARY KEY (session_key);


--
-- Name: documents documents_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.documents
    ADD CONSTRAINT documents_pkey PRIMARY KEY (id);


--
-- Name: donation_receipts donation_receipts_donation_id_key; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.donation_receipts
    ADD CONSTRAINT donation_receipts_donation_id_key UNIQUE (donation_id);


--
-- Name: donation_receipts donation_receipts_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.donation_receipts
    ADD CONSTRAINT donation_receipts_pkey PRIMARY KEY (id);


--
-- Name: donation_receipts donation_receipts_receipt_number_key; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.donation_receipts
    ADD CONSTRAINT donation_receipts_receipt_number_key UNIQUE (receipt_number);


--
-- Name: donations donations_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.donations
    ADD CONSTRAINT donations_pkey PRIMARY KEY (id);


--
-- Name: emergency_contacts emergency_contacts_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.emergency_contacts
    ADD CONSTRAINT emergency_contacts_pkey PRIMARY KEY (id);


--
-- Name: event_registrations event_registrations_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.event_registrations
    ADD CONSTRAINT event_registrations_pkey PRIMARY KEY (id);


--
-- Name: event_requirements event_requirements_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.event_requirements
    ADD CONSTRAINT event_requirements_pkey PRIMARY KEY (id);


--
-- Name: events events_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_pkey PRIMARY KEY (id);


--
-- Name: household_members household_members_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.household_members
    ADD CONSTRAINT household_members_pkey PRIMARY KEY (id);


--
-- Name: households households_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.households
    ADD CONSTRAINT households_pkey PRIMARY KEY (id);


--
-- Name: image_library image_library_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.image_library
    ADD CONSTRAINT image_library_pkey PRIMARY KEY (id);


--
-- Name: integrations integrations_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.integrations
    ADD CONSTRAINT integrations_pkey PRIMARY KEY (id);


--
-- Name: locations locations_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_pkey PRIMARY KEY (id);


--
-- Name: organization_settings organization_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.organization_settings
    ADD CONSTRAINT organization_settings_pkey PRIMARY KEY (id);


--
-- Name: pantry_appointments pantry_appointments_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.pantry_appointments
    ADD CONSTRAINT pantry_appointments_pkey PRIMARY KEY (id);


--
-- Name: pantry_schedules pantry_schedules_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.pantry_schedules
    ADD CONSTRAINT pantry_schedules_pkey PRIMARY KEY (id);


--
-- Name: pantry_service_requirements pantry_service_requirements_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.pantry_service_requirements
    ADD CONSTRAINT pantry_service_requirements_pkey PRIMARY KEY (id);


--
-- Name: pantry_services pantry_services_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.pantry_services
    ADD CONSTRAINT pantry_services_pkey PRIMARY KEY (id);


--
-- Name: partners partners_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.partners
    ADD CONSTRAINT partners_pkey PRIMARY KEY (id);


--
-- Name: payment_methods payment_methods_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.payment_methods
    ADD CONSTRAINT payment_methods_pkey PRIMARY KEY (id);


--
-- Name: permissions permissions_name_key; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.permissions
    ADD CONSTRAINT permissions_name_key UNIQUE (name);


--
-- Name: permissions permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.permissions
    ADD CONSTRAINT permissions_pkey PRIMARY KEY (id);


--
-- Name: persons persons_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.persons
    ADD CONSTRAINT persons_pkey PRIMARY KEY (id);


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);


--
-- Name: profiles profiles_user_id_key; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_user_id_key UNIQUE (user_id);


--
-- Name: recurrence_rules recurrence_rules_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.recurrence_rules
    ADD CONSTRAINT recurrence_rules_pkey PRIMARY KEY (id);


--
-- Name: recurring_donations recurring_donations_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.recurring_donations
    ADD CONSTRAINT recurring_donations_pkey PRIMARY KEY (id);


--
-- Name: recurring_donations recurring_donations_stripe_subscription_id_key; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.recurring_donations
    ADD CONSTRAINT recurring_donations_stripe_subscription_id_key UNIQUE (stripe_subscription_id);


--
-- Name: requirements requirements_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.requirements
    ADD CONSTRAINT requirements_pkey PRIMARY KEY (id);


--
-- Name: requirements requirements_requirement_key; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.requirements
    ADD CONSTRAINT requirements_requirement_key UNIQUE (requirement);


--
-- Name: role_permissions role_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_pkey PRIMARY KEY (id);


--
-- Name: roles roles_name_key; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_name_key UNIQUE (name);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- Name: stripe_customers stripe_customers_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.stripe_customers
    ADD CONSTRAINT stripe_customers_pkey PRIMARY KEY (id);


--
-- Name: stripe_customers stripe_customers_stripe_customer_id_key; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.stripe_customers
    ADD CONSTRAINT stripe_customers_stripe_customer_id_key UNIQUE (stripe_customer_id);


--
-- Name: stripe_customers stripe_customers_user_id_key; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.stripe_customers
    ADD CONSTRAINT stripe_customers_user_id_key UNIQUE (user_id);


--
-- Name: user_emergency_contacts user_emergency_contacts_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.user_emergency_contacts
    ADD CONSTRAINT user_emergency_contacts_pkey PRIMARY KEY (id);


--
-- Name: user_roles user_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: volunteer_opportunities volunteer_opportunities_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunities
    ADD CONSTRAINT volunteer_opportunities_pkey PRIMARY KEY (id);


--
-- Name: volunteer_opportunity_occurrences volunteer_opportunity_occurrences_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunity_occurrences
    ADD CONSTRAINT volunteer_opportunity_occurrences_pkey PRIMARY KEY (id);


--
-- Name: volunteer_opportunity_requirements volunteer_opportunity_requirements_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunity_requirements
    ADD CONSTRAINT volunteer_opportunity_requirements_pkey PRIMARY KEY (id);


--
-- Name: volunteer_registrations volunteer_registrations_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_registrations
    ADD CONSTRAINT volunteer_registrations_pkey PRIMARY KEY (id);


--
-- Name: waiver_settings waiver_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.waiver_settings
    ADD CONSTRAINT waiver_settings_pkey PRIMARY KEY (id);


--
-- Name: waiver_submissions waiver_submissions_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.waiver_submissions
    ADD CONSTRAINT waiver_submissions_pkey PRIMARY KEY (id);


--
-- Name: waiver_template_fields waiver_template_fields_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.waiver_template_fields
    ADD CONSTRAINT waiver_template_fields_pkey PRIMARY KEY (id);


--
-- Name: waiver_templates waiver_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.waiver_templates
    ADD CONSTRAINT waiver_templates_pkey PRIMARY KEY (id);


--
-- Name: audit_logs_created_at_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX audit_logs_created_at_idx ON public.audit_logs USING btree (created_at);


--
-- Name: audit_logs_table_name_record_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX audit_logs_table_name_record_id_idx ON public.audit_logs USING btree (table_name, record_id);


--
-- Name: audit_logs_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX audit_logs_user_id_idx ON public.audit_logs USING btree (user_id);


--
-- Name: auth_group_name_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX auth_group_name_idx ON public.auth_group USING btree (name);


--
-- Name: auth_group_permissions_group_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX auth_group_permissions_group_id_idx ON public.auth_group_permissions USING btree (group_id);


--
-- Name: auth_group_permissions_group_id_permission_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX auth_group_permissions_group_id_permission_id_idx ON public.auth_group_permissions USING btree (group_id, permission_id);


--
-- Name: auth_group_permissions_permission_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX auth_group_permissions_permission_id_idx ON public.auth_group_permissions USING btree (permission_id);


--
-- Name: auth_permission_content_type_id_codename_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX auth_permission_content_type_id_codename_idx ON public.auth_permission USING btree (content_type_id, codename);


--
-- Name: auth_permission_content_type_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX auth_permission_content_type_id_idx ON public.auth_permission USING btree (content_type_id);


--
-- Name: auth_user_groups_group_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX auth_user_groups_group_id_idx ON public.auth_user_groups USING btree (group_id);


--
-- Name: auth_user_groups_user_id_group_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX auth_user_groups_user_id_group_id_idx ON public.auth_user_groups USING btree (user_id, group_id);


--
-- Name: auth_user_groups_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX auth_user_groups_user_id_idx ON public.auth_user_groups USING btree (user_id);


--
-- Name: auth_user_user_permissions_permission_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX auth_user_user_permissions_permission_id_idx ON public.auth_user_user_permissions USING btree (permission_id);


--
-- Name: auth_user_user_permissions_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX auth_user_user_permissions_user_id_idx ON public.auth_user_user_permissions USING btree (user_id);


--
-- Name: auth_user_user_permissions_user_id_permission_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX auth_user_user_permissions_user_id_permission_id_idx ON public.auth_user_user_permissions USING btree (user_id, permission_id);


--
-- Name: campaigns_end_date_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX campaigns_end_date_idx ON public.campaigns USING btree (end_date);


--
-- Name: campaigns_featured_image_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX campaigns_featured_image_id_idx ON public.campaigns USING btree (featured_image_id);


--
-- Name: campaigns_is_active_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX campaigns_is_active_idx ON public.campaigns USING btree (is_active);


--
-- Name: campaigns_start_date_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX campaigns_start_date_idx ON public.campaigns USING btree (start_date);


--
-- Name: communication_preferences_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX communication_preferences_user_id_idx ON public.communication_preferences USING btree (user_id);


--
-- Name: contact_inquiries_address_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX contact_inquiries_address_id_idx ON public.contact_inquiries USING btree (address_id);


--
-- Name: contact_inquiries_contacted_by_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX contact_inquiries_contacted_by_idx ON public.contact_inquiries USING btree (contacted_by);


--
-- Name: contact_inquiries_created_at_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX contact_inquiries_created_at_idx ON public.contact_inquiries USING btree (created_at);


--
-- Name: contact_inquiries_person_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX contact_inquiries_person_id_idx ON public.contact_inquiries USING btree (person_id);


--
-- Name: contact_inquiries_preferred_contact_method_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX contact_inquiries_preferred_contact_method_idx ON public.contact_inquiries USING btree (preferred_contact_method);


--
-- Name: contact_inquiries_status_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX contact_inquiries_status_idx ON public.contact_inquiries USING btree (status);


--
-- Name: django_admin_log_content_type_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX django_admin_log_content_type_id_idx ON public.django_admin_log USING btree (content_type_id);


--
-- Name: django_admin_log_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX django_admin_log_user_id_idx ON public.django_admin_log USING btree (user_id);


--
-- Name: django_content_type_app_label_model_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX django_content_type_app_label_model_idx ON public.django_content_type USING btree (app_label, model);


--
-- Name: django_session_expire_date_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX django_session_expire_date_idx ON public.django_session USING btree (expire_date);


--
-- Name: documents_entity_type_entity_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX documents_entity_type_entity_id_idx ON public.documents USING btree (entity_type, entity_id);


--
-- Name: donation_receipts_donation_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX donation_receipts_donation_id_idx ON public.donation_receipts USING btree (donation_id);


--
-- Name: donation_receipts_receipt_number_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX donation_receipts_receipt_number_idx ON public.donation_receipts USING btree (receipt_number);


--
-- Name: donation_receipts_tax_year_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX donation_receipts_tax_year_idx ON public.donation_receipts USING btree (tax_year);


--
-- Name: donations_campaign_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX donations_campaign_id_idx ON public.donations USING btree (campaign_id);


--
-- Name: donations_created_at_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX donations_created_at_idx ON public.donations USING btree (created_at);


--
-- Name: donations_payment_method_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX donations_payment_method_id_idx ON public.donations USING btree (payment_method_id);


--
-- Name: donations_recurring_donation_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX donations_recurring_donation_id_idx ON public.donations USING btree (recurring_donation_id);


--
-- Name: donations_status_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX donations_status_idx ON public.donations USING btree (status);


--
-- Name: donations_stripe_charge_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX donations_stripe_charge_id_idx ON public.donations USING btree (stripe_charge_id);


--
-- Name: donations_stripe_payment_intent_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX donations_stripe_payment_intent_id_idx ON public.donations USING btree (stripe_payment_intent_id);


--
-- Name: donations_type_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX donations_type_idx ON public.donations USING btree (type);


--
-- Name: donations_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX donations_user_id_idx ON public.donations USING btree (user_id);


--
-- Name: event_registrations_event_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX event_registrations_event_id_idx ON public.event_registrations USING btree (event_id);


--
-- Name: event_registrations_event_id_registered_for_household_membe_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX event_registrations_event_id_registered_for_household_membe_idx ON public.event_registrations USING btree (event_id, registered_for_household_member_id);


--
-- Name: event_registrations_event_id_registered_for_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX event_registrations_event_id_registered_for_user_id_idx ON public.event_registrations USING btree (event_id, registered_for_user_id);


--
-- Name: event_registrations_household_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX event_registrations_household_id_idx ON public.event_registrations USING btree (household_id);


--
-- Name: event_registrations_registered_by_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX event_registrations_registered_by_user_id_idx ON public.event_registrations USING btree (registered_by_user_id);


--
-- Name: event_registrations_registered_for_household_member_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX event_registrations_registered_for_household_member_id_idx ON public.event_registrations USING btree (registered_for_household_member_id);


--
-- Name: event_registrations_registered_for_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX event_registrations_registered_for_user_id_idx ON public.event_registrations USING btree (registered_for_user_id);


--
-- Name: event_registrations_status_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX event_registrations_status_idx ON public.event_registrations USING btree (status);


--
-- Name: event_requirements_event_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX event_requirements_event_id_idx ON public.event_requirements USING btree (event_id);


--
-- Name: event_requirements_event_id_requirement_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX event_requirements_event_id_requirement_id_idx ON public.event_requirements USING btree (event_id, requirement_id);


--
-- Name: event_requirements_requirement_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX event_requirements_requirement_id_idx ON public.event_requirements USING btree (requirement_id);


--
-- Name: events_category_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX events_category_idx ON public.events USING btree (category);


--
-- Name: events_event_date_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX events_event_date_idx ON public.events USING btree (event_date);


--
-- Name: events_featured_image_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX events_featured_image_id_idx ON public.events USING btree (featured_image_id);


--
-- Name: events_is_active_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX events_is_active_idx ON public.events USING btree (is_active);


--
-- Name: household_members_household_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX household_members_household_id_idx ON public.household_members USING btree (household_id);


--
-- Name: household_members_is_minor_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX household_members_is_minor_idx ON public.household_members USING btree (is_minor);


--
-- Name: household_members_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX household_members_user_id_idx ON public.household_members USING btree (user_id);


--
-- Name: households_primary_contact_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX households_primary_contact_user_id_idx ON public.households USING btree (primary_contact_user_id);


--
-- Name: idx_waiver_submissions_template_expired; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX idx_waiver_submissions_template_expired ON public.waiver_submissions USING btree (template_id, is_expired);


--
-- Name: idx_waiver_template_fields_template_id; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX idx_waiver_template_fields_template_id ON public.waiver_template_fields USING btree (template_id);


--
-- Name: idx_waiver_templates_document_id; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX idx_waiver_templates_document_id ON public.waiver_templates USING btree (document_id);


--
-- Name: image_library_category_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX image_library_category_idx ON public.image_library USING btree (category);


--
-- Name: image_library_created_at_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX image_library_created_at_idx ON public.image_library USING btree (created_at);


--
-- Name: image_library_is_active_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX image_library_is_active_idx ON public.image_library USING btree (is_active);


--
-- Name: image_library_uploaded_by_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX image_library_uploaded_by_idx ON public.image_library USING btree (uploaded_by);


--
-- Name: integrations_enabled_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX integrations_enabled_idx ON public.integrations USING btree (enabled);


--
-- Name: integrations_type_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX integrations_type_idx ON public.integrations USING btree (type);


--
-- Name: pantry_appointments_appointment_date_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX pantry_appointments_appointment_date_idx ON public.pantry_appointments USING btree (appointment_date);


--
-- Name: pantry_appointments_service_id_appointment_date_appointment_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX pantry_appointments_service_id_appointment_date_appointment_idx ON public.pantry_appointments USING btree (service_id, appointment_date, appointment_time, user_id);


--
-- Name: pantry_appointments_service_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX pantry_appointments_service_id_idx ON public.pantry_appointments USING btree (service_id);


--
-- Name: pantry_appointments_status_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX pantry_appointments_status_idx ON public.pantry_appointments USING btree (status);


--
-- Name: pantry_appointments_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX pantry_appointments_user_id_idx ON public.pantry_appointments USING btree (user_id);


--
-- Name: pantry_schedules_day_of_week_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX pantry_schedules_day_of_week_idx ON public.pantry_schedules USING btree (day_of_week);


--
-- Name: pantry_schedules_service_id_day_of_week_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX pantry_schedules_service_id_day_of_week_idx ON public.pantry_schedules USING btree (service_id, day_of_week);


--
-- Name: pantry_schedules_service_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX pantry_schedules_service_id_idx ON public.pantry_schedules USING btree (service_id);


--
-- Name: pantry_service_requirements_requirement_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX pantry_service_requirements_requirement_id_idx ON public.pantry_service_requirements USING btree (requirement_id);


--
-- Name: pantry_service_requirements_service_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX pantry_service_requirements_service_id_idx ON public.pantry_service_requirements USING btree (service_id);


--
-- Name: pantry_service_requirements_service_id_requirement_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX pantry_service_requirements_service_id_requirement_id_idx ON public.pantry_service_requirements USING btree (service_id, requirement_id);


--
-- Name: pantry_services_is_active_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX pantry_services_is_active_idx ON public.pantry_services USING btree (is_active);


--
-- Name: pantry_services_type_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX pantry_services_type_idx ON public.pantry_services USING btree (type);


--
-- Name: partners_is_active_display_on_website_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX partners_is_active_display_on_website_idx ON public.partners USING btree (is_active, display_on_website);


--
-- Name: partners_partner_logo_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX partners_partner_logo_id_idx ON public.partners USING btree (partner_logo_id);


--
-- Name: payment_methods_stripe_payment_method_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX payment_methods_stripe_payment_method_id_idx ON public.payment_methods USING btree (stripe_payment_method_id);


--
-- Name: payment_methods_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX payment_methods_user_id_idx ON public.payment_methods USING btree (user_id);


--
-- Name: payment_methods_user_id_is_default_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX payment_methods_user_id_is_default_idx ON public.payment_methods USING btree (user_id, is_default);


--
-- Name: permissions_name_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX permissions_name_idx ON public.permissions USING btree (name);


--
-- Name: persons_email_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX persons_email_idx ON public.persons USING btree (email);


--
-- Name: persons_first_name_last_name_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX persons_first_name_last_name_idx ON public.persons USING btree (first_name, last_name);


--
-- Name: profiles_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX profiles_user_id_idx ON public.profiles USING btree (user_id);


--
-- Name: profiles_user_id_idx1; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX profiles_user_id_idx1 ON public.profiles USING btree (user_id);


--
-- Name: recurrence_rules_dtstart_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX recurrence_rules_dtstart_idx ON public.recurrence_rules USING btree (dtstart);


--
-- Name: recurrence_rules_entity_type_entity_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX recurrence_rules_entity_type_entity_id_idx ON public.recurrence_rules USING btree (entity_type, entity_id);


--
-- Name: recurring_donations_is_active_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX recurring_donations_is_active_idx ON public.recurring_donations USING btree (is_active);


--
-- Name: recurring_donations_next_payment_date_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX recurring_donations_next_payment_date_idx ON public.recurring_donations USING btree (next_payment_date);


--
-- Name: recurring_donations_payment_method_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX recurring_donations_payment_method_id_idx ON public.recurring_donations USING btree (payment_method_id);


--
-- Name: recurring_donations_stripe_customer_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX recurring_donations_stripe_customer_id_idx ON public.recurring_donations USING btree (stripe_customer_id);


--
-- Name: recurring_donations_stripe_subscription_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX recurring_donations_stripe_subscription_id_idx ON public.recurring_donations USING btree (stripe_subscription_id);


--
-- Name: recurring_donations_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX recurring_donations_user_id_idx ON public.recurring_donations USING btree (user_id);


--
-- Name: role_permissions_role_id_permission_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX role_permissions_role_id_permission_id_idx ON public.role_permissions USING btree (role_id, permission_id);


--
-- Name: roles_name_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX roles_name_idx ON public.roles USING btree (name);


--
-- Name: stripe_customers_stripe_customer_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX stripe_customers_stripe_customer_id_idx ON public.stripe_customers USING btree (stripe_customer_id);


--
-- Name: stripe_customers_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX stripe_customers_user_id_idx ON public.stripe_customers USING btree (user_id);


--
-- Name: user_emergency_contacts_emergency_contact_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX user_emergency_contacts_emergency_contact_id_idx ON public.user_emergency_contacts USING btree (emergency_contact_id);


--
-- Name: user_emergency_contacts_user_id_emergency_contact_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX user_emergency_contacts_user_id_emergency_contact_id_idx ON public.user_emergency_contacts USING btree (user_id, emergency_contact_id);


--
-- Name: user_emergency_contacts_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX user_emergency_contacts_user_id_idx ON public.user_emergency_contacts USING btree (user_id);


--
-- Name: user_emergency_contacts_user_id_priority_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX user_emergency_contacts_user_id_priority_idx ON public.user_emergency_contacts USING btree (user_id, priority);


--
-- Name: user_roles_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX user_roles_user_id_idx ON public.user_roles USING btree (user_id);


--
-- Name: user_roles_user_id_role_id_is_active_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX user_roles_user_id_role_id_is_active_idx ON public.user_roles USING btree (user_id, role_id, is_active);


--
-- Name: users_email_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX users_email_idx ON public.users USING btree (email);


--
-- Name: users_email_idx1; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX users_email_idx1 ON public.users USING btree (email);


--
-- Name: users_household_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX users_household_id_idx ON public.users USING btree (household_id);


--
-- Name: users_is_active_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX users_is_active_idx ON public.users USING btree (is_active);


--
-- Name: users_is_active_is_deleted_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX users_is_active_is_deleted_idx ON public.users USING btree (is_active, is_deleted);


--
-- Name: users_is_deleted_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX users_is_deleted_idx ON public.users USING btree (is_deleted);


--
-- Name: volunteer_opportunities_category_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX volunteer_opportunities_category_idx ON public.volunteer_opportunities USING btree (category);


--
-- Name: volunteer_opportunities_featured_image_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX volunteer_opportunities_featured_image_id_idx ON public.volunteer_opportunities USING btree (featured_image_id);


--
-- Name: volunteer_opportunities_is_active_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX volunteer_opportunities_is_active_idx ON public.volunteer_opportunities USING btree (is_active);


--
-- Name: volunteer_opportunity_occurre_opportunity_id_occurrence_dat_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX volunteer_opportunity_occurre_opportunity_id_occurrence_dat_idx ON public.volunteer_opportunity_occurrences USING btree (opportunity_id, occurrence_datetime);


--
-- Name: volunteer_opportunity_occurrence_override_featured_image_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX volunteer_opportunity_occurrence_override_featured_image_id_idx ON public.volunteer_opportunity_occurrences USING btree (override_featured_image_id);


--
-- Name: volunteer_opportunity_occurrences_occurrence_datetime_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX volunteer_opportunity_occurrences_occurrence_datetime_idx ON public.volunteer_opportunity_occurrences USING btree (occurrence_datetime);


--
-- Name: volunteer_opportunity_occurrences_opportunity_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX volunteer_opportunity_occurrences_opportunity_id_idx ON public.volunteer_opportunity_occurrences USING btree (opportunity_id);


--
-- Name: volunteer_opportunity_occurrences_recurrence_rule_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX volunteer_opportunity_occurrences_recurrence_rule_id_idx ON public.volunteer_opportunity_occurrences USING btree (recurrence_rule_id);


--
-- Name: volunteer_opportunity_require_opportunity_id_requirement_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX volunteer_opportunity_require_opportunity_id_requirement_id_idx ON public.volunteer_opportunity_requirements USING btree (opportunity_id, requirement_id);


--
-- Name: volunteer_opportunity_requirements_opportunity_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX volunteer_opportunity_requirements_opportunity_id_idx ON public.volunteer_opportunity_requirements USING btree (opportunity_id);


--
-- Name: volunteer_opportunity_requirements_requirement_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX volunteer_opportunity_requirements_requirement_id_idx ON public.volunteer_opportunity_requirements USING btree (requirement_id);


--
-- Name: volunteer_registrations_household_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX volunteer_registrations_household_id_idx ON public.volunteer_registrations USING btree (household_id);


--
-- Name: volunteer_registrations_occurrence_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX volunteer_registrations_occurrence_id_idx ON public.volunteer_registrations USING btree (occurrence_id);


--
-- Name: volunteer_registrations_occurrence_id_registered_for_househ_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX volunteer_registrations_occurrence_id_registered_for_househ_idx ON public.volunteer_registrations USING btree (occurrence_id, registered_for_household_member_id);


--
-- Name: volunteer_registrations_occurrence_id_registered_for_user_i_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX volunteer_registrations_occurrence_id_registered_for_user_i_idx ON public.volunteer_registrations USING btree (occurrence_id, registered_for_user_id);


--
-- Name: volunteer_registrations_registered_by_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX volunteer_registrations_registered_by_user_id_idx ON public.volunteer_registrations USING btree (registered_by_user_id);


--
-- Name: volunteer_registrations_registered_for_household_member_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX volunteer_registrations_registered_for_household_member_id_idx ON public.volunteer_registrations USING btree (registered_for_household_member_id);


--
-- Name: volunteer_registrations_registered_for_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX volunteer_registrations_registered_for_user_id_idx ON public.volunteer_registrations USING btree (registered_for_user_id);


--
-- Name: volunteer_registrations_status_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX volunteer_registrations_status_idx ON public.volunteer_registrations USING btree (status);


--
-- Name: waiver_submissions_expires_at_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX waiver_submissions_expires_at_idx ON public.waiver_submissions USING btree (expires_at);


--
-- Name: waiver_submissions_household_member_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX waiver_submissions_household_member_id_idx ON public.waiver_submissions USING btree (household_member_id);


--
-- Name: waiver_submissions_is_expired_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX waiver_submissions_is_expired_idx ON public.waiver_submissions USING btree (is_expired);


--
-- Name: waiver_submissions_template_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX waiver_submissions_template_id_idx ON public.waiver_submissions USING btree (template_id);


--
-- Name: waiver_submissions_template_id_user_id_household_member_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX waiver_submissions_template_id_user_id_household_member_id_idx ON public.waiver_submissions USING btree (template_id, user_id, household_member_id);


--
-- Name: waiver_submissions_user_id_household_member_id_is_expired_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX waiver_submissions_user_id_household_member_id_is_expired_idx ON public.waiver_submissions USING btree (user_id, household_member_id, is_expired);


--
-- Name: waiver_submissions_user_id_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX waiver_submissions_user_id_idx ON public.waiver_submissions USING btree (user_id);


--
-- Name: waiver_templates_is_active_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX waiver_templates_is_active_idx ON public.waiver_templates USING btree (is_active);


--
-- Name: waiver_templates_waiver_type_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX waiver_templates_waiver_type_idx ON public.waiver_templates USING btree (waiver_type);


--
-- Name: waiver_templates_waiver_type_is_active_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE INDEX waiver_templates_waiver_type_is_active_idx ON public.waiver_templates USING btree (waiver_type, is_active);


--
-- Name: waiver_templates_waiver_type_version_idx; Type: INDEX; Schema: public; Owner: dbadmin
--

CREATE UNIQUE INDEX waiver_templates_waiver_type_version_idx ON public.waiver_templates USING btree (waiver_type, version);


--
-- Name: audit_logs audit_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: auth_group_permissions auth_group_permissions_group_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.auth_group_permissions
    ADD CONSTRAINT auth_group_permissions_group_id_fkey FOREIGN KEY (group_id) REFERENCES public.auth_group(id);


--
-- Name: auth_group_permissions auth_group_permissions_permission_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.auth_group_permissions
    ADD CONSTRAINT auth_group_permissions_permission_id_fkey FOREIGN KEY (permission_id) REFERENCES public.auth_permission(id);


--
-- Name: auth_permission auth_permission_content_type_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.auth_permission
    ADD CONSTRAINT auth_permission_content_type_id_fkey FOREIGN KEY (content_type_id) REFERENCES public.django_content_type(id);


--
-- Name: auth_user_groups auth_user_groups_group_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.auth_user_groups
    ADD CONSTRAINT auth_user_groups_group_id_fkey FOREIGN KEY (group_id) REFERENCES public.auth_group(id);


--
-- Name: auth_user_groups auth_user_groups_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.auth_user_groups
    ADD CONSTRAINT auth_user_groups_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: auth_user_user_permissions auth_user_user_permissions_permission_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.auth_user_user_permissions
    ADD CONSTRAINT auth_user_user_permissions_permission_id_fkey FOREIGN KEY (permission_id) REFERENCES public.auth_permission(id);


--
-- Name: auth_user_user_permissions auth_user_user_permissions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.auth_user_user_permissions
    ADD CONSTRAINT auth_user_user_permissions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: campaigns campaigns_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.campaigns
    ADD CONSTRAINT campaigns_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: campaigns campaigns_featured_image_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.campaigns
    ADD CONSTRAINT campaigns_featured_image_id_fkey FOREIGN KEY (featured_image_id) REFERENCES public.image_library(id);


--
-- Name: communication_preferences communication_preferences_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.communication_preferences
    ADD CONSTRAINT communication_preferences_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: contact_inquiries contact_inquiries_address_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.contact_inquiries
    ADD CONSTRAINT contact_inquiries_address_id_fkey FOREIGN KEY (address_id) REFERENCES public.addresses(id);


--
-- Name: contact_inquiries contact_inquiries_contacted_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.contact_inquiries
    ADD CONSTRAINT contact_inquiries_contacted_by_fkey FOREIGN KEY (contacted_by) REFERENCES public.users(id);


--
-- Name: contact_inquiries contact_inquiries_person_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.contact_inquiries
    ADD CONSTRAINT contact_inquiries_person_id_fkey FOREIGN KEY (person_id) REFERENCES public.persons(id);


--
-- Name: django_admin_log django_admin_log_content_type_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.django_admin_log
    ADD CONSTRAINT django_admin_log_content_type_id_fkey FOREIGN KEY (content_type_id) REFERENCES public.django_content_type(id);


--
-- Name: django_admin_log django_admin_log_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.django_admin_log
    ADD CONSTRAINT django_admin_log_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: documents documents_uploaded_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.documents
    ADD CONSTRAINT documents_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES public.users(id);


--
-- Name: donation_receipts donation_receipts_donation_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.donation_receipts
    ADD CONSTRAINT donation_receipts_donation_id_fkey FOREIGN KEY (donation_id) REFERENCES public.donations(id);


--
-- Name: donation_receipts donation_receipts_receipt_document_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.donation_receipts
    ADD CONSTRAINT donation_receipts_receipt_document_id_fkey FOREIGN KEY (receipt_document_id) REFERENCES public.documents(id);


--
-- Name: donations donations_campaign_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.donations
    ADD CONSTRAINT donations_campaign_id_fkey FOREIGN KEY (campaign_id) REFERENCES public.campaigns(id);


--
-- Name: donations donations_payment_method_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.donations
    ADD CONSTRAINT donations_payment_method_id_fkey FOREIGN KEY (payment_method_id) REFERENCES public.payment_methods(id);


--
-- Name: donations donations_recurring_donation_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.donations
    ADD CONSTRAINT donations_recurring_donation_id_fkey FOREIGN KEY (recurring_donation_id) REFERENCES public.recurring_donations(id);


--
-- Name: donations donations_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.donations
    ADD CONSTRAINT donations_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: emergency_contacts emergency_contacts_person_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.emergency_contacts
    ADD CONSTRAINT emergency_contacts_person_id_fkey FOREIGN KEY (person_id) REFERENCES public.persons(id);


--
-- Name: event_registrations event_registrations_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.event_registrations
    ADD CONSTRAINT event_registrations_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id);


--
-- Name: event_registrations event_registrations_household_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.event_registrations
    ADD CONSTRAINT event_registrations_household_id_fkey FOREIGN KEY (household_id) REFERENCES public.households(id);


--
-- Name: event_registrations event_registrations_registered_by_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.event_registrations
    ADD CONSTRAINT event_registrations_registered_by_user_id_fkey FOREIGN KEY (registered_by_user_id) REFERENCES public.users(id);


--
-- Name: event_registrations event_registrations_registered_for_household_member_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.event_registrations
    ADD CONSTRAINT event_registrations_registered_for_household_member_id_fkey FOREIGN KEY (registered_for_household_member_id) REFERENCES public.household_members(id);


--
-- Name: event_registrations event_registrations_registered_for_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.event_registrations
    ADD CONSTRAINT event_registrations_registered_for_user_id_fkey FOREIGN KEY (registered_for_user_id) REFERENCES public.users(id);


--
-- Name: event_requirements event_requirements_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.event_requirements
    ADD CONSTRAINT event_requirements_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: event_requirements event_requirements_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.event_requirements
    ADD CONSTRAINT event_requirements_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id);


--
-- Name: event_requirements event_requirements_requirement_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.event_requirements
    ADD CONSTRAINT event_requirements_requirement_id_fkey FOREIGN KEY (requirement_id) REFERENCES public.requirements(id);


--
-- Name: event_requirements event_requirements_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.event_requirements
    ADD CONSTRAINT event_requirements_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: events events_contact_person_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_contact_person_fkey FOREIGN KEY (contact_person) REFERENCES public.users(id);


--
-- Name: events events_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: events events_featured_image_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_featured_image_id_fkey FOREIGN KEY (featured_image_id) REFERENCES public.image_library(id);


--
-- Name: events events_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.locations(id);


--
-- Name: household_members household_members_household_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.household_members
    ADD CONSTRAINT household_members_household_id_fkey FOREIGN KEY (household_id) REFERENCES public.households(id);


--
-- Name: household_members household_members_person_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.household_members
    ADD CONSTRAINT household_members_person_id_fkey FOREIGN KEY (person_id) REFERENCES public.persons(id);


--
-- Name: household_members household_members_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.household_members
    ADD CONSTRAINT household_members_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: households households_primary_contact_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.households
    ADD CONSTRAINT households_primary_contact_user_id_fkey FOREIGN KEY (primary_contact_user_id) REFERENCES public.users(id);


--
-- Name: image_library image_library_uploaded_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.image_library
    ADD CONSTRAINT image_library_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES public.users(id);


--
-- Name: locations locations_address_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_address_id_fkey FOREIGN KEY (address_id) REFERENCES public.addresses(id);


--
-- Name: organization_settings organization_settings_address_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.organization_settings
    ADD CONSTRAINT organization_settings_address_id_fkey FOREIGN KEY (address_id) REFERENCES public.addresses(id);


--
-- Name: organization_settings organization_settings_logo_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.organization_settings
    ADD CONSTRAINT organization_settings_logo_id_fkey FOREIGN KEY (logo_id) REFERENCES public.image_library(id);


--
-- Name: pantry_appointments pantry_appointments_schedule_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.pantry_appointments
    ADD CONSTRAINT pantry_appointments_schedule_id_fkey FOREIGN KEY (schedule_id) REFERENCES public.pantry_schedules(id);


--
-- Name: pantry_appointments pantry_appointments_service_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.pantry_appointments
    ADD CONSTRAINT pantry_appointments_service_id_fkey FOREIGN KEY (service_id) REFERENCES public.pantry_services(id);


--
-- Name: pantry_appointments pantry_appointments_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.pantry_appointments
    ADD CONSTRAINT pantry_appointments_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: pantry_schedules pantry_schedules_service_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.pantry_schedules
    ADD CONSTRAINT pantry_schedules_service_id_fkey FOREIGN KEY (service_id) REFERENCES public.pantry_services(id);


--
-- Name: pantry_service_requirements pantry_service_requirements_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.pantry_service_requirements
    ADD CONSTRAINT pantry_service_requirements_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: pantry_service_requirements pantry_service_requirements_requirement_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.pantry_service_requirements
    ADD CONSTRAINT pantry_service_requirements_requirement_id_fkey FOREIGN KEY (requirement_id) REFERENCES public.requirements(id);


--
-- Name: pantry_service_requirements pantry_service_requirements_service_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.pantry_service_requirements
    ADD CONSTRAINT pantry_service_requirements_service_id_fkey FOREIGN KEY (service_id) REFERENCES public.pantry_services(id);


--
-- Name: pantry_service_requirements pantry_service_requirements_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.pantry_service_requirements
    ADD CONSTRAINT pantry_service_requirements_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: pantry_services pantry_services_contact_person_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.pantry_services
    ADD CONSTRAINT pantry_services_contact_person_fkey FOREIGN KEY (contact_person) REFERENCES public.users(id);


--
-- Name: pantry_services pantry_services_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.pantry_services
    ADD CONSTRAINT pantry_services_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.locations(id);


--
-- Name: partners partners_contact_name_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.partners
    ADD CONSTRAINT partners_contact_name_fkey FOREIGN KEY (contact_name) REFERENCES public.persons(id);


--
-- Name: partners partners_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.partners
    ADD CONSTRAINT partners_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: partners partners_partner_logo_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.partners
    ADD CONSTRAINT partners_partner_logo_id_fkey FOREIGN KEY (partner_logo_id) REFERENCES public.image_library(id);


--
-- Name: partners partners_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.partners
    ADD CONSTRAINT partners_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: payment_methods payment_methods_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.payment_methods
    ADD CONSTRAINT payment_methods_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: profiles profiles_address_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_address_id_fkey FOREIGN KEY (address_id) REFERENCES public.addresses(id);


--
-- Name: profiles profiles_person_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_person_id_fkey FOREIGN KEY (person_id) REFERENCES public.persons(id);


--
-- Name: profiles profiles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: recurrence_rules recurrence_rules_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.recurrence_rules
    ADD CONSTRAINT recurrence_rules_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: recurrence_rules recurrence_rules_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.recurrence_rules
    ADD CONSTRAINT recurrence_rules_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: recurring_donations recurring_donations_campaign_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.recurring_donations
    ADD CONSTRAINT recurring_donations_campaign_id_fkey FOREIGN KEY (campaign_id) REFERENCES public.campaigns(id);


--
-- Name: recurring_donations recurring_donations_payment_method_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.recurring_donations
    ADD CONSTRAINT recurring_donations_payment_method_id_fkey FOREIGN KEY (payment_method_id) REFERENCES public.payment_methods(id);


--
-- Name: recurring_donations recurring_donations_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.recurring_donations
    ADD CONSTRAINT recurring_donations_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: requirements requirements_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.requirements
    ADD CONSTRAINT requirements_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: requirements requirements_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.requirements
    ADD CONSTRAINT requirements_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: role_permissions role_permissions_granted_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_granted_by_fkey FOREIGN KEY (granted_by) REFERENCES public.users(id);


--
-- Name: role_permissions role_permissions_permission_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_permission_id_fkey FOREIGN KEY (permission_id) REFERENCES public.permissions(id);


--
-- Name: role_permissions role_permissions_role_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_role_id_fkey FOREIGN KEY (role_id) REFERENCES public.roles(id);


--
-- Name: stripe_customers stripe_customers_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.stripe_customers
    ADD CONSTRAINT stripe_customers_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: user_emergency_contacts user_emergency_contacts_emergency_contact_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.user_emergency_contacts
    ADD CONSTRAINT user_emergency_contacts_emergency_contact_id_fkey FOREIGN KEY (emergency_contact_id) REFERENCES public.emergency_contacts(id);


--
-- Name: user_emergency_contacts user_emergency_contacts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.user_emergency_contacts
    ADD CONSTRAINT user_emergency_contacts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: user_roles user_roles_assigned_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_assigned_by_fkey FOREIGN KEY (assigned_by) REFERENCES public.users(id);


--
-- Name: user_roles user_roles_role_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_role_id_fkey FOREIGN KEY (role_id) REFERENCES public.roles(id);


--
-- Name: user_roles user_roles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: users users_household_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_household_id_fkey FOREIGN KEY (household_id) REFERENCES public.households(id);


--
-- Name: volunteer_opportunities volunteer_opportunities_contact_person_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunities
    ADD CONSTRAINT volunteer_opportunities_contact_person_fkey FOREIGN KEY (contact_person) REFERENCES public.users(id);


--
-- Name: volunteer_opportunities volunteer_opportunities_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunities
    ADD CONSTRAINT volunteer_opportunities_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: volunteer_opportunities volunteer_opportunities_featured_image_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunities
    ADD CONSTRAINT volunteer_opportunities_featured_image_id_fkey FOREIGN KEY (featured_image_id) REFERENCES public.image_library(id);


--
-- Name: volunteer_opportunities volunteer_opportunities_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunities
    ADD CONSTRAINT volunteer_opportunities_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.locations(id);


--
-- Name: volunteer_opportunities volunteer_opportunities_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunities
    ADD CONSTRAINT volunteer_opportunities_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: volunteer_opportunity_occurrences volunteer_opportunity_occurrenc_override_featured_image_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunity_occurrences
    ADD CONSTRAINT volunteer_opportunity_occurrenc_override_featured_image_id_fkey FOREIGN KEY (override_featured_image_id) REFERENCES public.image_library(id);


--
-- Name: volunteer_opportunity_occurrences volunteer_opportunity_occurrences_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunity_occurrences
    ADD CONSTRAINT volunteer_opportunity_occurrences_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: volunteer_opportunity_occurrences volunteer_opportunity_occurrences_opportunity_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunity_occurrences
    ADD CONSTRAINT volunteer_opportunity_occurrences_opportunity_id_fkey FOREIGN KEY (opportunity_id) REFERENCES public.volunteer_opportunities(id);


--
-- Name: volunteer_opportunity_occurrences volunteer_opportunity_occurrences_override_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunity_occurrences
    ADD CONSTRAINT volunteer_opportunity_occurrences_override_location_id_fkey FOREIGN KEY (override_location_id) REFERENCES public.locations(id);


--
-- Name: volunteer_opportunity_occurrences volunteer_opportunity_occurrences_recurrence_rule_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunity_occurrences
    ADD CONSTRAINT volunteer_opportunity_occurrences_recurrence_rule_id_fkey FOREIGN KEY (recurrence_rule_id) REFERENCES public.recurrence_rules(id);


--
-- Name: volunteer_opportunity_occurrences volunteer_opportunity_occurrences_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunity_occurrences
    ADD CONSTRAINT volunteer_opportunity_occurrences_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: volunteer_opportunity_requirements volunteer_opportunity_requirements_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunity_requirements
    ADD CONSTRAINT volunteer_opportunity_requirements_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: volunteer_opportunity_requirements volunteer_opportunity_requirements_opportunity_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunity_requirements
    ADD CONSTRAINT volunteer_opportunity_requirements_opportunity_id_fkey FOREIGN KEY (opportunity_id) REFERENCES public.volunteer_opportunities(id);


--
-- Name: volunteer_opportunity_requirements volunteer_opportunity_requirements_requirement_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunity_requirements
    ADD CONSTRAINT volunteer_opportunity_requirements_requirement_id_fkey FOREIGN KEY (requirement_id) REFERENCES public.requirements(id);


--
-- Name: volunteer_opportunity_requirements volunteer_opportunity_requirements_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_opportunity_requirements
    ADD CONSTRAINT volunteer_opportunity_requirements_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: volunteer_registrations volunteer_registrations_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_registrations
    ADD CONSTRAINT volunteer_registrations_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: volunteer_registrations volunteer_registrations_household_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_registrations
    ADD CONSTRAINT volunteer_registrations_household_id_fkey FOREIGN KEY (household_id) REFERENCES public.households(id);


--
-- Name: volunteer_registrations volunteer_registrations_occurrence_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_registrations
    ADD CONSTRAINT volunteer_registrations_occurrence_id_fkey FOREIGN KEY (occurrence_id) REFERENCES public.volunteer_opportunity_occurrences(id);


--
-- Name: volunteer_registrations volunteer_registrations_registered_by_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_registrations
    ADD CONSTRAINT volunteer_registrations_registered_by_user_id_fkey FOREIGN KEY (registered_by_user_id) REFERENCES public.users(id);


--
-- Name: volunteer_registrations volunteer_registrations_registered_for_household_member_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_registrations
    ADD CONSTRAINT volunteer_registrations_registered_for_household_member_id_fkey FOREIGN KEY (registered_for_household_member_id) REFERENCES public.household_members(id);


--
-- Name: volunteer_registrations volunteer_registrations_registered_for_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_registrations
    ADD CONSTRAINT volunteer_registrations_registered_for_user_id_fkey FOREIGN KEY (registered_for_user_id) REFERENCES public.users(id);


--
-- Name: volunteer_registrations volunteer_registrations_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.volunteer_registrations
    ADD CONSTRAINT volunteer_registrations_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: waiver_settings waiver_settings_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.waiver_settings
    ADD CONSTRAINT waiver_settings_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: waiver_submissions waiver_submissions_household_member_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.waiver_submissions
    ADD CONSTRAINT waiver_submissions_household_member_id_fkey FOREIGN KEY (household_member_id) REFERENCES public.household_members(id);


--
-- Name: waiver_submissions waiver_submissions_template_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.waiver_submissions
    ADD CONSTRAINT waiver_submissions_template_id_fkey FOREIGN KEY (template_id) REFERENCES public.waiver_templates(id);


--
-- Name: waiver_submissions waiver_submissions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.waiver_submissions
    ADD CONSTRAINT waiver_submissions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: waiver_template_fields waiver_template_fields_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.waiver_template_fields
    ADD CONSTRAINT waiver_template_fields_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: waiver_template_fields waiver_template_fields_template_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.waiver_template_fields
    ADD CONSTRAINT waiver_template_fields_template_id_fkey FOREIGN KEY (template_id) REFERENCES public.waiver_templates(id) ON DELETE CASCADE;


--
-- Name: waiver_template_fields waiver_template_fields_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.waiver_template_fields
    ADD CONSTRAINT waiver_template_fields_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- Name: waiver_templates waiver_templates_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.waiver_templates
    ADD CONSTRAINT waiver_templates_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: waiver_templates waiver_templates_document_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.waiver_templates
    ADD CONSTRAINT waiver_templates_document_id_fkey FOREIGN KEY (document_id) REFERENCES public.documents(id);


--
-- Name: waiver_templates waiver_templates_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: dbadmin
--

ALTER TABLE ONLY public.waiver_templates
    ADD CONSTRAINT waiver_templates_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- PostgreSQL database dump complete
--

\unrestrict 5RmsYuMr9lZz734nrFo76nl74c7tEhjbMX7X1dCjZ3JnqhhcICs3vvmQLV00GEa

