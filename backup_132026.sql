--
-- PostgreSQL database dump
--

\restrict EwZsgkpZ1VrW2rBT5eXLCMcPw05fe0GKeAOMgXLW2Z9I3fRcOEQtCXyyOPP7cEW

-- Dumped from database version 16.10
-- Dumped by pg_dump version 16.10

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
-- Name: pg_trgm; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA public;


--
-- Name: EXTENSION pg_trgm; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pg_trgm IS 'text similarity measurement and index searching based on trigrams';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: account_catalogs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.account_catalogs (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    account_id character varying(36) NOT NULL,
    product_id character varying(36) NOT NULL,
    is_exclusive boolean DEFAULT false,
    is_approved boolean DEFAULT true,
    approved_by_id character varying(36),
    approved_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.account_catalogs OWNER TO postgres;

--
-- Name: approval_actions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.approval_actions (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    instance_id character varying(36) NOT NULL,
    step_id character varying(36) NOT NULL,
    user_id character varying(36) NOT NULL,
    action character varying(20) NOT NULL,
    comment text,
    delegated_to_id character varying(36),
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.approval_actions OWNER TO postgres;

--
-- Name: approval_instances; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.approval_instances (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    workflow_id character varying(36) NOT NULL,
    request_id character varying(36) NOT NULL,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    current_step_order integer DEFAULT 1 NOT NULL,
    submitted_by_id character varying(36) NOT NULL,
    submitted_at timestamp without time zone DEFAULT now() NOT NULL,
    completed_at timestamp without time zone
);


ALTER TABLE public.approval_instances OWNER TO postgres;

--
-- Name: approval_workflow_rules; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.approval_workflow_rules (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    workflow_id character varying(36) NOT NULL,
    field character varying(50) NOT NULL,
    operator character varying(20) NOT NULL,
    value text NOT NULL,
    priority integer DEFAULT 0 NOT NULL
);


ALTER TABLE public.approval_workflow_rules OWNER TO postgres;

--
-- Name: approval_workflow_steps; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.approval_workflow_steps (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    workflow_id character varying(36) NOT NULL,
    name text NOT NULL,
    description text,
    step_order integer NOT NULL,
    approver_type character varying(30) NOT NULL,
    approver_role character varying(50),
    approver_user_id character varying(36),
    require_all_approvers boolean DEFAULT false NOT NULL,
    timeout_hours integer,
    can_delegate boolean DEFAULT true NOT NULL
);


ALTER TABLE public.approval_workflow_steps OWNER TO postgres;

--
-- Name: approval_workflows; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.approval_workflows (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    name text NOT NULL,
    description text,
    is_active boolean DEFAULT true NOT NULL,
    is_default boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.approval_workflows OWNER TO postgres;

--
-- Name: auction_bids; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.auction_bids (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    auction_id character varying(36) NOT NULL,
    supplier_id character varying(36) NOT NULL,
    supplier_user_id character varying(36) NOT NULL,
    bid_amount numeric(15,2) NOT NULL,
    previous_bid_amount numeric(15,2),
    rank integer,
    notes text,
    is_auto_bid boolean DEFAULT false,
    is_winning boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.auction_bids OWNER TO postgres;

--
-- Name: auction_participants; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.auction_participants (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    auction_id character varying(36) NOT NULL,
    supplier_id character varying(36) NOT NULL,
    status character varying(20) DEFAULT 'invited'::character varying NOT NULL,
    invited_at timestamp without time zone DEFAULT now() NOT NULL,
    responded_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.auction_participants OWNER TO postgres;

--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.audit_logs (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    user_id character varying(36),
    action character varying(50) NOT NULL,
    entity_type character varying(50) NOT NULL,
    entity_id character varying(36),
    old_data json,
    new_data json,
    description text,
    ip_address character varying(45),
    user_agent text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.audit_logs OWNER TO postgres;

--
-- Name: auth_users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.auth_users (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    email character varying,
    first_name character varying,
    last_name character varying,
    profile_image_url character varying,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.auth_users OWNER TO postgres;

--
-- Name: auto_discounts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.auto_discounts (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    name character varying(200) NOT NULL,
    description text,
    discount_type character varying(20) NOT NULL,
    discount_method character varying(20) NOT NULL,
    discount_value numeric(15,2) NOT NULL,
    min_order_total numeric(15,2),
    min_quantity integer,
    category_filter character varying(100),
    account_id character varying(36),
    contract_id character varying(36),
    valid_from timestamp without time zone DEFAULT now() NOT NULL,
    valid_until timestamp without time zone,
    is_active boolean DEFAULT true,
    priority integer DEFAULT 0,
    is_stackable boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.auto_discounts OWNER TO postgres;

--
-- Name: budget_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.budget_settings (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    block_on_budget_exceeded boolean DEFAULT false,
    warning_threshold_percent integer DEFAULT 80,
    critical_threshold_percent integer DEFAULT 100,
    require_approval_on_exceed boolean DEFAULT true,
    allow_over_budget_with_approval boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.budget_settings OWNER TO postgres;

--
-- Name: budgets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.budgets (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    cost_center_id character varying(36),
    department character varying(100),
    year integer NOT NULL,
    month integer,
    total_amount numeric(15,2) DEFAULT '0'::numeric NOT NULL,
    committed_amount numeric(15,2) DEFAULT '0'::numeric NOT NULL,
    spent_amount numeric(15,2) DEFAULT '0'::numeric NOT NULL,
    currency character varying(3) DEFAULT 'BRL'::character varying NOT NULL,
    notes text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.budgets OWNER TO postgres;

--
-- Name: business_units; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.business_units (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    parent_id character varying(36),
    code character varying(50) NOT NULL,
    name character varying(255) NOT NULL,
    type character varying(50) DEFAULT 'branch'::character varying NOT NULL,
    level integer DEFAULT 0 NOT NULL,
    cnpj character varying(18),
    address text,
    manager_id character varying(36),
    budget_total numeric(15,2) DEFAULT '0'::numeric,
    budget_allocated numeric(15,2) DEFAULT '0'::numeric,
    budget_spent numeric(15,2) DEFAULT '0'::numeric,
    allow_cross_unit_visibility boolean DEFAULT false,
    allow_request_transfer boolean DEFAULT false,
    inherit_parent_approval_policy boolean DEFAULT true,
    is_active boolean DEFAULT true,
    path text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.business_units OWNER TO postgres;

--
-- Name: cart_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cart_items (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    user_id character varying(36) NOT NULL,
    organization_id character varying(36) NOT NULL,
    product_id character varying(36),
    product_name character varying(255) NOT NULL,
    product_category character varying(100),
    product_ncm_code character varying(20),
    quantity integer DEFAULT 1 NOT NULL,
    unit_price numeric(15,2) NOT NULL,
    supplier_id character varying(36),
    supplier_name character varying(255),
    contract_id character varying(36),
    has_contract boolean DEFAULT false NOT NULL,
    mode character varying(20) DEFAULT 'checkout'::character varying NOT NULL,
    metadata jsonb,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.cart_items OWNER TO postgres;

--
-- Name: chat_channels; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chat_channels (
    id integer NOT NULL,
    request_id character varying(36) NOT NULL,
    organization_id character varying(36) NOT NULL,
    type character varying(20) DEFAULT 'internal'::character varying NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    supplier_id character varying(36),
    status character varying(20) DEFAULT 'active'::character varying,
    archived_at timestamp without time zone,
    retention_years integer DEFAULT 3,
    created_at timestamp without time zone DEFAULT now(),
    created_by_id character varying(36)
);


ALTER TABLE public.chat_channels OWNER TO postgres;

--
-- Name: chat_channels_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.chat_channels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.chat_channels_id_seq OWNER TO postgres;

--
-- Name: chat_channels_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.chat_channels_id_seq OWNED BY public.chat_channels.id;


--
-- Name: chat_messages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chat_messages (
    id integer NOT NULL,
    channel_id integer NOT NULL,
    sender_id character varying(36),
    sender_company_id character varying(36),
    content text NOT NULL,
    message_type character varying(20) DEFAULT 'text'::character varying,
    reply_to_id integer,
    mentions text[],
    attachment_url character varying,
    attachment_name character varying,
    is_edited boolean DEFAULT false,
    edited_at timestamp without time zone,
    is_deleted boolean DEFAULT false,
    deleted_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.chat_messages OWNER TO postgres;

--
-- Name: chat_messages_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.chat_messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.chat_messages_id_seq OWNER TO postgres;

--
-- Name: chat_messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.chat_messages_id_seq OWNED BY public.chat_messages.id;


--
-- Name: chat_participants; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chat_participants (
    id integer NOT NULL,
    channel_id integer NOT NULL,
    user_id character varying(36),
    company_id character varying(36),
    role character varying(20) DEFAULT 'participant'::character varying NOT NULL,
    department character varying(100),
    can_post boolean DEFAULT true,
    can_mention boolean DEFAULT true,
    last_read_at timestamp without time zone,
    joined_at timestamp without time zone DEFAULT now(),
    left_at timestamp without time zone,
    invited_by_id character varying(36)
);


ALTER TABLE public.chat_participants OWNER TO postgres;

--
-- Name: chat_participants_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.chat_participants_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.chat_participants_id_seq OWNER TO postgres;

--
-- Name: chat_participants_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.chat_participants_id_seq OWNED BY public.chat_participants.id;


--
-- Name: companies; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.companies (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    name text NOT NULL,
    type character varying(20) NOT NULL,
    category text,
    cnpj character varying(18),
    location text,
    email text,
    phone character varying(20),
    rating numeric(3,2) DEFAULT '0'::numeric,
    verified boolean DEFAULT false,
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    inscricao_estadual character varying(20),
    state_code character varying(2),
    fiscal_regime character varying(30) DEFAULT 'simples_nacional'::character varying
);


ALTER TABLE public.companies OWNER TO postgres;

--
-- Name: contract_alerts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.contract_alerts (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    contract_id character varying(36) NOT NULL,
    alert_type character varying(20) NOT NULL,
    days_until_expiry integer,
    sent_at timestamp without time zone,
    acknowledged_by_id character varying(36),
    acknowledged_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.contract_alerts OWNER TO postgres;

--
-- Name: contract_products; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.contract_products (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    contract_id character varying(36) NOT NULL,
    product_id character varying(36) NOT NULL,
    contract_price numeric(15,2) NOT NULL,
    max_quantity integer,
    used_quantity integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.contract_products OWNER TO postgres;

--
-- Name: conversations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.conversations (
    id integer NOT NULL,
    title text NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.conversations OWNER TO postgres;

--
-- Name: conversations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.conversations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.conversations_id_seq OWNER TO postgres;

--
-- Name: conversations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.conversations_id_seq OWNED BY public.conversations.id;


--
-- Name: cost_centers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cost_centers (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    code character varying(50) NOT NULL,
    name text NOT NULL,
    manager_id character varying(36),
    budget_total numeric(15,2) DEFAULT '0'::numeric,
    budget_used numeric(15,2) DEFAULT '0'::numeric,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.cost_centers OWNER TO postgres;

--
-- Name: evaluation_criteria; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.evaluation_criteria (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    template_id character varying(36) NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    category character varying(30) DEFAULT 'custom'::character varying NOT NULL,
    weight integer DEFAULT 10 NOT NULL,
    min_score integer DEFAULT 0 NOT NULL,
    max_score integer DEFAULT 10 NOT NULL,
    is_required boolean DEFAULT true,
    sort_order integer DEFAULT 0 NOT NULL
);


ALTER TABLE public.evaluation_criteria OWNER TO postgres;

--
-- Name: evaluation_criteria_templates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.evaluation_criteria_templates (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    evaluation_method character varying(30) DEFAULT 'best_value'::character varying NOT NULL,
    is_default boolean DEFAULT false,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.evaluation_criteria_templates OWNER TO postgres;

--
-- Name: favorite_list_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.favorite_list_items (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    list_id character varying(36) NOT NULL,
    product_id character varying(36),
    product_name character varying(255) NOT NULL,
    product_category character varying(100),
    ncm_code character varying(20),
    unit character varying(50) DEFAULT 'unidade'::character varying,
    default_quantity integer DEFAULT 1,
    preferred_supplier_id character varying(36),
    preferred_supplier_name character varying(255),
    last_known_price numeric(15,2),
    last_price_updated_at timestamp without time zone,
    notes text,
    sort_order integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.favorite_list_items OWNER TO postgres;

--
-- Name: favorite_list_shares; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.favorite_list_shares (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    list_id character varying(36) NOT NULL,
    shared_with_user_id character varying(36) NOT NULL,
    permission character varying(20) DEFAULT 'view'::character varying NOT NULL,
    shared_by_id character varying(36) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.favorite_list_shares OWNER TO postgres;

--
-- Name: favorite_lists; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.favorite_lists (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    owner_id character varying(36) NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    is_public boolean DEFAULT false,
    allow_sharing boolean DEFAULT true,
    item_count integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.favorite_lists OWNER TO postgres;

--
-- Name: help_feedback; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.help_feedback (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    topic_id character varying(36) NOT NULL,
    user_id character varying(36) NOT NULL,
    useful boolean NOT NULL,
    comment text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.help_feedback OWNER TO postgres;

--
-- Name: help_topics; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.help_topics (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36),
    slug character varying(100) NOT NULL,
    title text NOT NULL,
    content text NOT NULL,
    type character varying(20) DEFAULT 'doc'::character varying NOT NULL,
    category character varying(50),
    roles text[],
    video_url text,
    sort_order integer DEFAULT 0 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    version integer DEFAULT 1 NOT NULL,
    created_by character varying(36),
    updated_by character varying(36),
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.help_topics OWNER TO postgres;

--
-- Name: idempotency_keys; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.idempotency_keys (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    key character varying(255) NOT NULL,
    user_id character varying(36) NOT NULL,
    endpoint text NOT NULL,
    method character varying(10) NOT NULL,
    status_code integer,
    response_body jsonb,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    expires_at timestamp without time zone NOT NULL
);


ALTER TABLE public.idempotency_keys OWNER TO postgres;

--
-- Name: messages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.messages (
    id integer NOT NULL,
    conversation_id integer NOT NULL,
    role text NOT NULL,
    content text NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.messages OWNER TO postgres;

--
-- Name: messages_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.messages_id_seq OWNER TO postgres;

--
-- Name: messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.messages_id_seq OWNED BY public.messages.id;


--
-- Name: negotiated_prices; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.negotiated_prices (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    product_id character varying(36) NOT NULL,
    account_id character varying(36),
    contract_id character varying(36),
    negotiated_price numeric(15,2) NOT NULL,
    discount_percent numeric(5,2),
    valid_from timestamp without time zone DEFAULT now() NOT NULL,
    valid_until timestamp without time zone,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.negotiated_prices OWNER TO postgres;

--
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    user_id character varying(36),
    type character varying(50) NOT NULL,
    title text NOT NULL,
    message text NOT NULL,
    link text,
    metadata json,
    read boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- Name: onboarding_progress; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.onboarding_progress (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    user_id character varying(36) NOT NULL,
    organization_id character varying(36) NOT NULL,
    role character varying(50) DEFAULT 'requisitante'::character varying NOT NULL,
    tour_completed boolean DEFAULT false NOT NULL,
    tour_dismissed boolean DEFAULT false NOT NULL,
    tour_current_step integer DEFAULT 0 NOT NULL,
    checklist_items jsonb DEFAULT '{}'::jsonb NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.onboarding_progress OWNER TO postgres;

--
-- Name: order_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_items (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    order_id character varying(36) NOT NULL,
    product_id character varying(36),
    product_name character varying(255) NOT NULL,
    product_category character varying(100),
    ncm_code character varying(20),
    quantity integer DEFAULT 1 NOT NULL,
    unit_price numeric(15,2) NOT NULL,
    total_price numeric(15,2) NOT NULL,
    icms_rate numeric(5,2),
    ipi_rate numeric(5,2),
    pis_rate numeric(5,2),
    cofins_rate numeric(5,2),
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.order_items OWNER TO postgres;

--
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    code character varying(50) NOT NULL,
    buyer_id character varying(36) NOT NULL,
    supplier_id character varying(36),
    supplier_name character varying(255),
    request_id character varying(36),
    proposal_id character varying(36),
    status character varying(50) DEFAULT 'pending'::character varying NOT NULL,
    payment_status character varying(50) DEFAULT 'pending'::character varying NOT NULL,
    payment_terms character varying(100),
    subtotal numeric(15,2) NOT NULL,
    tax_amount numeric(15,2) DEFAULT '0'::numeric,
    shipping_amount numeric(15,2) DEFAULT '0'::numeric,
    total_amount numeric(15,2) NOT NULL,
    currency character varying(3) DEFAULT 'BRL'::character varying NOT NULL,
    delivery_address text,
    delivery_date timestamp without time zone,
    notes text,
    approved_by character varying(36),
    approved_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- Name: organizations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.organizations (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    cnpj character varying(18),
    address text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    session_timeout_minutes integer DEFAULT 30 NOT NULL
);


ALTER TABLE public.organizations OWNER TO postgres;

--
-- Name: password_reset_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.password_reset_tokens (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    user_id character varying(36) NOT NULL,
    token character varying(128) NOT NULL,
    expires_at timestamp without time zone NOT NULL,
    used_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.password_reset_tokens OWNER TO postgres;

--
-- Name: price_history; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.price_history (
    id integer NOT NULL,
    organization_id character varying(36) NOT NULL,
    ncm_code character varying(10),
    item_name character varying(255) NOT NULL,
    unit_price numeric(18,4) NOT NULL,
    currency character varying(3) DEFAULT 'BRL'::character varying,
    company_id character varying(36),
    proposal_id character varying(36),
    recorded_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.price_history OWNER TO postgres;

--
-- Name: price_history_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.price_history_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.price_history_id_seq OWNER TO postgres;

--
-- Name: price_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.price_history_id_seq OWNED BY public.price_history.id;


--
-- Name: price_tiers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.price_tiers (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    product_id character varying(36) NOT NULL,
    account_id character varying(36),
    min_quantity integer NOT NULL,
    max_quantity integer,
    tier_price numeric(15,2) NOT NULL,
    discount_percent numeric(5,2),
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.price_tiers OWNER TO postgres;

--
-- Name: product_catalog; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_catalog (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    supplier_id character varying(36),
    sku character varying(100),
    name text NOT NULL,
    description text,
    category character varying(100),
    subcategory character varying(100),
    ncm_code character varying(10),
    unit character varying(20) DEFAULT 'UN'::character varying NOT NULL,
    base_price numeric(15,2) NOT NULL,
    market_price numeric(15,2),
    currency character varying(3) DEFAULT 'BRL'::character varying NOT NULL,
    image_url text,
    specifications jsonb,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.product_catalog OWNER TO postgres;

--
-- Name: projects; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.projects (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    code character varying(50) NOT NULL,
    name text NOT NULL,
    description text,
    cost_center_id character varying(36),
    department character varying(100),
    budget_amount numeric(15,2) DEFAULT '0'::numeric,
    spent_amount numeric(15,2) DEFAULT '0'::numeric,
    start_date timestamp without time zone,
    end_date timestamp without time zone,
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.projects OWNER TO postgres;

--
-- Name: proposal_evaluations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.proposal_evaluations (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    proposal_id character varying(36) NOT NULL,
    evaluated_by_id character varying(36) NOT NULL,
    price_score integer DEFAULT 0 NOT NULL,
    quality_score integer DEFAULT 0 NOT NULL,
    delivery_score integer DEFAULT 0 NOT NULL,
    technical_score integer DEFAULT 0 NOT NULL,
    overall_score numeric(5,2) DEFAULT '0'::numeric NOT NULL,
    price_weight integer DEFAULT 40 NOT NULL,
    quality_weight integer DEFAULT 30 NOT NULL,
    delivery_weight integer DEFAULT 15 NOT NULL,
    technical_weight integer DEFAULT 15 NOT NULL,
    notes text,
    recommendation character varying(20),
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.proposal_evaluations OWNER TO postgres;

--
-- Name: proposal_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.proposal_items (
    id integer NOT NULL,
    proposal_id character varying(36) NOT NULL,
    request_item_id integer NOT NULL,
    unit_price numeric(15,2) NOT NULL,
    quantity integer NOT NULL,
    brand_model text,
    lead_time character varying(100),
    notes text,
    total_price numeric(15,2) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    ncm_code character varying(10),
    cfop_code character varying(4),
    icms_rate numeric(5,2) DEFAULT '0'::numeric,
    icms_amount numeric(15,2) DEFAULT '0'::numeric,
    ipi_rate numeric(5,2) DEFAULT '0'::numeric,
    ipi_amount numeric(15,2) DEFAULT '0'::numeric,
    pis_rate numeric(5,2) DEFAULT '0'::numeric,
    cofins_rate numeric(5,2) DEFAULT '0'::numeric
);


ALTER TABLE public.proposal_items OWNER TO postgres;

--
-- Name: proposal_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.proposal_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.proposal_items_id_seq OWNER TO postgres;

--
-- Name: proposal_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.proposal_items_id_seq OWNED BY public.proposal_items.id;


--
-- Name: proposals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.proposals (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    request_id character varying(36) NOT NULL,
    company_id character varying(36) NOT NULL,
    submitted_by_id character varying(36),
    code character varying(50) NOT NULL,
    currency character varying(3) DEFAULT 'BRL'::character varying NOT NULL,
    payment_terms text,
    valid_until timestamp without time zone,
    freight_type character varying(20) DEFAULT 'cif'::character varying,
    freight_cost numeric(15,2) DEFAULT '0'::numeric,
    remarks text,
    total_amount numeric(15,2) NOT NULL,
    status character varying(20) DEFAULT 'submitted'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    submitted_at timestamp without time zone,
    total_icms numeric(15,2) DEFAULT '0'::numeric,
    total_ipi numeric(15,2) DEFAULT '0'::numeric,
    total_pis numeric(15,2) DEFAULT '0'::numeric,
    total_cofins numeric(15,2) DEFAULT '0'::numeric,
    total_with_taxes numeric(15,2)
);


ALTER TABLE public.proposals OWNER TO postgres;

--
-- Name: questionnaire_questions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.questionnaire_questions (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    template_id character varying(36) NOT NULL,
    text text NOT NULL,
    description text,
    type character varying(20) NOT NULL,
    options json,
    weight integer DEFAULT 1 NOT NULL,
    required boolean DEFAULT true NOT NULL,
    order_index integer DEFAULT 0 NOT NULL,
    min_value integer,
    max_value integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.questionnaire_questions OWNER TO postgres;

--
-- Name: questionnaire_responses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.questionnaire_responses (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    assignment_id character varying(36) NOT NULL,
    question_id character varying(36) NOT NULL,
    answer_text text,
    answer_number numeric(15,2),
    answer_boolean boolean,
    answer_option_ids json,
    file_reference text,
    score integer,
    reviewer_comments text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.questionnaire_responses OWNER TO postgres;

--
-- Name: questionnaire_templates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.questionnaire_templates (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    name text NOT NULL,
    description text,
    category character varying(50),
    status character varying(20) DEFAULT 'draft'::character varying NOT NULL,
    created_by_id character varying(36) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.questionnaire_templates OWNER TO postgres;

--
-- Name: request_attachments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.request_attachments (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    request_id character varying(36) NOT NULL,
    file_name text NOT NULL,
    file_size integer NOT NULL,
    mime_type character varying(100),
    storage_path text NOT NULL,
    uploaded_by character varying(36) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.request_attachments OWNER TO postgres;

--
-- Name: request_evaluation_config; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.request_evaluation_config (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    request_id character varying(36) NOT NULL,
    template_id character varying(36),
    custom_criteria json,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.request_evaluation_config OWNER TO postgres;

--
-- Name: request_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.request_items (
    id integer NOT NULL,
    request_id character varying(36) NOT NULL,
    name text NOT NULL,
    description text,
    category text,
    quantity integer NOT NULL,
    unit character varying(20) DEFAULT 'Unidade'::character varying NOT NULL,
    target_price numeric(15,2),
    specifications json,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    ncm_code character varying(10)
);


ALTER TABLE public.request_items OWNER TO postgres;

--
-- Name: request_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.request_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.request_items_id_seq OWNER TO postgres;

--
-- Name: request_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.request_items_id_seq OWNED BY public.request_items.id;


--
-- Name: request_template_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.request_template_items (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    template_id character varying(36) NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    category character varying(100),
    ncm_code character varying(20),
    unit character varying(50) DEFAULT 'unidade'::character varying,
    default_quantity integer DEFAULT 1,
    specifications text,
    sort_order integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.request_template_items OWNER TO postgres;

--
-- Name: request_templates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.request_templates (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    created_by_id character varying(36) NOT NULL,
    name character varying(255) NOT NULL,
    category character varying(100),
    description text,
    type character varying(50) DEFAULT 'rfp'::character varying,
    delivery_location text,
    default_deadline_days integer DEFAULT 14,
    is_public boolean DEFAULT false,
    usage_count integer DEFAULT 0,
    last_used_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.request_templates OWNER TO postgres;

--
-- Name: request_transfers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.request_transfers (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    request_id character varying(36) NOT NULL,
    from_unit_id character varying(36) NOT NULL,
    to_unit_id character varying(36) NOT NULL,
    transferred_by_id character varying(36) NOT NULL,
    reason text,
    status character varying(20) DEFAULT 'pending'::character varying,
    approved_by_id character varying(36),
    approved_at timestamp without time zone,
    notes text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.request_transfers OWNER TO postgres;

--
-- Name: requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.requests (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    created_by_id character varying(36) NOT NULL,
    code character varying(50) NOT NULL,
    title text NOT NULL,
    description text,
    type character varying(20) DEFAULT 'rfp'::character varying NOT NULL,
    cost_center_id character varying(36),
    currency character varying(3) DEFAULT 'BRL'::character varying NOT NULL,
    deadline timestamp without time zone,
    desired_delivery_date timestamp without time zone,
    delivery_location text,
    delivery_flexible boolean DEFAULT false,
    visibility character varying(20) DEFAULT 'private'::character varying NOT NULL,
    status character varying(20) DEFAULT 'draft'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    published_at timestamp without time zone,
    project_id character varying(36),
    estimated_value numeric(15,2) DEFAULT '0'::numeric,
    business_unit_id character varying(36)
);


ALTER TABLE public.requests OWNER TO postgres;

--
-- Name: reverse_auctions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.reverse_auctions (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    request_id character varying(36) NOT NULL,
    created_by_id character varying(36) NOT NULL,
    title text NOT NULL,
    description text,
    status character varying(20) DEFAULT 'draft'::character varying NOT NULL,
    auction_type character varying(20) DEFAULT 'english_reverse'::character varying NOT NULL,
    starting_price numeric(15,2) NOT NULL,
    current_lowest_bid numeric(15,2),
    minimum_decrement numeric(15,2) DEFAULT 0.01,
    decrement_type character varying(20) DEFAULT 'value'::character varying NOT NULL,
    currency character varying(3) DEFAULT 'BRL'::character varying NOT NULL,
    start_time timestamp without time zone NOT NULL,
    end_time timestamp without time zone NOT NULL,
    original_end_time timestamp without time zone NOT NULL,
    auto_extend boolean DEFAULT true,
    extension_minutes integer DEFAULT 5,
    extension_trigger_minutes integer DEFAULT 2,
    max_extensions integer DEFAULT 10,
    extensions_used integer DEFAULT 0,
    reserve_price numeric(15,2),
    winner_id character varying(36),
    total_bids integer DEFAULT 0,
    total_participants integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.reverse_auctions OWNER TO postgres;

--
-- Name: sessions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sessions (
    sid character varying NOT NULL,
    sess jsonb NOT NULL,
    expire timestamp without time zone NOT NULL
);


ALTER TABLE public.sessions OWNER TO postgres;

--
-- Name: supplier_alert_preferences; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.supplier_alert_preferences (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    company_id character varying(36),
    user_id character varying(36) NOT NULL,
    categories text[],
    regions text[],
    types text[],
    min_volume integer,
    max_volume integer,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.supplier_alert_preferences OWNER TO postgres;

--
-- Name: supplier_contracts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.supplier_contracts (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    supplier_id character varying(36) NOT NULL,
    contract_number character varying(100) NOT NULL,
    title character varying(300) NOT NULL,
    description text,
    payment_terms character varying(100),
    delivery_terms character varying(200),
    minimum_order_value numeric(15,2),
    start_date timestamp without time zone NOT NULL,
    end_date timestamp without time zone NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    alert_days jsonb DEFAULT '[30, 15, 7]'::jsonb,
    block_on_expiry boolean DEFAULT true,
    document_url text,
    signed_by_id character varying(36),
    signed_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.supplier_contracts OWNER TO postgres;

--
-- Name: supplier_documents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.supplier_documents (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    company_id character varying(36) NOT NULL,
    type character varying(50) NOT NULL,
    name text NOT NULL,
    file_name text NOT NULL,
    object_path text NOT NULL,
    file_size integer,
    mime_type character varying(100),
    expires_at timestamp without time zone,
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    uploaded_by_id character varying(36) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.supplier_documents OWNER TO postgres;

--
-- Name: supplier_questionnaire_assignments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.supplier_questionnaire_assignments (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    template_id character varying(36) NOT NULL,
    company_id character varying(36) NOT NULL,
    assigned_by_id character varying(36) NOT NULL,
    due_date timestamp without time zone,
    status character varying(20) DEFAULT 'assigned'::character varying NOT NULL,
    total_score numeric(5,2),
    max_possible_score integer,
    reviewed_by_id character varying(36),
    review_notes text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    submitted_at timestamp without time zone,
    reviewed_at timestamp without time zone,
    last_reminder_sent_at timestamp without time zone
);


ALTER TABLE public.supplier_questionnaire_assignments OWNER TO postgres;

--
-- Name: unit_approval_policies; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.unit_approval_policies (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    business_unit_id character varying(36) NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    min_amount numeric(15,2) DEFAULT '0'::numeric,
    max_amount numeric(15,2),
    requires_approval boolean DEFAULT true,
    approver_roles text[],
    approver_user_ids text[],
    escalation_unit_id character varying(36),
    auto_approve_if_under_limit boolean DEFAULT false,
    limit_for_auto_approve numeric(15,2),
    is_active boolean DEFAULT true,
    priority integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.unit_approval_policies OWNER TO postgres;

--
-- Name: user_business_units; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_business_units (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    user_id character varying(36) NOT NULL,
    business_unit_id character varying(36) NOT NULL,
    role character varying(50) DEFAULT 'member'::character varying,
    is_primary boolean DEFAULT false,
    can_view_subordinates boolean DEFAULT false,
    can_view_all boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.user_business_units OWNER TO postgres;

--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id character varying(36) DEFAULT gen_random_uuid() NOT NULL,
    organization_id character varying(36) NOT NULL,
    username text NOT NULL,
    email text NOT NULL,
    password text NOT NULL,
    name text NOT NULL,
    role character varying(50) DEFAULT 'requisitante'::character varying NOT NULL,
    department text,
    cost_center_id character varying(36),
    status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: chat_channels id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_channels ALTER COLUMN id SET DEFAULT nextval('public.chat_channels_id_seq'::regclass);


--
-- Name: chat_messages id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_messages ALTER COLUMN id SET DEFAULT nextval('public.chat_messages_id_seq'::regclass);


--
-- Name: chat_participants id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_participants ALTER COLUMN id SET DEFAULT nextval('public.chat_participants_id_seq'::regclass);


--
-- Name: conversations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conversations ALTER COLUMN id SET DEFAULT nextval('public.conversations_id_seq'::regclass);


--
-- Name: messages id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.messages ALTER COLUMN id SET DEFAULT nextval('public.messages_id_seq'::regclass);


--
-- Name: price_history id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.price_history ALTER COLUMN id SET DEFAULT nextval('public.price_history_id_seq'::regclass);


--
-- Name: proposal_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposal_items ALTER COLUMN id SET DEFAULT nextval('public.proposal_items_id_seq'::regclass);


--
-- Name: request_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.request_items ALTER COLUMN id SET DEFAULT nextval('public.request_items_id_seq'::regclass);


--
-- Data for Name: account_catalogs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.account_catalogs (id, organization_id, account_id, product_id, is_exclusive, is_approved, approved_by_id, approved_at, created_at) FROM stdin;
7e849a9c-ca2e-4040-8e4e-f3d4149b0d9d	0dd6a192-48ba-421f-ada6-260526794109	83579061-e4b0-4f46-a05a-0521e1853e9c	f1473ded-4abf-4560-8334-28948c817104	f	t	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-12-01 10:00:00	2025-11-15 09:00:00
73b62e92-3aa7-4741-810a-b155e2bb6a1b	0dd6a192-48ba-421f-ada6-260526794109	83579061-e4b0-4f46-a05a-0521e1853e9c	cf180d8a-8973-47bc-ac3b-7dc7d6516f2f	f	t	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-12-01 10:00:00	2025-11-15 09:00:00
4aff5d07-53b6-4534-ba1e-5e35cd762a88	0dd6a192-48ba-421f-ada6-260526794109	83579061-e4b0-4f46-a05a-0521e1853e9c	3ecd49f7-0daf-4a95-9c9d-55db14ce48b4	f	t	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-12-01 10:00:00	2025-11-15 09:00:00
8661af77-4fb0-4cae-9c46-653d1f30ad56	0dd6a192-48ba-421f-ada6-260526794109	83579061-e4b0-4f46-a05a-0521e1853e9c	e42ec3c2-7d0f-4ce9-bef2-b917d4112288	t	t	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-12-01 10:00:00	2025-11-15 09:00:00
b3a0dea0-ea59-4341-bf75-64c89d51bc7a	0dd6a192-48ba-421f-ada6-260526794109	83579061-e4b0-4f46-a05a-0521e1853e9c	860e9052-3395-4df1-aad1-740e2ce5616a	t	t	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-12-01 10:00:00	2025-11-15 09:00:00
7c601fec-760e-47e2-a1a0-fdb97dd865d8	0dd6a192-48ba-421f-ada6-260526794109	ad553671-2f94-462a-8f56-a1996ab39a40	4f7687e4-cbe9-4c71-820c-4df730fdb98b	f	t	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-12-05 14:00:00	2025-11-20 10:00:00
6ddb83b3-2942-490e-b4fe-ec0f807696c9	0dd6a192-48ba-421f-ada6-260526794109	ad553671-2f94-462a-8f56-a1996ab39a40	61c8f610-9698-41f6-9d56-daf25177d7c7	f	t	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-12-05 14:00:00	2025-11-20 10:00:00
ee11cdf3-8c04-429d-a20e-a0c5001865bc	0dd6a192-48ba-421f-ada6-260526794109	ad553671-2f94-462a-8f56-a1996ab39a40	275e62c1-f956-4bd1-89bb-1657fd73beba	f	t	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-12-05 14:00:00	2025-11-20 10:00:00
27facbd8-e3ee-44dc-858f-b2653f7ea4d2	0dd6a192-48ba-421f-ada6-260526794109	ad553671-2f94-462a-8f56-a1996ab39a40	0d660de7-4d35-4bd2-b95f-d332c373bb0d	f	t	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-12-05 14:00:00	2025-11-20 10:00:00
84460034-c066-4a2e-8347-b36e3a07d401	0dd6a192-48ba-421f-ada6-260526794109	d26a5584-7056-494d-836d-39c4d7af8a04	d0a339fb-b36c-4a05-b5c9-a77a4448e492	f	t	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-11-25 11:00:00	2025-11-10 09:00:00
c233f5c2-edf0-4a46-801e-1e225284360c	0dd6a192-48ba-421f-ada6-260526794109	d26a5584-7056-494d-836d-39c4d7af8a04	13cfd6a0-3bf7-4d5f-89fc-8b346bfc4413	f	t	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-11-25 11:00:00	2025-11-10 09:00:00
bd2dba72-a9d1-4c46-9720-0aea92d953a2	0dd6a192-48ba-421f-ada6-260526794109	d26a5584-7056-494d-836d-39c4d7af8a04	c5be5ced-16da-4c1d-8ad9-8bcfcbcf2dc7	t	t	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-11-25 11:00:00	2025-11-10 09:00:00
ab8627db-3246-4505-9db0-8b4991b57565	0dd6a192-48ba-421f-ada6-260526794109	92435071-3eb8-4592-b237-e41732c395c5	e363e391-e105-4f7d-af6b-f68bba48f047	f	t	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-12-10 15:00:00	2025-12-01 08:00:00
b39ce295-ee80-4e9a-9bd8-005994647b03	0dd6a192-48ba-421f-ada6-260526794109	92435071-3eb8-4592-b237-e41732c395c5	a2a691ce-a44b-4792-99fc-a4cd429a3c39	f	t	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-12-10 15:00:00	2025-12-01 08:00:00
e7d76d3c-6db0-4bda-b937-976e76d40500	0dd6a192-48ba-421f-ada6-260526794109	fd8e4ccc-9da1-44df-9546-fadc8b00df01	f1473ded-4abf-4560-8334-28948c817104	f	f	\N	\N	2026-01-20 14:00:00
\.


--
-- Data for Name: approval_actions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.approval_actions (id, instance_id, step_id, user_id, action, comment, delegated_to_id, created_at) FROM stdin;
aa-demo-001	ai-demo-001	step-demo-002	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	approve	Valores dentro do orçamento previsto para infraestrutura	\N	2025-12-22 10:00:00
aa-demo-002	ai-demo-001	step-demo-003	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	approve	Aprovado. Prioridade alta para proteção dos servidores.	\N	2025-12-23 15:00:00
aa-demo-003	ai-demo-002	step-demo-004	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	approve	Validado. Renovação necessária para continuidade operacional.	\N	2026-01-21 09:00:00
aa-demo-004	ai-demo-003	step-demo-001	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	approve	Aprovado conforme planejamento anual.	\N	2025-10-17 10:00:00
55d3a80c-4ef3-41a8-834e-b3c49f6cca3e	ai-demo-002	step-demo-005	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	approved	\N	\N	2026-02-08 00:27:50.798383
\.


--
-- Data for Name: approval_instances; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.approval_instances (id, organization_id, workflow_id, request_id, status, current_step_order, submitted_by_id, submitted_at, completed_at) FROM stdin;
ai-demo-001	0dd6a192-48ba-421f-ada6-260526794109	wf-demo-002	req-demo-004	approved	2	22903862-c700-411d-8942-8d81603e1b3c	2025-12-21 09:00:00	2025-12-23 15:00:00
ai-demo-003	0dd6a192-48ba-421f-ada6-260526794109	wf-demo-001	req-demo-007	approved	1	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	2025-10-16 09:00:00	2025-10-17 10:00:00
ai-demo-002	0dd6a192-48ba-421f-ada6-260526794109	wf-demo-003	req-demo-006	pending	3	22903862-c700-411d-8942-8d81603e1b3c	2026-01-20 12:00:00	\N
\.


--
-- Data for Name: approval_workflow_rules; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.approval_workflow_rules (id, workflow_id, field, operator, value, priority) FROM stdin;
208a4cb7-fd5b-4d87-98b7-8de7edf652af	wf-demo-001	total_amount	less_than_or_equal	50000	1
9aca9b97-b9cd-4c44-ab14-1967cc6d6ab4	wf-demo-001	category	equals	bens	2
cd44ae83-b1de-4447-9c97-7fb18d3f12e2	wf-demo-001	department	in	TI,RH,Marketing	3
4535ed85-40fa-4270-ab45-d083b1001a89	wf-demo-002	total_amount	greater_than	50000	1
d2060b08-e3cd-46a5-81ba-e2c2b8bd1281	wf-demo-002	total_amount	less_than_or_equal	200000	2
ee601403-c1ab-43d0-9c4e-58a12ec5bf59	wf-demo-002	category	in	bens,servicos	3
f4232263-de39-40fe-8b9b-615a87a36d7f	wf-demo-003	total_amount	greater_than	200000	1
743fcad4-d434-40bc-8ebb-61e8f388359f	wf-demo-003	requires_board_approval	equals	true	2
\.


--
-- Data for Name: approval_workflow_steps; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.approval_workflow_steps (id, workflow_id, name, description, step_order, approver_type, approver_role, approver_user_id, require_all_approvers, timeout_hours, can_delegate) FROM stdin;
17290551-1143-4eb7-b415-e6438404f992	ed6b4c1f-6fd5-44d3-9520-3a0e752a5778	Aprovação Gerencial	\N	1	role	comprador	\N	f	24	t
step-demo-001	wf-demo-001	Aprovação do Gestor	Gestor de compras aprova requisições até R$50k	1	role	gestor	\N	f	48	t
step-demo-002	wf-demo-002	Aprovação do Gestor	Primeira etapa: gestor de compras valida a requisição	1	role	gestor	\N	f	24	t
step-demo-003	wf-demo-002	Aprovação do Diretor	Segunda etapa: aprovador/diretor autoriza a despesa	2	role	aprovador	\N	f	72	f
step-demo-004	wf-demo-003	Validação do Gestor	Gestor valida especificações e orçamento	1	role	gestor	\N	f	24	t
step-demo-005	wf-demo-003	Aprovação Financeira	Aprovador financeiro verifica disponibilidade orçamentária	2	role	aprovador	\N	f	48	t
step-demo-006	wf-demo-003	Aprovação da Diretoria	Administrador/Diretor aprova despesa acima de R$200k	3	specific_user	admin	3e409916-9e6e-4258-9ac7-3570d2061eda	t	120	f
\.


--
-- Data for Name: approval_workflows; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.approval_workflows (id, organization_id, name, description, is_active, is_default, created_at, updated_at) FROM stdin;
ed6b4c1f-6fd5-44d3-9520-3a0e752a5778	f99cef50-e6e8-477f-8b92-964a9de1d705	Acima de 50k	Acima de 50k	t	f	2026-01-25 01:14:29.478638	2026-01-25 01:14:29.478638
wf-demo-001	0dd6a192-48ba-421f-ada6-260526794109	Aprovação Padrão (até R$50k)	Fluxo para requisições até R$50.000	t	t	2025-06-01 08:00:00	2026-02-07 23:51:39.262437
wf-demo-002	0dd6a192-48ba-421f-ada6-260526794109	Aprovação Gerencial (R$50k-200k)	Fluxo para requisições entre R$50.000 e R$200.000	t	f	2025-06-01 08:00:00	2026-02-07 23:51:39.262437
wf-demo-003	0dd6a192-48ba-421f-ada6-260526794109	Aprovação Diretoria (acima R$200k)	Fluxo para requisições acima de R$200.000 - requer aprovação da diretoria	t	f	2025-06-01 08:00:00	2026-02-07 23:51:39.262437
\.


--
-- Data for Name: auction_bids; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.auction_bids (id, auction_id, supplier_id, supplier_user_id, bid_amount, previous_bid_amount, rank, notes, is_auto_bid, is_winning, created_at) FROM stdin;
bid-001	auc-001	comp-supplier-1	user-supplier-1	245000.00	250000.00	3	Proposta inicial	f	f	2026-02-07 23:52:00.775592
bid-002	auc-001	comp-supplier-2	user-supplier-2	240000.00	245000.00	2	\N	f	f	2026-02-08 00:02:00.775592
bid-003	auc-001	comp-supplier-3	user-supplier-3	238000.00	240000.00	1	Incluindo frete	f	f	2026-02-08 00:12:00.775592
bid-004	auc-001	comp-supplier-1	user-supplier-1	235000.00	238000.00	1	\N	f	f	2026-02-08 00:22:00.775592
bid-005	auc-001	comp-supplier-2	user-supplier-2	228000.00	235000.00	1	Melhor oferta	f	f	2026-02-08 00:42:00.775592
bid-006	auc-001	comp-supplier-1	user-supplier-1	220000.00	228000.00	1	\N	f	f	2026-02-08 01:02:00.775592
bid-007	auc-001	comp-supplier-3	user-supplier-3	215000.00	220000.00	1	Oferta final	f	t	2026-02-08 01:17:00.775592
bid-008	auc-003	comp-supplier-1	user-supplier-1	175000.00	180000.00	4	\N	f	f	2026-02-05 03:22:00.775592
bid-009	auc-003	comp-supplier-2	user-supplier-2	170000.00	175000.00	3	\N	f	f	2026-02-05 05:22:00.775592
bid-010	auc-003	comp-supplier-4	user-supplier-4	165000.00	170000.00	2	\N	f	f	2026-02-05 08:22:00.775592
bid-011	auc-003	comp-supplier-1	user-supplier-1	155000.00	165000.00	1	\N	f	f	2026-02-05 13:22:00.775592
bid-012	auc-003	comp-supplier-2	user-supplier-2	148000.00	155000.00	1	\N	f	f	2026-02-05 18:22:00.775592
bid-013	auc-003	comp-supplier-4	user-supplier-4	142000.00	148000.00	1	Melhor preço final	f	t	2026-02-05 23:22:00.775592
\.


--
-- Data for Name: auction_participants; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.auction_participants (id, auction_id, supplier_id, status, invited_at, responded_at, created_at) FROM stdin;
part-001	auc-001	comp-supplier-1	accepted	2026-02-07 01:22:00.775592	2026-02-07 05:22:00.775592	2026-02-08 01:22:00.775592
part-002	auc-001	comp-supplier-2	accepted	2026-02-07 01:22:00.775592	2026-02-07 03:22:00.775592	2026-02-08 01:22:00.775592
part-003	auc-001	comp-supplier-3	accepted	2026-02-07 01:22:00.775592	2026-02-07 07:22:00.775592	2026-02-08 01:22:00.775592
part-004	auc-002	comp-supplier-1	invited	2026-02-07 23:22:00.775592	\N	2026-02-08 01:22:00.775592
part-005	auc-002	comp-supplier-2	accepted	2026-02-07 23:22:00.775592	2026-02-08 00:22:00.775592	2026-02-08 01:22:00.775592
part-006	auc-002	comp-supplier-3	declined	2026-02-07 23:22:00.775592	2026-02-08 00:22:00.775592	2026-02-08 01:22:00.775592
part-007	auc-003	comp-supplier-1	accepted	2026-02-04 01:22:00.775592	2026-02-04 07:22:00.775592	2026-02-08 01:22:00.775592
part-008	auc-003	comp-supplier-2	accepted	2026-02-04 01:22:00.775592	2026-02-04 05:22:00.775592	2026-02-08 01:22:00.775592
part-009	auc-003	comp-supplier-4	accepted	2026-02-04 01:22:00.775592	2026-02-04 09:22:00.775592	2026-02-08 01:22:00.775592
part-010	auc-003	comp-supplier-3	declined	2026-02-04 01:22:00.775592	2026-02-04 03:22:00.775592	2026-02-08 01:22:00.775592
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.audit_logs (id, organization_id, user_id, action, entity_type, entity_id, old_data, new_data, description, ip_address, user_agent, created_at) FROM stdin;
0d83d5d5-5cb1-420d-bb17-2238f3d72db8	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	create	request	req-demo-001	\N	\N	Criou requisição REQ-2026-001 - Aquisição de Notebooks para TI	\N	\N	2026-01-10 09:00:00
ca91f2fe-6dc2-4f51-a8d8-5110225dc0cc	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	publish	request	req-demo-001	\N	\N	Publicou requisição REQ-2026-001 para recebimento de propostas	\N	\N	2026-01-10 14:00:00
cb6c4887-a06a-42c8-93c9-cd4751309cf0	0dd6a192-48ba-421f-ada6-260526794109	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	create	request	req-demo-002	\N	\N	Criou requisição REQ-2026-002 - Material de Escritório Mensal	\N	\N	2026-01-15 10:30:00
c22bd9ab-de8b-4dcf-bd04-da3ad02809a4	0dd6a192-48ba-421f-ada6-260526794109	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	create	request	req-demo-003	\N	\N	Criou requisição REQ-2026-003 - Mobiliário para Nova Filial RJ	\N	\N	2026-01-05 08:00:00
da92be94-2b68-4fd2-b141-29fe300c1f5d	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	create	request	req-demo-006	\N	\N	Criou requisição REQ-2026-006 - Licenças Microsoft 365 e Azure	\N	\N	2026-01-20 11:00:00
f42b36b4-eae7-4b85-b586-f75e72b1cdaf	0dd6a192-48ba-421f-ada6-260526794109	0cc515ad-81a0-4139-a810-7926a1362e7d	submit	proposal	prop-demo-001	\N	\N	Tech Solutions enviou proposta PROP-001-TS para REQ-2026-001	\N	\N	2026-01-12 14:30:00
29efea1e-7746-4635-a57e-fdefc615e38e	0dd6a192-48ba-421f-ada6-260526794109	0cc515ad-81a0-4139-a810-7926a1362e7d	submit	proposal	prop-demo-004	\N	\N	Premium Furniture enviou proposta PROP-003-PF para REQ-2026-003	\N	\N	2026-01-08 17:00:00
2a0db38e-376c-447a-97a8-4b9926406133	0dd6a192-48ba-421f-ada6-260526794109	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	accept	proposal	prop-demo-007	\N	\N	Aceitou proposta PROP-004-GE da Green Energy para REQ-2026-004	\N	\N	2025-12-23 16:00:00
23db2888-fb4f-49ab-bf37-a48f0165fff9	0dd6a192-48ba-421f-ada6-260526794109	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	approve	approval	ai-demo-001	\N	\N	Aprovou requisição REQ-2026-004 (etapa 1 - Gestor)	\N	\N	2025-12-22 10:00:00
171682f0-3da6-47b6-96e2-90f84e372757	0dd6a192-48ba-421f-ada6-260526794109	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	approve	approval	ai-demo-001	\N	\N	Aprovou requisição REQ-2026-004 (etapa 2 - Diretor)	\N	\N	2025-12-23 15:00:00
2184b8b7-9af6-4691-8bf5-3617fe9f234d	0dd6a192-48ba-421f-ada6-260526794109	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	approve	approval	ai-demo-002	\N	\N	Aprovou requisição REQ-2026-006 (etapa 1 - Gestor)	\N	\N	2026-01-21 09:00:00
c9a57482-bded-4dcb-93a8-d75ba815ba02	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	create	order	order-demo-001	\N	\N	Criou pedido PED-2026-001 para Green Energy (Nobreaks)	\N	\N	2025-12-24 09:00:00
e3d96cca-da8f-47d4-9fe5-c832d61b5214	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	receive	order	order-demo-001	\N	\N	Confirmou recebimento do pedido PED-2026-001 (Nobreaks)	\N	\N	2026-02-15 14:00:00
32c29ab3-786d-47ce-8014-eb2e0e277f5b	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	approve_qualification	supplier	83579061-e4b0-4f46-a05a-0521e1853e9c	\N	\N	Aprovou qualificação da Tech Solutions (82/100)	\N	\N	2025-07-20 10:00:00
06775d82-76fd-420c-addc-a6a997e01805	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	reject_qualification	supplier	fd8e4ccc-9da1-44df-9546-fadc8b00df01	\N	\N	Rejeitou qualificação da Fast Logistics (45/100)	\N	\N	2025-09-20 11:00:00
912229a2-626f-4d68-8640-87c3016d21bb	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	create	workflow	wf-demo-001	\N	\N	Criou fluxo de aprovação: Aprovação Padrão (até R$50k)	\N	\N	2025-06-01 08:00:00
1f9760af-3c9e-447f-a41a-dea360c8640c	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	create	workflow	wf-demo-002	\N	\N	Criou fluxo de aprovação: Aprovação Gerencial (R$50k-200k)	\N	\N	2025-06-01 08:00:00
484288c6-b9c9-4fab-a71a-9d2cf47efbc3	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	create	contract	ctr-demo-001	\N	\N	Criou contrato CTR-2026-001 com Tech Solutions (Equipamentos TI)	\N	\N	2025-12-01 10:00:00
fb62d5f7-ddca-4290-9a8c-864574e80ae3	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	update	budget	bu-dept-ti	\N	\N	Atualizou orçamento do Departamento de TI para 2026	\N	\N	2026-01-02 09:00:00
95190259-31ad-46aa-9790-43cd6a917749	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	login	user	22903862-c700-411d-8942-8d81603e1b3c	\N	\N	Login realizado com sucesso	\N	\N	2026-01-30 09:00:00
1a498e6a-dae2-4088-ba27-b4cb07a64613	0dd6a192-48ba-421f-ada6-260526794109	demo-demo-aprovador	approve	approval_instance	ai-demo-002	{"status":"pending","currentStepOrder":2}	{"action":"approved"}	Instância de aprovação ai-demo-002 - ação: approved para requisição REQ-2026-006	179.42.57.245	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-02-08 00:27:50.878614
56d77c0e-9fcb-4db3-b9e2-bee93c023e04	0dd6a192-48ba-421f-ada6-260526794109	demo-demo-comprador	create	request	21b929db-9838-4d76-a941-98fc0361e83c	\N	{"id":"21b929db-9838-4d76-a941-98fc0361e83c","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"22903862-c700-411d-8942-8d81603e1b3c","businessUnitId":null,"code":"RFP-2026-328","title":"RFP Budget Test CC","description":"Teste orçamento por centro de custo","type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"5000.00","currency":"BRL","deadline":"2026-03-10T00:00:00.000Z","desiredDeliveryDate":null,"deliveryLocation":"Matriz - Av. Paulista, 1000 - SP","deliveryFlexible":false,"visibility":"public","status":"published","createdAt":"2026-02-08T17:04:52.129Z","publishedAt":null}	Requisição RFP-2026-328 criada	34.63.107.62	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-08 17:04:52.145231
93f92c76-c931-4ad3-840f-798280da606e	0dd6a192-48ba-421f-ada6-260526794109	demo-demo-admin	create	request	7db996a5-3127-42a8-ac64-1daf214a6e4a	\N	{"id":"7db996a5-3127-42a8-ac64-1daf214a6e4a","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"TESTPUB-3Jqv_k","title":"Concorrência Pública Teste Visibilidade","description":"Teste de visibilidade pública","type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"public","status":"draft","createdAt":"2026-02-11T03:08:40.797Z","publishedAt":null}	Requisição TESTPUB-3Jqv_k criada	34.123.86.127	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 03:08:40.810266
956fea27-1b3d-4eef-a309-8ad0d60917a0	0dd6a192-48ba-421f-ada6-260526794109	demo-demo-admin	publish	request	7db996a5-3127-42a8-ac64-1daf214a6e4a	{"id":"7db996a5-3127-42a8-ac64-1daf214a6e4a","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"TESTPUB-3Jqv_k","title":"Concorrência Pública Teste Visibilidade","description":"Teste de visibilidade pública","type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"public","status":"draft","createdAt":"2026-02-11T03:08:40.797Z","publishedAt":null}	{"id":"7db996a5-3127-42a8-ac64-1daf214a6e4a","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"TESTPUB-3Jqv_k","title":"Concorrência Pública Teste Visibilidade","description":"Teste de visibilidade pública","type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"public","status":"published","createdAt":"2026-02-11T03:08:40.797Z","publishedAt":"2026-02-11T03:08:40.956Z"}	Requisição TESTPUB-3Jqv_k publicada	34.123.86.127	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 03:08:40.97851
33e7da81-1bed-481f-875b-5663bcb8e499	0dd6a192-48ba-421f-ada6-260526794109	demo-demo-admin	create	request	7a50307f-6616-4f61-a45f-3b6965d97560	\N	{"id":"7a50307f-6616-4f61-a45f-3b6965d97560","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"TESTPRI-Bxok1S","title":"Concorrência Privada Teste Visibilidade","description":"Teste de visibilidade privada","type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"private","status":"draft","createdAt":"2026-02-11T03:08:51.278Z","publishedAt":null}	Requisição TESTPRI-Bxok1S criada	34.123.86.127	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 03:08:51.285229
6986f7a2-4a2e-4562-9e0f-935cef815d2d	0dd6a192-48ba-421f-ada6-260526794109	demo-demo-admin	publish	request	7a50307f-6616-4f61-a45f-3b6965d97560	{"id":"7a50307f-6616-4f61-a45f-3b6965d97560","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"TESTPRI-Bxok1S","title":"Concorrência Privada Teste Visibilidade","description":"Teste de visibilidade privada","type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"private","status":"draft","createdAt":"2026-02-11T03:08:51.278Z","publishedAt":null}	{"id":"7a50307f-6616-4f61-a45f-3b6965d97560","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"TESTPRI-Bxok1S","title":"Concorrência Privada Teste Visibilidade","description":"Teste de visibilidade privada","type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"private","status":"published","createdAt":"2026-02-11T03:08:51.278Z","publishedAt":"2026-02-11T03:08:51.314Z"}	Requisição TESTPRI-Bxok1S publicada	34.123.86.127	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 03:08:51.326719
3ff7adeb-4088-408e-bb37-ef1d4f30579f	0dd6a192-48ba-421f-ada6-260526794109	demo-demo-admin	create	request	692980ae-b184-41b8-8d03-03a9957d68cd	\N	{"id":"692980ae-b184-41b8-8d03-03a9957d68cd","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"TEST-I8nG50","title":"Teste Prazo e Publicação","description":"Validação de deadline e publicação","type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":"2026-06-15T18:00:00.000Z","desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"public","status":"draft","createdAt":"2026-02-11T11:14:44.233Z","publishedAt":null}	Requisição TEST-I8nG50 criada	34.123.86.127	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 11:14:44.241528
b834c76e-f4e1-4766-b1a9-7902aea48b55	0dd6a192-48ba-421f-ada6-260526794109	demo-demo-admin	publish	request	692980ae-b184-41b8-8d03-03a9957d68cd	{"id":"692980ae-b184-41b8-8d03-03a9957d68cd","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"TEST-I8nG50","title":"Teste Prazo e Publicação","description":"Validação de deadline e publicação","type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":"2026-06-15T18:00:00.000Z","desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"public","status":"draft","createdAt":"2026-02-11T11:14:44.233Z","publishedAt":null}	{"id":"692980ae-b184-41b8-8d03-03a9957d68cd","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"TEST-I8nG50","title":"Teste Prazo e Publicação","description":"Validação de deadline e publicação","type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":"2026-06-15T18:00:00.000Z","desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"public","status":"published","createdAt":"2026-02-11T11:14:44.233Z","publishedAt":"2026-02-11T11:15:38.212Z"}	Requisição TEST-I8nG50 publicada	34.123.86.127	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 11:15:38.234162
64deab3a-ad1a-4581-8454-8390b58b63d3	0dd6a192-48ba-421f-ada6-260526794109	demo-demo-admin	create	request	5b7ba131-901c-48be-8a94-73a10386b90b	\N	{"id":"5b7ba131-901c-48be-8a94-73a10386b90b","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"ATT-TEST-001","title":"Teste Anexos Persistentes","description":"Validação de upload e persistência de anexos","type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"public","status":"draft","createdAt":"2026-02-11T11:39:46.555Z","publishedAt":null}	Requisição ATT-TEST-001 criada	34.123.86.127	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 11:39:46.55908
991c7e10-ee29-4b48-9b2d-4ad0974a7d79	0dd6a192-48ba-421f-ada6-260526794109	demo-demo-comprador	create	request	d47ddc15-f65f-41fb-a004-f917c06a5e23	\N	{"id":"d47ddc15-f65f-41fb-a004-f917c06a5e23","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"22903862-c700-411d-8942-8d81603e1b3c","businessUnitId":null,"code":"RFP-2026-798","title":"Renovação de Notebooks Alta Performance (Q1/2026)","description":"Aquisição de 50 unidades de notebooks de alta performance para atender a expansão do time de engenharia, com garantia on-site de 36 meses.Preciso de 10 notebooks Dell Latitude para o departamento de TI, com processador i7, 16GB RAM e SSD 512GB. Entrega em São Paulo em 30 dias.","type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"600000.00","currency":"BRL","deadline":null,"desiredDeliveryDate":"2026-03-01T00:00:00.000Z","deliveryLocation":"Matriz - Av. Paulista, 1000 - SP","deliveryFlexible":true,"visibility":"public","status":"draft","createdAt":"2026-02-11T12:01:50.796Z","publishedAt":null}	Requisição RFP-2026-798 criada	34.123.86.127	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 12:01:50.800197
ac347f17-aba6-4c5e-a23b-ebe93b7e11c5	0dd6a192-48ba-421f-ada6-260526794109	comprador-demo-001	evaluate	proposal	prop-demo-002	{"status":"submitted"}	{"status":"under_review"}	Proposta PROP-001-FL avaliada: submitted -> under_review	34.46.189.205	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 14:00:45.668444
0affa0ea-8256-4699-b3e9-575f1fcb1fec	0dd6a192-48ba-421f-ada6-260526794109	comprador-demo-001	evaluate	proposal	prop-demo-002	{"status":"under_review"}	{"status":"accepted"}	Proposta PROP-001-FL avaliada: under_review -> accepted	34.46.189.205	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 14:01:14.599568
5aa6ea77-8a87-43b3-9dab-3662af2f2f9f	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	create	request	85ab5b9a-a53d-40fc-9899-7c2b10df11e5	\N	{"id":"85ab5b9a-a53d-40fc-9899-7c2b10df11e5","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"RFP-2026-058269","title":"Teste API Aberta - Materiais de Escritório","description":"Requisição criada via API para teste de integridade","type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"private","status":"draft","createdAt":"2026-02-11T16:24:18.272Z","publishedAt":null}	Requisição RFP-2026-058269 criada	34.63.1.152	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 16:24:18.284503
4c148305-00cd-49f1-bc24-59ece64f04c8	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	create	request	1461adb3-c4f7-401c-b5e8-d0d5a0c14020	\N	{"id":"1461adb3-c4f7-401c-b5e8-d0d5a0c14020","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"RFP-2026-085243","title":"","description":null,"type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"private","status":"draft","createdAt":"2026-02-11T16:24:45.244Z","publishedAt":null}	Requisição RFP-2026-085243 criada	34.63.1.152	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 16:24:45.250556
eaf66c91-f16b-4a86-8c8f-dad68c995390	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	create	request	63d2a644-46cf-437b-8318-04cb4c3ddca5	\N	{"id":"63d2a644-46cf-437b-8318-04cb4c3ddca5","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"RFQ-2026-099750","title":"Teste Idempotência RF-51","description":"Verificação de idempotência","type":"rfq","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"public","status":"draft","createdAt":"2026-02-11T16:24:59.751Z","publishedAt":null}	Requisição RFQ-2026-099750 criada	34.63.1.152	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 16:24:59.757989
df61178d-fb91-4172-ba9f-d7ef020619e9	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	create	request	5bb9d9ff-4df0-4344-8cb7-f14e6d9df941	\N	{"id":"5bb9d9ff-4df0-4344-8cb7-f14e6d9df941","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"RFP-2026-227822","title":"Teste API - Materiais Escritório","description":"Teste de integridade via API","type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"private","status":"draft","createdAt":"2026-02-11T16:27:07.825Z","publishedAt":null}	Requisição RFP-2026-227822 criada	34.63.1.152	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 16:27:07.833602
8bbb40e1-6fee-4f8f-98ff-6963a7a500f1	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	create	request	fd69da44-3b42-4a6c-8979-15a8f3ba9713	\N	{"id":"fd69da44-3b42-4a6c-8979-15a8f3ba9713","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"RFQ-2026-265307","title":"Teste Idempotência","description":null,"type":"rfq","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"public","status":"draft","createdAt":"2026-02-11T16:27:45.309Z","publishedAt":null}	Requisição RFQ-2026-265307 criada	34.63.1.152	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 16:27:45.319182
33d79e47-442f-4c81-87aa-1b5de9e562ad	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	evaluate	proposal	63749248-9949-4162-87a6-6e9d9a8b05c7	{"status":"submitted"}	{"status":"under_review"}	Proposta PROP-2026-idtwva avaliada: submitted -> under_review	136.112.246.106	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 19:34:38.314392
1cb8e5b6-d776-4f6d-9cbb-459aefadfa34	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	evaluate	proposal	63749248-9949-4162-87a6-6e9d9a8b05c7	{"status":"under_review"}	{"status":"accepted"}	Proposta PROP-2026-idtwva avaliada: under_review -> accepted	136.112.246.106	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-11 19:34:49.0974
9e333700-be3d-48f3-9022-2c881b592251	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	update	request	925d19db-8865-45c3-a2ab-01ed9b9c0918	{"id":"925d19db-8865-45c3-a2ab-01ed9b9c0918","organizationId":"f99cef50-e6e8-477f-8b92-964a9de1d705","createdById":"1fb2a872-f975-447c-b028-9796f20cadb4","businessUnitId":null,"code":"RFP-2026-007","title":"Recompra: Mobiliário para Novo Escritório","description":"Aquisição de mesas, cadeiras e armários para nova filial","type":"rfp","costCenterId":"a23dc505-a58f-4c4b-936b-1f25ee92d110","projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":"Campinas, SP","deliveryFlexible":false,"visibility":"private","status":"draft","createdAt":"2026-02-11T21:24:07.479Z","publishedAt":null}	{"id":"925d19db-8865-45c3-a2ab-01ed9b9c0918","organizationId":"f99cef50-e6e8-477f-8b92-964a9de1d705","createdById":"1fb2a872-f975-447c-b028-9796f20cadb4","businessUnitId":"dcb3983a-f74e-4149-8c68-1a963ff65e1e","code":"RFP-2026-007","title":"Recompra: Mobiliário para Novo Escritório","description":"Aquisição de mesas, cadeiras e armários para nova filial","type":"rfp","costCenterId":"a23dc505-a58f-4c4b-936b-1f25ee92d110","projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":"Campinas, SP","deliveryFlexible":false,"visibility":"private","status":"draft","createdAt":"2026-02-11T21:24:07.479Z","publishedAt":null}	Requisição RFP-2026-007 atualizada	34.70.58.177	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-12 02:21:49.465595
df92d632-c85e-49ee-9d56-897efb9c702b	0dd6a192-48ba-421f-ada6-260526794109	demo-demo-admin	create	request	3258f1c1-44ce-4db5-9106-cc1b8b596fbb	\N	{"id":"3258f1c1-44ce-4db5-9106-cc1b8b596fbb","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"RFP-2026-502504","title":"Teste Unicidade Código Alpha","description":null,"type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"private","status":"draft","createdAt":"2026-02-12T21:25:02.507Z","publishedAt":null}	Requisição RFP-2026-502504 criada	34.70.58.177	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-12 21:25:02.54406
981c4710-4321-4d2e-94aa-b6103f3d7624	0dd6a192-48ba-421f-ada6-260526794109	demo-demo-admin	create	request	175e815d-1a80-4131-95dd-6018b29c5ef2	\N	{"id":"175e815d-1a80-4131-95dd-6018b29c5ef2","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"RFP-2026-518523","title":"Teste Unicidade Código Beta","description":null,"type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"private","status":"draft","createdAt":"2026-02-12T21:25:18.526Z","publishedAt":null}	Requisição RFP-2026-518523 criada	34.70.58.177	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-12 21:25:18.565092
586736cd-38e4-41b2-8121-4204ad2f6d61	0dd6a192-48ba-421f-ada6-260526794109	demo-demo-admin	publish	request	3258f1c1-44ce-4db5-9106-cc1b8b596fbb	{"id":"3258f1c1-44ce-4db5-9106-cc1b8b596fbb","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"RFP-2026-502504","title":"Teste Unicidade Código Alpha","description":null,"type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"private","status":"draft","createdAt":"2026-02-12T21:25:02.507Z","publishedAt":null}	{"id":"3258f1c1-44ce-4db5-9106-cc1b8b596fbb","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"RFP-2026-502504","title":"Teste Unicidade Código Alpha","description":null,"type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"private","status":"published","createdAt":"2026-02-12T21:25:02.507Z","publishedAt":"2026-02-12T21:25:27.911Z"}	Requisição RFP-2026-502504 publicada	34.70.58.177	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-12 21:25:27.949277
66beabac-33f3-4c89-921d-233524d72df6	0dd6a192-48ba-421f-ada6-260526794109	demo-demo-admin	create	request	e3ff7aa7-6f6d-4ab2-9332-826c7cecc89a	\N	{"id":"e3ff7aa7-6f6d-4ab2-9332-826c7cecc89a","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"RFP-2026-299295","title":"Teste Budget CC","description":null,"type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"private","status":"draft","createdAt":"2026-02-12T21:38:19.298Z","publishedAt":null}	Requisição RFP-2026-299295 criada	34.70.58.177	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-12 21:38:19.354178
392db74b-cbdd-40d3-97b7-602efe5bec74	0dd6a192-48ba-421f-ada6-260526794109	demo-demo-admin	create	request	c5fc0451-38c9-483e-8527-1bf68d2cbff7	\N	{"id":"c5fc0451-38c9-483e-8527-1bf68d2cbff7","organizationId":"0dd6a192-48ba-421f-ada6-260526794109","createdById":"3e409916-9e6e-4258-9ac7-3570d2061eda","businessUnitId":null,"code":"RFP-2026-566724","title":"Teste Orçamento Centro de Custo","description":null,"type":"rfp","costCenterId":null,"projectId":null,"estimatedValue":"0.00","currency":"BRL","deadline":null,"desiredDeliveryDate":null,"deliveryLocation":null,"deliveryFlexible":false,"visibility":"private","status":"draft","createdAt":"2026-02-12T21:42:46.729Z","publishedAt":null}	Requisição RFP-2026-566724 criada	34.70.58.177	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36	2026-02-12 21:42:46.735892
\.


--
-- Data for Name: auth_users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.auth_users (id, email, first_name, last_name, profile_image_url, created_at, updated_at) FROM stdin;
42313004	arthurfarache@gmail.com	Arthur	Farache	\N	2026-01-18 15:40:53.651497	2026-01-18 15:40:53.651497
RX3mfa	RX3mfa@example.com	John	Doe	\N	2026-01-24 19:21:52.343002	2026-01-24 19:21:52.343002
admin-doc-test	admin-doc@example.com	Admin	DocTest	\N	2026-01-24 23:24:57.31334	2026-01-24 23:24:57.31334
47zG05	admin_WB8VCJ@example.com	Admin	User	\N	2026-01-25 00:07:02.599255	2026-01-25 00:10:24.117
admin-test-rZoSDc	admin-4jmYKD@example.com	Admin	Test	\N	2026-01-26 11:32:59.524292	2026-01-26 11:32:59.524292
test-buyer-chat-001	testchat@example.com	Test	Buyer	\N	2026-01-27 00:37:57.214602	2026-01-27 00:37:57.214602
nuWPCa	nuWPCa@example.com	Comprador	User	\N	2026-01-27 14:18:54.355828	2026-01-27 14:18:54.355828
1fb2a872-f975-447c-b028-9796f20cadb4	admin@acme.com.br	Carlos	Silva	\N	2026-01-18 14:21:47.780089	2026-02-12 13:41:38.152
supplier-test-ozVMc7	supplierQLQCwh@test.com	Fornecedor	Teste	\N	2026-01-27 16:07:49.011206	2026-01-27 16:07:49.011206
supplier-fNu0XOBl	supplierO9wQ7s@example.com	Fornecedor	Teste	\N	2026-01-27 16:11:04.590878	2026-01-27 16:11:04.590878
supplier-fix-7Rxlljck	supplierhzuYWL@example.com	Fornecedor	Teste	\N	2026-01-27 16:14:45.231823	2026-01-27 16:14:45.231823
supplier-complete-ty6GQCXS	supplier0xUl4l@example.com	Fornecedor	Completo	\N	2026-01-27 16:18:22.78408	2026-01-27 16:18:22.78408
test-user-V183uM	testuser5SkWPL@example.com	Test	Buyer	\N	2026-01-27 21:58:35.21634	2026-01-27 21:58:35.21634
test-user-DdvE7a	testcart21hy1p@example.com	Cart	Tester	\N	2026-01-27 22:01:34.918596	2026-01-27 22:01:34.918596
test-budget-user-qh1X7T	budget-tester@example.com	Budget	Tester	\N	2026-01-29 16:18:00.566709	2026-01-29 16:18:00.566709
test-budget-user-FZbZdq	budget-test-c17C7A@example.com	Budget	Tester	\N	2026-01-29 16:27:19.174176	2026-01-29 16:27:19.174176
bdash-user-hHQ2Vw	dashboard-svqKpn@example.com	Dashboard	Tester	\N	2026-01-29 16:31:05.224529	2026-01-29 16:31:05.224529
template-test-${nanoid(6)}	template-test-${nanoid(6)}@example.com	Template	Tester	\N	2026-01-30 01:07:14.111053	2026-01-30 01:07:14.111053
hwWErw	hwWErw@example.com	John	Doe	\N	2026-01-30 12:03:15.532912	2026-01-30 12:03:15.532912
test-admin-001	admin@test.com	Admin	Teste	\N	2026-01-30 13:58:17.522174	2026-01-30 13:58:17.522174
PQdgiG	PQdgiG@example.com	Demo	Gestor	\N	2026-01-30 14:00:38.667448	2026-01-30 14:00:38.667448
CUnzJl	CUnzJl@example.com	Buyer	Profile	\N	2026-01-30 15:17:59.769632	2026-01-30 15:17:59.769632
zSohis	zSohis@example.com	Comprador	Demo	\N	2026-01-30 15:21:10.360984	2026-01-30 15:21:10.360984
Ep3GHE	Ep3GHE@example.com	John	Doe	\N	2026-02-08 01:25:35.797836	2026-02-08 01:25:35.797836
demo-admin	admin@ahlex.com	Admin	Teste	\N	2026-02-08 11:40:45.711943	2026-02-08 11:40:45.711943
test-mobile-user-1	mobile-test@example.com	Mobile	User	\N	2026-02-08 15:21:41.189135	2026-02-08 15:21:41.189135
onboarding-test-1	onboard@example.com	Ana	Silva	\N	2026-02-08 16:10:13.772218	2026-02-08 16:10:13.772218
BPhtQo	buyer_U1Iiv0@test.com	Teste	Comprador	\N	2026-02-11 00:02:57.921339	2026-02-11 00:02:57.921339
0Buyc1	supplier_8A4NWx@test.com	Teste	Fornecedor	\N	2026-02-11 00:05:08.05112	2026-02-11 00:05:44.547
GB3H61	supplier_KRZAez@test.com	Teste	Fornecedor	\N	2026-02-11 00:06:30.839455	2026-02-11 00:06:30.839455
vbCmji	vbCmji@example.com	Comprador	User	\N	2026-02-11 00:22:25.786165	2026-02-11 00:22:25.786165
FBsDDn	FBsDDn@example.com	Supplier	User	\N	2026-02-11 02:52:48.108578	2026-02-11 02:52:48.108578
pKWPfY	pKWPfY@example.com	Admin	User	\N	2026-02-11 03:07:43.8418	2026-02-11 03:07:43.8418
22903862-c700-411d-8942-8d81603e1b3c	comprador@demo.ahlex.com.br	Comprador	Demo	\N	2026-02-08 16:24:19.899981	2026-02-11 14:29:56.717
test-onboarding-user-BGha9h	onboarding-test-GydddP@demo.ahlex.com.br	Novo	Usu�rio	\N	2026-02-12 18:51:45.976669	2026-02-12 18:51:45.976669
3e409916-9e6e-4258-9ac7-3570d2061eda	admin@demo.ahlex.com.br	Admin	Demo	\N	2026-02-11 16:21:48.847485	2026-02-12 20:29:31.265
53275085	replit@ahlex.com.br	Ia	Ahlex	\N	2026-01-18 15:14:08.945581	2026-02-12 21:58:08.23
2eb3856e-18ac-45fa-aec6-48fae1350918	admin@fornecedor.demo.ahlex.com.br	Admin	Fornecedor	\N	2026-02-11 18:44:34.16901	2026-02-11 18:44:34.16901
demo-demo-requisitante	requisitante@demo.ahlex.com.br	Requisitante		\N	2026-02-13 02:36:43.159611	2026-02-13 02:37:18.48
\.


--
-- Data for Name: auto_discounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.auto_discounts (id, organization_id, name, description, discount_type, discount_method, discount_value, min_order_total, min_quantity, category_filter, account_id, contract_id, valid_from, valid_until, is_active, priority, is_stackable, created_at) FROM stdin;
fdc9423d-e6d1-42dc-b4bc-556f9f465d4a	0dd6a192-48ba-421f-ada6-260526794109	Desconto Pedido Grande	Desconto de 5% para pedidos acima de R$ 10.000	order_total	percent	5.00	10000.00	\N	\N	\N	\N	2026-01-01 00:00:00	2026-12-31 00:00:00	t	1	f	2026-01-30 14:14:17.801239
7582b1f1-36e1-4c5f-90d4-b038e15df6b7	0dd6a192-48ba-421f-ada6-260526794109	Desconto Material de Escritório	Desconto de 8% em produtos de Material de Escritório	category	percent	8.00	\N	\N	Material de Escritório	\N	\N	2026-01-01 00:00:00	2026-06-30 00:00:00	t	2	t	2026-01-30 14:14:17.801239
5108b1a0-ca47-4aa7-bb22-a6ad17b55991	0dd6a192-48ba-421f-ada6-260526794109	Desconto Volume Tecnologia	Desconto de 10% para compra de 10+ itens de Tecnologia	volume	percent	10.00	\N	10	Tecnologia	\N	\N	2026-01-01 00:00:00	2026-12-31 00:00:00	t	3	f	2026-01-30 14:14:17.801239
\.


--
-- Data for Name: budget_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.budget_settings (id, organization_id, block_on_budget_exceeded, warning_threshold_percent, critical_threshold_percent, require_approval_on_exceed, allow_over_budget_with_approval, created_at, updated_at) FROM stdin;
bs-Du_Atgp0	test-budget-org-lib8lu	t	80	100	t	f	2026-01-29 16:17:49.738575	2026-01-29 16:17:49.738575
bs-001	f99cef50-e6e8-477f-8b92-964a9de1d705	t	80	100	t	t	2026-02-11 20:00:41.820605	2026-02-11 20:00:41.820605
df230610-15bd-400e-931b-0eebe9ca1dc0	0dd6a192-48ba-421f-ada6-260526794109	t	80	100	f	f	2026-02-12 21:37:27.375414	2026-02-12 21:37:27.375414
\.


--
-- Data for Name: budgets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.budgets (id, organization_id, cost_center_id, department, year, month, total_amount, committed_amount, spent_amount, currency, notes, created_at, updated_at) FROM stdin;
b-y4Vj7xzP	test-budget-org-lib8lu	cc-o74dVWM4	TI	2026	1	100000.00	60000.00	20000.00	BRL	Test budget for TI Department	2026-01-29 16:17:49.730329	2026-01-29 16:17:49.730329
f7f57f5f-ac9f-4748-b06d-016bf1845b1f	test-budget-org-1aRp1m	cc-ti-WAyrhs	\N	2026	1	100000.00	50000.00	10000.00	BRL	\N	2026-01-29 16:27:09.752028	2026-01-29 16:27:09.752028
204ded93-15b2-4c5d-a7f2-a374ab1a0f65	bdash-org-trgDH3	cc-ti-vhdNbt	\N	2026	\N	100000.00	30000.00	20000.00	BRL	\N	2026-01-29 16:30:33.003784	2026-01-29 16:30:33.003784
05521a76-c3d3-4547-9783-4d0c295ef5a7	bdash-org-trgDH3	cc-mkt-D7EaH0	\N	2026	\N	80000.00	20000.00	15000.00	BRL	\N	2026-01-29 16:30:33.003784	2026-01-29 16:30:33.003784
b001-ti-2026	f99cef50-e6e8-477f-8b92-964a9de1d705	5ee21a80-25f9-4f20-9588-83889d0b5c68	TI e Infraestrutura	2026	\N	500000.00	250000.00	125000.00	BRL	Orçamento anual TI 2026	2026-02-11 20:00:31.414606	2026-02-11 20:00:31.414606
b002-mk-2026	f99cef50-e6e8-477f-8b92-964a9de1d705	58560811-8594-4f38-85e0-2096ac8a4959	Marketing	2026	\N	300000.00	50000.00	75000.00	BRL	Orçamento anual Marketing 2026	2026-02-11 20:00:31.414606	2026-02-11 20:00:31.414606
b003-rh-2026	f99cef50-e6e8-477f-8b92-964a9de1d705	a23dc505-a58f-4c4b-936b-1f25ee92d110	Recursos Humanos	2026	\N	200000.00	30000.00	50000.00	BRL	Orçamento anual RH 2026	2026-02-11 20:00:31.414606	2026-02-11 20:00:31.414606
bm-ti-01	f99cef50-e6e8-477f-8b92-964a9de1d705	5ee21a80-25f9-4f20-9588-83889d0b5c68	TI e Infraestrutura	2026	1	42000.00	15000.00	20000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-ti-02	f99cef50-e6e8-477f-8b92-964a9de1d705	5ee21a80-25f9-4f20-9588-83889d0b5c68	TI e Infraestrutura	2026	2	42000.00	12000.00	25000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-ti-03	f99cef50-e6e8-477f-8b92-964a9de1d705	5ee21a80-25f9-4f20-9588-83889d0b5c68	TI e Infraestrutura	2026	3	42000.00	18000.00	22000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-ti-04	f99cef50-e6e8-477f-8b92-964a9de1d705	5ee21a80-25f9-4f20-9588-83889d0b5c68	TI e Infraestrutura	2026	4	42000.00	10000.00	28000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-ti-05	f99cef50-e6e8-477f-8b92-964a9de1d705	5ee21a80-25f9-4f20-9588-83889d0b5c68	TI e Infraestrutura	2026	5	42000.00	8000.00	30000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-ti-06	f99cef50-e6e8-477f-8b92-964a9de1d705	5ee21a80-25f9-4f20-9588-83889d0b5c68	TI e Infraestrutura	2026	6	42000.00	5000.00	15000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-mk-01	f99cef50-e6e8-477f-8b92-964a9de1d705	58560811-8594-4f38-85e0-2096ac8a4959	Marketing	2026	1	25000.00	5000.00	12000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-mk-02	f99cef50-e6e8-477f-8b92-964a9de1d705	58560811-8594-4f38-85e0-2096ac8a4959	Marketing	2026	2	25000.00	3000.00	15000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-mk-03	f99cef50-e6e8-477f-8b92-964a9de1d705	58560811-8594-4f38-85e0-2096ac8a4959	Marketing	2026	3	25000.00	7000.00	10000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-mk-04	f99cef50-e6e8-477f-8b92-964a9de1d705	58560811-8594-4f38-85e0-2096ac8a4959	Marketing	2026	4	25000.00	4000.00	18000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-mk-05	f99cef50-e6e8-477f-8b92-964a9de1d705	58560811-8594-4f38-85e0-2096ac8a4959	Marketing	2026	5	25000.00	2000.00	20000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-mk-06	f99cef50-e6e8-477f-8b92-964a9de1d705	58560811-8594-4f38-85e0-2096ac8a4959	Marketing	2026	6	25000.00	6000.00	8000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-rh-01	f99cef50-e6e8-477f-8b92-964a9de1d705	a23dc505-a58f-4c4b-936b-1f25ee92d110	Recursos Humanos	2026	1	17000.00	3000.00	8000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-rh-02	f99cef50-e6e8-477f-8b92-964a9de1d705	a23dc505-a58f-4c4b-936b-1f25ee92d110	Recursos Humanos	2026	2	17000.00	2000.00	10000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-rh-03	f99cef50-e6e8-477f-8b92-964a9de1d705	a23dc505-a58f-4c4b-936b-1f25ee92d110	Recursos Humanos	2026	3	17000.00	4000.00	7000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-rh-04	f99cef50-e6e8-477f-8b92-964a9de1d705	a23dc505-a58f-4c4b-936b-1f25ee92d110	Recursos Humanos	2026	4	17000.00	1500.00	12000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-rh-05	f99cef50-e6e8-477f-8b92-964a9de1d705	a23dc505-a58f-4c4b-936b-1f25ee92d110	Recursos Humanos	2026	5	17000.00	1000.00	13000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
bm-rh-06	f99cef50-e6e8-477f-8b92-964a9de1d705	a23dc505-a58f-4c4b-936b-1f25ee92d110	Recursos Humanos	2026	6	17000.00	2500.00	5000.00	BRL	\N	2026-02-11 20:14:14.68096	2026-02-11 20:14:14.68096
d94beedf-66eb-4455-8f3a-fcf021842eb3	0dd6a192-48ba-421f-ada6-260526794109	305425b5-3b6b-4675-a5eb-1b77aad63f79	Testes	2026	0	100.00	0.00	0.00	BRL	\N	2026-02-12 21:37:55.466357	2026-02-12 21:37:55.466357
75aeb8b5-c90e-4a7b-b68d-8fe27d55f34f	0dd6a192-48ba-421f-ada6-260526794109	b7256e50-2060-4f79-9528-7976cf98b459	Test	2026	\N	100.00	0.00	0.00	BRL	\N	2026-02-12 21:42:38.113284	2026-02-12 21:42:38.113284
\.


--
-- Data for Name: business_units; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.business_units (id, organization_id, parent_id, code, name, type, level, cnpj, address, manager_id, budget_total, budget_allocated, budget_spent, allow_cross_unit_visibility, allow_request_transfer, inherit_parent_approval_policy, is_active, path, created_at, updated_at) FROM stdin;
bu-matriz-001	0dd6a192-48ba-421f-ada6-260526794109	\N	MATRIZ-SP	Ahlex Matriz São Paulo	matriz	0	\N	\N	\N	5000000.00	3500000.00	1250000.00	f	f	t	t	/bu-matriz-001	2026-01-30 14:14:47.203342	2026-01-30 14:14:47.203342
bu-filial-rj	0dd6a192-48ba-421f-ada6-260526794109	bu-matriz-001	FIL-RJ	Filial Rio de Janeiro	filial	1	\N	\N	\N	1500000.00	1200000.00	450000.00	f	f	t	t	/bu-matriz-001/bu-filial-rj	2026-01-30 14:14:47.203342	2026-01-30 14:14:47.203342
bu-filial-mg	0dd6a192-48ba-421f-ada6-260526794109	bu-matriz-001	FIL-MG	Filial Belo Horizonte	filial	1	\N	\N	\N	1200000.00	900000.00	320000.00	f	f	t	t	/bu-matriz-001/bu-filial-mg	2026-01-30 14:14:47.203342	2026-01-30 14:14:47.203342
bu-filial-rs	0dd6a192-48ba-421f-ada6-260526794109	bu-matriz-001	FIL-RS	Filial Porto Alegre	filial	1	\N	\N	\N	800000.00	600000.00	180000.00	f	f	t	t	/bu-matriz-001/bu-filial-rs	2026-01-30 14:14:47.203342	2026-01-30 14:14:47.203342
bu-dept-ti	0dd6a192-48ba-421f-ada6-260526794109	bu-matriz-001	DEPT-TI	Departamento de TI	departamento	1	\N	\N	\N	800000.00	650000.00	250000.00	f	f	t	t	/bu-matriz-001/bu-dept-ti	2026-01-30 14:14:47.203342	2026-01-30 14:14:47.203342
bu-dept-rh	0dd6a192-48ba-421f-ada6-260526794109	bu-matriz-001	DEPT-RH	Departamento de RH	departamento	1	\N	\N	\N	400000.00	300000.00	120000.00	f	f	t	t	/bu-matriz-001/bu-dept-rh	2026-01-30 14:14:47.203342	2026-01-30 14:14:47.203342
bu-dept-mkt	0dd6a192-48ba-421f-ada6-260526794109	bu-matriz-001	DEPT-MKT	Departamento de Marketing	departamento	1	\N	\N	\N	600000.00	450000.00	180000.00	f	f	t	t	/bu-matriz-001/bu-dept-mkt	2026-01-30 14:14:47.203342	2026-01-30 14:14:47.203342
bu-proj-erp	0dd6a192-48ba-421f-ada6-260526794109	bu-dept-ti	PROJ-ERP	Projeto Implantação ERP	projeto	2	\N	\N	\N	350000.00	300000.00	125000.00	f	f	t	t	/bu-matriz-001/bu-dept-ti/bu-proj-erp	2026-01-30 14:14:47.203342	2026-01-30 14:14:47.203342
bu-proj-infra	0dd6a192-48ba-421f-ada6-260526794109	bu-dept-ti	PROJ-INFRA	Projeto Infraestrutura Cloud	projeto	2	\N	\N	\N	200000.00	180000.00	80000.00	f	f	t	t	/bu-matriz-001/bu-dept-ti/bu-proj-infra	2026-01-30 14:14:47.203342	2026-01-30 14:14:47.203342
52bdc875-d58c-434e-8fb1-d4c66df73c15	0dd6a192-48ba-421f-ada6-260526794109	\N	FIL-TEST-AUT	Filial Teste Automation	departamento	0	\N	Rua Exemplo, 123, Cidade Teste	\N	0.00	0.00	0.00	f	f	t	t	/52bdc875-d58c-434e-8fb1-d4c66df73c15	2026-02-08 16:40:42.98622	2026-02-08 16:40:43.038
dcb3983a-f74e-4149-8c68-1a963ff65e1e	f99cef50-e6e8-477f-8b92-964a9de1d705	\N	MTZ-E2E	Matriz Teste E2E	matriz	0	\N	\N	\N	0.00	0.00	0.00	f	f	t	t	/dcb3983a-f74e-4149-8c68-1a963ff65e1e	2026-02-12 02:00:37.331975	2026-02-12 02:00:37.344
ec739850-5a91-4735-a08e-40aaaacac626	f99cef50-e6e8-477f-8b92-964a9de1d705	\N	FVT-01	Filial Visibility Test	filial	0	\N	\N	\N	0.00	0.00	0.00	f	f	t	t	/ec739850-5a91-4735-a08e-40aaaacac626	2026-02-12 02:15:43.635412	2026-02-12 02:15:43.643
\.


--
-- Data for Name: cart_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cart_items (id, user_id, organization_id, product_id, product_name, product_category, product_ncm_code, quantity, unit_price, supplier_id, supplier_name, contract_id, has_contract, mode, metadata, created_at, updated_at) FROM stdin;
7b56aa19-9e24-43c0-b3f2-decfb61c86e6	test-user-DdvE7a	test-org-1	prod-1	Notebook Dell Latitude 5420	Hardware TI	8471.30.19	1	6250.00	supplier-1	Dell Brasil	CT-2025-001	t	checkout	\N	2026-01-27 22:01:58.884539	2026-01-27 22:02:46.953
21e0e6fa-9366-467f-9058-aa36431c12c4	test-user-DdvE7a	test-org-1	prod-2	Cadeira Ergonômica Executiva	Mobiliário	9401.30.10	1	1749.99	supplier-2	Flexform	CT-2025-002	t	checkout	\N	2026-01-27 22:02:12.661118	2026-01-27 22:02:46.953
5dadbb7e-1260-497a-8fe8-59d660b08658	test-user-DdvE7a	test-org-1	prod-3	Monitor 27" 4K Ultra HD	Hardware TI	8471.70.12	1	2100.00	\N	\N	\N	f	checkout	\N	2026-01-27 22:02:13.758512	2026-01-27 22:02:46.953
7b85252f-3c1a-4f29-ac89-01ed98e11831	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	0dd6a192-48ba-421f-ada6-260526794109	prod-1	Notebook Dell Latitude 5420	Hardware TI	8471.30.19	1	6250.00	supplier-1	Dell Brasil	CT-2025-001	t	checkout	\N	2026-01-27 23:31:46.336737	2026-01-27 23:31:46.336737
ba58a3f1-da79-43ac-b613-4cc07894f913	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	0dd6a192-48ba-421f-ada6-260526794109	prod-2	Cadeira Ergonômica Executiva	Mobiliário	9401.30.10	1	1749.99	supplier-2	Flexform	CT-2025-002	t	checkout	\N	2026-01-27 23:31:49.796522	2026-01-27 23:31:49.796522
92c1cdf1-27fa-4995-9eb3-e0b842550f73	3e409916-9e6e-4258-9ac7-3570d2061eda	0dd6a192-48ba-421f-ada6-260526794109	c5be5ced-16da-4c1d-8ad9-8bcfcbcf2dc7	Armário Alto 2 Portas	Mobiliário	94034000	1	580.00	d26a5584-7056-494d-836d-39c4d7af8a04	Premium Furniture Ind.	\N	f	checkout	\N	2026-02-12 13:45:13.516523	2026-02-12 13:45:13.516523
\.


--
-- Data for Name: chat_channels; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chat_channels (id, request_id, organization_id, type, name, description, supplier_id, status, archived_at, retention_years, created_at, created_by_id) FROM stdin;
1	req-demo-001	0dd6a192-48ba-421f-ada6-260526794109	general	Aquisição Notebooks TI	Canal geral para discussão da requisição de notebooks	\N	active	\N	3	2026-01-10 14:30:00	22903862-c700-411d-8942-8d81603e1b3c
2	req-demo-003	0dd6a192-48ba-421f-ada6-260526794109	supplier	Mobiliário RJ - Premium Furniture	Negociação com Premium Furniture	\N	active	\N	3	2026-01-08 18:00:00	25dd74b4-039c-4d7b-a5ba-38c6688fffc5
3	req-demo-006	0dd6a192-48ba-421f-ada6-260526794109	internal	Licenças Microsoft - Discussão Interna	Avaliação interna de orçamento e necessidade	\N	active	\N	3	2026-01-20 11:30:00	22903862-c700-411d-8942-8d81603e1b3c
4	req-demo-004	0dd6a192-48ba-421f-ada6-260526794109	supplier	Nobreaks - Green Energy	Negociação e acompanhamento com Green Energy	\N	archived	\N	3	2025-12-21 10:00:00	22903862-c700-411d-8942-8d81603e1b3c
\.


--
-- Data for Name: chat_messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chat_messages (id, channel_id, sender_id, sender_company_id, content, message_type, reply_to_id, mentions, attachment_url, attachment_name, is_edited, edited_at, is_deleted, deleted_at, created_at) FROM stdin;
1	1	22903862-c700-411d-8942-8d81603e1b3c	\N	Pessoal, publicamos a requisição de notebooks. Precisamos de pelo menos 50 unidades para renovação do parque de TI.	text	\N	\N	\N	\N	f	\N	f	\N	2026-01-10 14:35:00
2	1	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	\N	Recebemos duas propostas até agora. A Tech Solutions está com preço melhor nos Dell, mas a Fast Logistics tem prazo menor.	text	\N	\N	\N	\N	f	\N	f	\N	2026-01-13 17:00:00
3	1	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	\N	Para o departamento de TI, preferimos Dell por conta do suporte on-site. O ThinkPad pode ser para áreas administrativas.	text	\N	\N	\N	\N	f	\N	f	\N	2026-01-14 09:30:00
4	1	22903862-c700-411d-8942-8d81603e1b3c	\N	Boa sugestão! Vou verificar se podemos dividir o lote entre os dois modelos.	text	\N	\N	\N	\N	f	\N	f	\N	2026-01-14 10:15:00
5	2	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	\N	Boa tarde! Gostaríamos de discutir os detalhes da proposta para mobiliário da filial RJ.	text	\N	\N	\N	\N	f	\N	f	\N	2026-01-09 14:00:00
6	2	0cc515ad-81a0-4139-a810-7926a1362e7d	d26a5584-7056-494d-836d-39c4d7af8a04	Boa tarde! Estamos à disposição. Nossa proposta inclui montagem e entrega em até 25 dias corridos.	text	\N	\N	\N	\N	f	\N	f	\N	2026-01-09 14:30:00
7	2	22903862-c700-411d-8942-8d81603e1b3c	\N	Seria possível reduzir o prazo para 20 dias? Temos urgência na inauguração da filial.	text	\N	\N	\N	\N	f	\N	f	\N	2026-01-10 09:00:00
8	2	0cc515ad-81a0-4139-a810-7926a1362e7d	d26a5584-7056-494d-836d-39c4d7af8a04	Podemos trabalhar com 20 dias se o pedido for confirmado até sexta-feira. Precisamos reservar a equipe de montagem.	text	\N	\N	\N	\N	f	\N	f	\N	2026-01-10 11:00:00
9	2	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	\N	Excelente! Vamos acelerar a avaliação para fechar dentro do prazo.	text	\N	\N	\N	\N	f	\N	f	\N	2026-01-10 11:30:00
10	3	22903862-c700-411d-8942-8d81603e1b3c	\N	Precisamos renovar as licenças Microsoft 365 E3 para 200 usuários. O orçamento está apertado este ano.	text	\N	\N	\N	\N	f	\N	f	\N	2026-01-20 11:35:00
11	3	3e409916-9e6e-4258-9ac7-3570d2061eda	\N	Sugiro verificar se todos os 200 usuários realmente precisam da licença E3. Alguns podem usar a E1 que é mais barata.	text	\N	\N	\N	\N	f	\N	f	\N	2026-01-20 14:00:00
12	3	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	\N	Boa ideia. Vou solicitar ao TI um levantamento de uso real por usuário.	text	\N	\N	\N	\N	f	\N	f	\N	2026-01-21 08:00:00
13	3	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	\N	Do ponto de vista financeiro, a renovação está dentro do orçamento de TI para 2026. Já aprovei a primeira etapa.	text	\N	\N	\N	\N	f	\N	f	\N	2026-01-21 09:15:00
14	4	22903862-c700-411d-8942-8d81603e1b3c	\N	Green Energy, confirmamos o pedido dos nobreaks. Quando podem agendar a instalação?	text	\N	\N	\N	\N	f	\N	f	\N	2025-12-24 10:00:00
15	4	0cc515ad-81a0-4139-a810-7926a1362e7d	92435071-3eb8-4592-b237-e41732c395c5	Podemos agendar a instalação para a primeira semana de janeiro. Preciso de acesso ao CPD.	text	\N	\N	\N	\N	f	\N	f	\N	2025-12-24 14:00:00
16	4	22903862-c700-411d-8942-8d81603e1b3c	\N	Perfeito! Vou providenciar as credenciais de acesso e enviar por e-mail.	text	\N	\N	\N	\N	f	\N	f	\N	2025-12-24 15:00:00
17	1	22903862-c700-411d-8942-8d81603e1b3c	\N	Teste E2E chat zCiPIY	text	\N	\N	\N	\N	f	\N	f	\N	2026-02-11 14:30:42.579268
18	1	22903862-c700-411d-8942-8d81603e1b3c	\N	Mensagem de notificação E2E BDYybp	text	\N	\N	\N	\N	f	\N	f	\N	2026-02-11 14:31:47.684756
\.


--
-- Data for Name: chat_participants; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chat_participants (id, channel_id, user_id, company_id, role, department, can_post, can_mention, last_read_at, joined_at, left_at, invited_by_id) FROM stdin;
2	1	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	\N	moderator	Compras	t	t	\N	2026-01-10 14:30:00	\N	\N
3	1	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	\N	member	Compras	t	f	\N	2026-01-11 08:00:00	\N	\N
4	2	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	\N	owner	Compras	t	t	\N	2026-01-08 18:00:00	\N	\N
5	2	22903862-c700-411d-8942-8d81603e1b3c	\N	member	Compras	t	t	\N	2026-01-08 18:00:00	\N	\N
6	2	0cc515ad-81a0-4139-a810-7926a1362e7d	d26a5584-7056-494d-836d-39c4d7af8a04	supplier	Vendas	t	f	\N	2026-01-09 08:00:00	\N	\N
8	3	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	\N	moderator	Compras	t	t	\N	2026-01-20 11:30:00	\N	\N
9	3	3e409916-9e6e-4258-9ac7-3570d2061eda	\N	member	TI	t	t	\N	2026-01-20 12:00:00	\N	\N
10	3	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	\N	member	Financeiro	t	f	\N	2026-01-21 09:00:00	\N	\N
11	4	22903862-c700-411d-8942-8d81603e1b3c	\N	owner	Compras	t	t	\N	2025-12-21 10:00:00	\N	\N
12	4	0cc515ad-81a0-4139-a810-7926a1362e7d	92435071-3eb8-4592-b237-e41732c395c5	supplier	Vendas	t	f	\N	2025-12-21 10:30:00	\N	\N
7	3	22903862-c700-411d-8942-8d81603e1b3c	\N	owner	Compras	t	t	2026-02-11 14:31:16.834	2026-01-20 11:30:00	\N	\N
1	1	22903862-c700-411d-8942-8d81603e1b3c	\N	owner	Compras	t	t	2026-02-11 14:31:47.764	2026-01-10 14:30:00	\N	\N
\.


--
-- Data for Name: companies; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.companies (id, organization_id, name, type, category, cnpj, location, email, phone, rating, verified, status, created_at, inscricao_estadual, state_code, fiscal_regime) FROM stdin;
a70d4a0e-a646-4e81-88b1-e6333805e72e	f99cef50-e6e8-477f-8b92-964a9de1d705	Tech Solutions Brasil Ltda	supplier	Tecnologia	98.765.432/0001-10	São Paulo, SP	contato@techsolutions.com.br	+55 11 3456-7890	4.50	t	active	2026-01-18 13:44:39.145999	\N	\N	simples_nacional
6e9c5fc0-1f61-429e-8016-7154b71c4710	f99cef50-e6e8-477f-8b92-964a9de1d705	Office Supplies S/A	supplier	Material de Escritório	11.222.333/0001-44	Rio de Janeiro, RJ	vendas@officesupplies.com.br	+55 21 2345-6789	4.20	t	active	2026-01-18 13:44:39.145999	\N	\N	simples_nacional
07a17860-1664-4278-8e3f-e37726dea8ea	f99cef50-e6e8-477f-8b92-964a9de1d705	Green Energy Soluções	supplier	Energia	22.333.444/0001-55	Curitiba, PR	comercial@greenenergy.com.br	+55 41 3333-4444	4.80	t	active	2026-01-18 13:44:39.145999	\N	\N	simples_nacional
df07349c-e36d-413f-9a02-d0a7e1c9844a	f99cef50-e6e8-477f-8b92-964a9de1d705	Fast Logistics Transporte	supplier	Logística	33.444.555/0001-66	Belo Horizonte, MG	contato@fastlog.com.br	+55 31 4444-5555	3.90	f	active	2026-01-18 13:44:39.145999	\N	\N	simples_nacional
3d93baa1-3426-4d81-87cc-5bcb4d913045	f99cef50-e6e8-477f-8b92-964a9de1d705	Premium Furniture Ind.	supplier	Mobiliário	44.555.666/0001-77	Porto Alegre, RS	vendas@premiumfurniture.com.br	+55 51 5555-6666	4.60	t	active	2026-01-18 13:44:39.145999	123.456.789.123	SP	lucro_presumido
83579061-e4b0-4f46-a05a-0521e1853e9c	0dd6a192-48ba-421f-ada6-260526794109	Tech Solutions Brasil Ltda	supplier	Tecnologia	98.765.432/0001-10	São Paulo, SP	contato@techsolutions.com.br	+55 11 3456-7890	4.50	t	active	2026-01-30 14:12:41.654311	\N	\N	simples_nacional
ad553671-2f94-462a-8f56-a1996ab39a40	0dd6a192-48ba-421f-ada6-260526794109	Office Supplies S/A	supplier	Material de Escritório	11.222.333/0001-44	Rio de Janeiro, RJ	vendas@officesupplies.com.br	+55 21 2345-6789	4.20	t	active	2026-01-30 14:12:41.654311	\N	\N	simples_nacional
92435071-3eb8-4592-b237-e41732c395c5	0dd6a192-48ba-421f-ada6-260526794109	Green Energy Soluções	supplier	Energia	22.333.444/0001-55	Curitiba, PR	comercial@greenenergy.com.br	+55 41 3333-4444	4.80	t	active	2026-01-30 14:12:41.654311	\N	\N	simples_nacional
d26a5584-7056-494d-836d-39c4d7af8a04	0dd6a192-48ba-421f-ada6-260526794109	Premium Furniture Ind.	supplier	Mobiliário	44.555.666/0001-77	Porto Alegre, RS	vendas@premiumfurniture.com.br	+55 51 5555-6666	4.60	t	active	2026-01-30 14:12:41.654311	\N	\N	simples_nacional
fd8e4ccc-9da1-44df-9546-fadc8b00df01	0dd6a192-48ba-421f-ada6-260526794109	Fast Logistics Transporte	supplier	Logística	33.444.555/0001-66	Belo Horizonte, MG	contato@fastlog.com.br	+55 31 4444-5555	3.90	f	active	2026-01-30 14:12:41.654311	\N	\N	simples_nacional
01eba6f3-6d84-45ca-bb58-07730b88bd83	0dd6a192-48ba-421f-ada6-260526794109	Empresa Teste E2E 1TgS	supplier		11.222.333/0001-81	Rua Augusta, 500 - São Paulo		+55 11 9999-8888	0.00	t	active	2026-02-11 02:34:41.497827			simples_nacional
\.


--
-- Data for Name: contract_alerts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.contract_alerts (id, contract_id, alert_type, days_until_expiry, sent_at, acknowledged_by_id, acknowledged_at, created_at) FROM stdin;
eb5732c7-a9fd-4ca2-8f5b-b82bfb1fb883	96863531-ac24-4446-88fc-8f9b5a1b7504	30_days	30	2026-01-29 08:00:00	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	2026-01-29 10:30:00	2026-01-29 08:00:00
1d0706ca-98b9-4c32-a6b8-5e46ce522bc7	96863531-ac24-4446-88fc-8f9b5a1b7504	15_days	15	2026-02-13 08:00:00	\N	\N	2026-02-13 08:00:00
7c0aab9c-c34b-427e-9b9a-44841a215342	96863531-ac24-4446-88fc-8f9b5a1b7504	7_days	7	\N	\N	\N	2026-02-21 08:00:00
3cce14fd-8e2e-4215-a388-423ce8b0566d	3959a999-5417-4e83-ae87-d0e3c05795b7	30_days	30	\N	\N	\N	2026-05-31 08:00:00
db153a0f-69e2-4b9f-b3ad-65396ca7288f	153b01d2-d7d4-4656-8c89-d9730bf8ab8a	30_days	30	\N	\N	\N	2026-12-01 08:00:00
ecc002de-2dba-454c-989e-03c4f3b67773	6367d003-99fc-49a4-9483-027c35743dae	30_days	30	\N	\N	\N	2026-12-01 08:00:00
\.


--
-- Data for Name: contract_products; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.contract_products (id, contract_id, product_id, contract_price, max_quantity, used_quantity, created_at) FROM stdin;
bf019340-19a2-4ce2-85da-653d94638199	153b01d2-d7d4-4656-8c89-d9730bf8ab8a	f1473ded-4abf-4560-8334-28948c817104	4200.00	100	25	2026-01-01 08:00:00
c7171c79-5a57-4a72-9ae5-67ed61ea1d61	153b01d2-d7d4-4656-8c89-d9730bf8ab8a	cf180d8a-8973-47bc-ac3b-7dc7d6516f2f	3500.00	80	12	2026-01-01 08:00:00
e4870ab4-0954-4e75-85b1-c140a96ca9ec	153b01d2-d7d4-4656-8c89-d9730bf8ab8a	3ecd49f7-0daf-4a95-9c9d-55db14ce48b4	1750.00	150	35	2026-01-01 08:00:00
08484130-b2f0-4d95-aade-d483224539a3	153b01d2-d7d4-4656-8c89-d9730bf8ab8a	e42ec3c2-7d0f-4ce9-bef2-b917d4112288	580.00	200	45	2026-01-01 08:00:00
a73c9468-e9ad-4569-9dfb-3c2b924c0888	153b01d2-d7d4-4656-8c89-d9730bf8ab8a	860e9052-3395-4df1-aad1-740e2ce5616a	450.00	200	60	2026-01-01 08:00:00
4f116288-2eb4-4a98-95bd-ee832a5ebac1	6367d003-99fc-49a4-9483-027c35743dae	4f7687e4-cbe9-4c71-820c-4df730fdb98b	25.00	5000	1200	2026-01-01 08:00:00
d400a51b-8d99-43f1-abdd-9bc4b3385362	6367d003-99fc-49a4-9483-027c35743dae	61c8f610-9698-41f6-9d56-daf25177d7c7	40.00	2000	350	2026-01-01 08:00:00
cd73818b-dac5-419e-bf9a-d2792335212f	6367d003-99fc-49a4-9483-027c35743dae	275e62c1-f956-4bd1-89bb-1657fd73beba	12.00	3000	800	2026-01-01 08:00:00
3846dbd2-c069-49aa-9869-0bacac48ddb3	6367d003-99fc-49a4-9483-027c35743dae	0d660de7-4d35-4bd2-b95f-d332c373bb0d	8.50	5000	1500	2026-01-01 08:00:00
ad79288f-a9c4-4614-931b-d8c5801e453b	96863531-ac24-4446-88fc-8f9b5a1b7504	d0a339fb-b36c-4a05-b5c9-a77a4448e492	1350.00	50	18	2025-01-01 08:00:00
20386ba0-e107-4c16-9ded-066c409be869	96863531-ac24-4446-88fc-8f9b5a1b7504	13cfd6a0-3bf7-4d5f-89fc-8b346bfc4413	820.00	60	22	2025-01-01 08:00:00
cdbcd614-4aa0-4108-a57b-07c058def392	96863531-ac24-4446-88fc-8f9b5a1b7504	c5be5ced-16da-4c1d-8ad9-8bcfcbcf2dc7	580.00	40	10	2025-01-01 08:00:00
1e87ee09-97a5-47f1-9482-2f2891169ff6	3959a999-5417-4e83-ae87-d0e3c05795b7	e363e391-e105-4f7d-af6b-f68bba48f047	890.00	80	30	2024-07-01 08:00:00
500f2185-c91a-41ab-a46e-39304296b4f6	3959a999-5417-4e83-ae87-d0e3c05795b7	a2a691ce-a44b-4792-99fc-a4cd429a3c39	75.00	200	95	2024-07-01 08:00:00
\.


--
-- Data for Name: conversations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.conversations (id, title, created_at) FROM stdin;
1	Criação de RFP - Notebooks para TI	2026-01-10 08:30:00
2	Criação de RFP - Material de Escritório	2026-01-15 10:00:00
3	Criação de RFP - Mobiliário Corporativo	2026-01-05 07:30:00
4	Análise de Propostas - Nobreaks	2025-12-18 13:00:00
5	Criação de RFP - Licenças Microsoft	2026-01-20 10:30:00
\.


--
-- Data for Name: cost_centers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cost_centers (id, organization_id, code, name, manager_id, budget_total, budget_used, created_at) FROM stdin;
5ee21a80-25f9-4f20-9588-83889d0b5c68	f99cef50-e6e8-477f-8b92-964a9de1d705	CC-100	TI e Infraestrutura	\N	500000.00	125000.00	2026-01-18 13:44:39.109709
58560811-8594-4f38-85e0-2096ac8a4959	f99cef50-e6e8-477f-8b92-964a9de1d705	CC-200	Marketing	\N	300000.00	75000.00	2026-01-18 13:44:39.116378
a23dc505-a58f-4c4b-936b-1f25ee92d110	f99cef50-e6e8-477f-8b92-964a9de1d705	CC-300	Recursos Humanos	\N	200000.00	50000.00	2026-01-18 13:44:39.123425
cc-o74dVWM4	test-budget-org-lib8lu	CC-TI-KuSA	TI Department	\N	100000.00	80000.00	2026-01-29 16:17:49.471142
cc-ti-WAyrhs	test-budget-org-1aRp1m	CC-TI-_hXp	TI Department	\N	0.00	0.00	2026-01-29 16:27:09.740279
cc-ti-vhdNbt	bdash-org-trgDH3	CC-TI-J_on	TI	\N	0.00	0.00	2026-01-29 16:30:32.998159
cc-mkt-D7EaH0	bdash-org-trgDH3	CC-MKT-NPp_	Marketing	\N	0.00	0.00	2026-01-29 16:30:32.998159
305425b5-3b6b-4675-a5eb-1b77aad63f79	0dd6a192-48ba-421f-ada6-260526794109	CC-TEST-001	CC Teste Validação	\N	0.00	0.00	2026-02-12 21:37:00.339217
b7256e50-2060-4f79-9528-7976cf98b459	0dd6a192-48ba-421f-ada6-260526794109	CC-BT-001	CC Budget Test	\N	0.00	0.00	2026-02-12 21:41:38.367398
7360efbe-895c-4200-b215-0817880294e4	0dd6a192-48ba-421f-ada6-260526794109	CC-TI-001	Tecnologia da Informação	\N	500000.00	125000.00	2026-02-13 02:27:48.587823
1873d6d7-335d-48ec-8df6-8ea811b750a8	0dd6a192-48ba-421f-ada6-260526794109	CC-MKT-001	Marketing e Comunicação	\N	300000.00	85000.00	2026-02-13 02:27:48.587823
213130fc-6ff5-42af-a46e-c956e6eb8bb0	0dd6a192-48ba-421f-ada6-260526794109	CC-RH-001	Recursos Humanos	\N	200000.00	60000.00	2026-02-13 02:27:48.587823
a3983a18-b50f-48b1-a2d3-c22a28fd1d30	0dd6a192-48ba-421f-ada6-260526794109	CC-OPS-001	Operações e Logística	\N	400000.00	150000.00	2026-02-13 02:27:48.587823
1eeee718-46c1-4f4f-9f1f-88bea13a639e	0dd6a192-48ba-421f-ada6-260526794109	CC-ADM-001	Administrativo e Financeiro	\N	250000.00	90000.00	2026-02-13 02:27:48.587823
\.


--
-- Data for Name: evaluation_criteria; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.evaluation_criteria (id, template_id, name, description, category, weight, min_score, max_score, is_required, sort_order) FROM stdin;
ec-demo-001	ect-demo-001	Preço	Competitividade do preço apresentado	financial	30	0	10	t	1
ec-demo-002	ect-demo-001	Qualidade	Qualidade dos produtos/serviços oferecidos	quality	25	0	10	t	2
ec-demo-003	ect-demo-001	Prazo de Entrega	Capacidade de cumprir prazos	delivery	20	0	10	t	3
ec-demo-004	ect-demo-001	Especificações Técnicas	Atendimento às especificações exigidas	technical	15	0	10	t	4
ec-demo-005	ect-demo-001	Garantia e Suporte	Condições de garantia e suporte pós-venda	quality	10	0	10	f	5
ec-demo-006	ect-demo-002	Conformidade Técnica	Atendimento pleno às especificações técnicas	technical	25	0	10	t	1
ec-demo-007	ect-demo-002	Experiência e Portfólio	Experiência comprovada em projetos similares	technical	20	0	10	t	2
ec-demo-008	ect-demo-002	Capacidade Técnica	Equipe, infraestrutura e recursos disponíveis	technical	15	0	10	t	3
ec-demo-009	ect-demo-002	Preço	Competitividade do preço	financial	25	0	10	t	4
ec-demo-010	ect-demo-002	Prazo	Prazo de execução/entrega	delivery	15	0	10	t	5
\.


--
-- Data for Name: evaluation_criteria_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.evaluation_criteria_templates (id, organization_id, name, description, evaluation_method, is_default, is_active, created_at, updated_at) FROM stdin;
ect-demo-001	0dd6a192-48ba-421f-ada6-260526794109	Avaliação Padrão - Bens	Critérios padrão para avaliação de propostas de bens/produtos	weighted_score	t	t	2025-06-01 08:00:00	2026-02-07 23:55:39.74854
ect-demo-002	0dd6a192-48ba-421f-ada6-260526794109	Avaliação Técnica e Preço	Avaliação com ênfase técnica (60%) e preço (40%)	weighted_score	f	t	2025-06-15 08:00:00	2026-02-07 23:55:39.74854
ect-demo-003	0dd6a192-48ba-421f-ada6-260526794109	Menor Preço	Critério simples de menor preço global	lowest_price	f	t	2025-06-01 08:00:00	2026-02-07 23:55:39.74854
\.


--
-- Data for Name: favorite_list_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.favorite_list_items (id, list_id, product_id, product_name, product_category, ncm_code, unit, default_quantity, preferred_supplier_id, preferred_supplier_name, last_known_price, last_price_updated_at, notes, sort_order, created_at) FROM stdin;
e3433a23-5690-480a-8023-af67bd273f8d	da7645d7-3e5c-40f5-aa87-188eddacbba3	\N	Notebook Dell Latitude	Hardware	84713012	UN	1	83579061-e4b0-4f46-a05a-0521e1853e9c	Tech Solutions Brasil	4500.00	\N	\N	0	2026-01-30 14:17:03.23112
88927d82-4e6f-47ee-b4f1-18f5d5573765	da7645d7-3e5c-40f5-aa87-188eddacbba3	\N	Monitor 27" 4K	Hardware	85285210	UN	1	83579061-e4b0-4f46-a05a-0521e1853e9c	Tech Solutions Brasil	1850.00	\N	\N	0	2026-01-30 14:17:03.23112
84407690-b46a-4d82-bf47-92b5bd249af1	da7645d7-3e5c-40f5-aa87-188eddacbba3	\N	Teclado MX Keys	Periféricos	84716052	UN	1	83579061-e4b0-4f46-a05a-0521e1853e9c	Tech Solutions Brasil	650.00	\N	\N	0	2026-01-30 14:17:03.23112
ac7d92eb-9323-4f78-af89-4333a85cf19c	deebcbf4-46e3-467c-92e0-c8d8b2a2405c	\N	Papel A4 500 folhas	Papelaria	48025610	PCT	10	ad553671-2f94-462a-8f56-a1996ab39a40	Office Supplies S/A	28.50	\N	\N	0	2026-01-30 14:17:03.23112
68880dba-8fe2-481e-8c0d-544498ed962f	deebcbf4-46e3-467c-92e0-c8d8b2a2405c	\N	Canetas BIC	Papelaria	96081000	CX	5	ad553671-2f94-462a-8f56-a1996ab39a40	Office Supplies S/A	45.00	\N	\N	0	2026-01-30 14:17:03.23112
9786c041-fc00-48f1-ba92-2b6a0979d433	bc556bef-18cf-45a2-b2f5-56c75fc35d49	\N	Cadeira Ergonômica	Mobiliário	94013000	UN	1	d26a5584-7056-494d-836d-39c4d7af8a04	Premium Furniture	1450.00	\N	\N	0	2026-01-30 14:17:03.23112
dcab35fd-61b6-4c48-96e6-e151c7ec75ed	bc556bef-18cf-45a2-b2f5-56c75fc35d49	\N	Mesa em L	Mobiliário	94033000	UN	1	d26a5584-7056-494d-836d-39c4d7af8a04	Premium Furniture	890.00	\N	\N	0	2026-01-30 14:17:03.23112
537ed89f-fdc5-4721-b7c8-c1db03af9769	a93d981a-78f8-4811-8fb8-df2fca7eebed	\N	Notebook Dell	\N	\N	Unidade	5	\N	\N	3500.00	\N	\N	0	2026-02-11 21:19:51.17271
5a0339ec-6e49-483d-8174-05477b3c3a8c	a2321967-1ce6-4695-8053-ae108d016e39	\N	Notebook Dell	\N	\N	Unidade	5	\N	\N	3500.00	\N	\N	0	2026-02-11 21:23:48.528704
\.


--
-- Data for Name: favorite_list_shares; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.favorite_list_shares (id, list_id, shared_with_user_id, permission, shared_by_id, created_at) FROM stdin;
8d7b8c68-8741-43c6-9c19-1d0519276d06	da7645d7-3e5c-40f5-aa87-188eddacbba3	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	view	22903862-c700-411d-8942-8d81603e1b3c	2026-01-05 09:00:00
5744a864-b6d7-4e24-b543-c67f517dc47d	da7645d7-3e5c-40f5-aa87-188eddacbba3	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	view	22903862-c700-411d-8942-8d81603e1b3c	2026-01-05 09:00:00
447a9840-b96b-4a0f-8e87-d3bc6da2e6cc	da7645d7-3e5c-40f5-aa87-188eddacbba3	3e409916-9e6e-4258-9ac7-3570d2061eda	edit	22903862-c700-411d-8942-8d81603e1b3c	2026-01-05 09:00:00
8967dbfa-9c4e-4dc4-bee5-2af25d6379dc	deebcbf4-46e3-467c-92e0-c8d8b2a2405c	22903862-c700-411d-8942-8d81603e1b3c	edit	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	2026-01-10 14:00:00
aeb56f05-ee4a-4dba-b0e5-73081702a4f3	deebcbf4-46e3-467c-92e0-c8d8b2a2405c	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	view	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	2026-01-10 14:00:00
8ebf125a-964b-4489-9cda-acb8ad25d980	bc556bef-18cf-45a2-b2f5-56c75fc35d49	22903862-c700-411d-8942-8d81603e1b3c	view	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	2026-01-08 11:00:00
1f3f7b45-ac1f-4e6b-81da-85021b8fbf23	bc556bef-18cf-45a2-b2f5-56c75fc35d49	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	view	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	2026-01-08 11:00:00
7fdb6d7f-93f3-441b-8afa-73a124db75b8	bc556bef-18cf-45a2-b2f5-56c75fc35d49	3e409916-9e6e-4258-9ac7-3570d2061eda	edit	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	2026-01-08 11:00:00
\.


--
-- Data for Name: favorite_lists; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.favorite_lists (id, organization_id, owner_id, name, description, is_public, allow_sharing, item_count, created_at, updated_at) FROM stdin;
da7645d7-3e5c-40f5-aa87-188eddacbba3	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	Equipamentos TI Essenciais	Lista de equipamentos de TI mais utilizados	t	t	5	2026-01-30 14:15:44.749012	2026-01-30 14:15:44.749012
deebcbf4-46e3-467c-92e0-c8d8b2a2405c	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	Material de Escritório Básico	Itens de escritório de uso recorrente	t	t	4	2026-01-30 14:15:44.749012	2026-01-30 14:15:44.749012
bc556bef-18cf-45a2-b2f5-56c75fc35d49	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	Mobiliário Padrão	Móveis para estações de trabalho	f	t	3	2026-01-30 14:15:44.749012	2026-01-30 14:15:44.749012
52bbb053-d786-4539-a4c3-e3f4c670540d	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	Lista E2E Test	Lista criada via teste E2E	f	t	0	2026-02-11 21:12:07.408192	2026-02-11 21:12:07.408192
29b70ac8-372c-4fdb-b93b-5db705db34ff	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	Lista Test E2E		f	t	0	2026-02-11 21:15:48.934149	2026-02-11 21:15:48.934149
a93d981a-78f8-4811-8fb8-df2fca7eebed	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	Lista E2E		f	t	1	2026-02-11 21:19:27.555602	2026-02-11 21:19:51.177
a2321967-1ce6-4695-8053-ae108d016e39	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	Lista E2E		f	t	1	2026-02-11 21:23:27.596855	2026-02-11 21:23:48.533
\.


--
-- Data for Name: help_feedback; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.help_feedback (id, topic_id, user_id, useful, comment, created_at) FROM stdin;
\.


--
-- Data for Name: help_topics; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.help_topics (id, organization_id, slug, title, content, type, category, roles, video_url, sort_order, is_active, version, created_by, updated_by, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: idempotency_keys; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.idempotency_keys (id, key, user_id, endpoint, method, status_code, response_body, created_at, expires_at) FROM stdin;
3b70db45-a423-495b-9a07-bbcbc9ccb005	unique-idem-key-e2e-abc123	3e409916-9e6e-4258-9ac7-3570d2061eda	/api/requests	POST	201	{"id": "63d2a644-46cf-437b-8318-04cb4c3ddca5", "code": "RFQ-2026-099750", "type": "rfq", "title": "Teste Idempotência RF-51", "status": "draft", "currency": "BRL", "deadline": null, "createdAt": "2026-02-11T16:24:59.751Z", "projectId": null, "visibility": "public", "createdById": "3e409916-9e6e-4258-9ac7-3570d2061eda", "description": "Verificação de idempotência", "publishedAt": null, "costCenterId": null, "businessUnitId": null, "estimatedValue": "0.00", "organizationId": "0dd6a192-48ba-421f-ada6-260526794109", "deliveryFlexible": false, "deliveryLocation": null, "desiredDeliveryDate": null}	2026-02-11 16:24:59.743239	2026-02-12 16:24:59.742
0d6c6eb3-4a68-4422-9a39-2eb6bb1f8128	idem-e2e-test-key-999	3e409916-9e6e-4258-9ac7-3570d2061eda	/api/requests	POST	201	{"id": "fd69da44-3b42-4a6c-8979-15a8f3ba9713", "code": "RFQ-2026-265307", "type": "rfq", "title": "Teste Idempotência", "status": "draft", "currency": "BRL", "deadline": null, "createdAt": "2026-02-11T16:27:45.309Z", "projectId": null, "visibility": "public", "createdById": "3e409916-9e6e-4258-9ac7-3570d2061eda", "description": null, "publishedAt": null, "costCenterId": null, "businessUnitId": null, "estimatedValue": "0.00", "organizationId": "0dd6a192-48ba-421f-ada6-260526794109", "deliveryFlexible": false, "deliveryLocation": null, "desiredDeliveryDate": null}	2026-02-11 16:27:45.294823	2026-02-12 16:27:45.293
\.


--
-- Data for Name: messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.messages (id, conversation_id, role, content, created_at) FROM stdin;
1	1	user	Preciso criar uma requisição de compra para 25 notebooks para o departamento de TI. Os notebooks precisam ter processador Intel i7 de 13ª geração, 16GB RAM, SSD 512GB e tela de 14 polegadas. Orçamento máximo de R$120.000.	2026-01-10 08:31:00
2	1	assistant	Entendi! Vou criar uma RFP estruturada para a aquisição de notebooks. Com base na sua descrição, identifiquei os seguintes itens:\\n\\n**Requisição: Aquisição de Notebooks para TI**\\n- Quantidade: 25 unidades\\n- Especificações: Intel Core i7 13ª gen, 16GB RAM DDR5, SSD NVMe 512GB, Tela 14" Full HD IPS\\n- NCM sugerido: 8471.30.19 (Máquinas automáticas para processamento de dados)\\n- Orçamento estimado: R$112.500 (R$4.500/un)\\n- Prazo de entrega sugerido: 15 dias úteis\\n\\nDeseja ajustar alguma especificação ou adicionar critérios de avaliação?	2026-01-10 08:31:30
3	1	user	Perfeito! Adicione também garantia mínima de 3 anos on-site e que os fornecedores precisam ter certificação ISO 9001.	2026-01-10 08:33:00
4	1	assistant	Adicionado! A RFP agora inclui:\\n- Garantia mínima: 3 anos on-site\\n- Requisito de qualificação: Certificação ISO 9001\\n- Critério de avaliação sugerido: 60% Preço + 25% Qualidade Técnica + 15% Prazo de Entrega\\n\\nA requisição REQ-2026-001 foi criada com sucesso e está pronta para publicação.	2026-01-10 08:33:30
5	2	user	Faça uma RFP para compra mensal de material de escritório. Precisamos de papel A4, canetas, pastas AZ e clips para 3 unidades (SP, RJ e MG).	2026-01-15 10:01:00
6	2	assistant	Criei a RFP para material de escritório mensal distribuído nas 3 unidades:\\n\\n**Requisição: Material de Escritório Mensal**\\n\\nItens por unidade:\\n1. Papel A4 500 folhas - 50 resmas/un (150 total)\\n2. Caneta BIC Cristal Azul Cx50 - 10 cx/un (30 total)\\n3. Pasta AZ Ofício - 30 un/un (90 total)\\n4. Clips 50mm Cx100 - 20 cx/un (60 total)\\n\\nEstimativa: R$8.820,00\\nEntrega: Mensal, nas 3 unidades\\nNCM: 4802.56.99 (papel), 9608.10.00 (canetas)\\n\\nDeseja adicionar mais itens ou ajustar as quantidades?	2026-01-15 10:01:45
7	3	user	Preciso montar um escritório completo para a nova filial do RJ. São 20 estações de trabalho com cadeiras, mesas em L e armários.	2026-01-05 07:31:00
8	3	assistant	Excelente! Montei a RFP para equipar a nova filial RJ:\\n\\n**Requisição: Mobiliário para Nova Filial RJ**\\n\\n1. Cadeira Ergonômica Presidente - 20 un × R$1.450 = R$29.000\\n2. Mesa em L 160x60cm - 20 un × R$890 = R$17.800\\n3. Armário Alto 2 Portas - 10 un × R$650 = R$6.500\\n\\nTotal estimado: R$53.300\\nPrazo sugerido: 20 dias úteis (montagem inclusa)\\n\\nCritérios de avaliação recomendados:\\n- Preço: 30%\\n- Qualidade/Ergonomia: 40%\\n- Prazo de Entrega+Montagem: 20%\\n- Sustentabilidade: 10%\\n\\nA requisição foi criada como REQ-2026-003.	2026-01-05 07:32:00
9	3	user	Ótimo! Inclua também que as cadeiras devem ter certificação NR17 e as mesas precisam ter passagem para cabeamento.	2026-01-05 07:35:00
10	3	assistant	Adicionei os requisitos técnicos:\\n- Cadeiras: Certificação NR17 obrigatória, apoio de braço regulável, encosto ajustável\\n- Mesas: Passagem para cabeamento integrada, régua de tomadas embutida\\n\\nTambém adicionei como critério eliminatório a certificação NR17 para as cadeiras. A RFP está atualizada e pronta para publicação.	2026-01-05 07:35:30
11	4	user	Pode me ajudar a analisar as propostas recebidas para os nobreaks? Recebemos da Green Energy e da Fast Logistics.	2025-12-18 13:01:00
12	4	assistant	Analisei as propostas para REQ-2026-004 (Nobreaks e Estabilizadores):\\n\\n**Comparativo:**\\n| Critério | Green Energy | Fast Logistics |\\n|----------|-------------|----------------|\\n| Preço Total | R$26.800 | R$29.500 |\\n| Prazo Entrega | 10 dias | 5 dias |\\n| Garantia | 2 anos | 1 ano |\\n| Assistência | Nacional | Regional (SP/RJ) |\\n\\n**Recomendação:** Green Energy apresenta melhor custo-benefício com preço 9,2% menor e garantia dobrada. A Fast Logistics tem vantagem no prazo de entrega.\\n\\nPontuação ponderada (60% preço, 25% qualidade, 15% prazo):\\n- Green Energy: 82,5 pontos\\n- Fast Logistics: 71,3 pontos	2025-12-18 13:02:00
13	5	user	Crie uma RFP para licenças Microsoft 365 Business Premium e Azure para 150 usuários.	2026-01-20 10:31:00
14	5	assistant	RFP criada para licenciamento Microsoft:\\n\\n**Requisição: Licenças Microsoft 365 e Azure**\\n\\n1. Microsoft 365 Business Premium - 150 licenças × R$110/mês = R$198.000/ano\\n2. Azure Reserved Instances - Pacote corporativo = ~R$45.000/ano\\n\\nTotal estimado anual: R$243.000\\n\\nRequisitos do fornecedor:\\n- Microsoft Cloud Solution Provider (CSP) certificado\\n- Suporte técnico em português 24/7\\n- SLA mínimo 99,9%\\n\\nA requisição REQ-2026-006 foi criada. Por ser acima de R$200k, entrará no fluxo de aprovação da Diretoria.	2026-01-20 10:32:00
\.


--
-- Data for Name: negotiated_prices; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.negotiated_prices (id, organization_id, product_id, account_id, contract_id, negotiated_price, discount_percent, valid_from, valid_until, is_active, created_at) FROM stdin;
43668cf8-1d87-440b-9f06-a1dbb20a56e8	0dd6a192-48ba-421f-ada6-260526794109	f1473ded-4abf-4560-8334-28948c817104	\N	153b01d2-d7d4-4656-8c89-d9730bf8ab8a	4200.00	6.67	2026-01-01 00:00:00	2026-12-31 00:00:00	t	2026-01-01 08:00:00
201079b1-7364-4c8e-b75e-c9350d7a957f	0dd6a192-48ba-421f-ada6-260526794109	cf180d8a-8973-47bc-ac3b-7dc7d6516f2f	\N	153b01d2-d7d4-4656-8c89-d9730bf8ab8a	3500.00	7.89	2026-01-01 00:00:00	2026-12-31 00:00:00	t	2026-01-01 08:00:00
04718419-bf3f-4f41-87a7-2e7bedad1e3e	0dd6a192-48ba-421f-ada6-260526794109	3ecd49f7-0daf-4a95-9c9d-55db14ce48b4	\N	153b01d2-d7d4-4656-8c89-d9730bf8ab8a	1750.00	5.41	2026-01-01 00:00:00	2026-12-31 00:00:00	t	2026-01-01 08:00:00
444829d7-7427-460d-963f-dc7067b72646	0dd6a192-48ba-421f-ada6-260526794109	e42ec3c2-7d0f-4ce9-bef2-b917d4112288	\N	153b01d2-d7d4-4656-8c89-d9730bf8ab8a	580.00	10.77	2026-01-01 00:00:00	2026-12-31 00:00:00	t	2026-01-01 08:00:00
78b911d1-3b77-429c-8c58-c15d3cc8b7fb	0dd6a192-48ba-421f-ada6-260526794109	860e9052-3395-4df1-aad1-740e2ce5616a	\N	153b01d2-d7d4-4656-8c89-d9730bf8ab8a	450.00	10.00	2026-01-01 00:00:00	2026-12-31 00:00:00	t	2026-01-01 08:00:00
3037bcec-0fe9-45b1-ae48-7cb386936095	0dd6a192-48ba-421f-ada6-260526794109	4f7687e4-cbe9-4c71-820c-4df730fdb98b	\N	6367d003-99fc-49a4-9483-027c35743dae	25.00	12.28	2026-01-01 00:00:00	2026-12-31 00:00:00	t	2026-01-01 08:00:00
16efc106-afeb-4ff6-ba31-29ecadc9fab8	0dd6a192-48ba-421f-ada6-260526794109	61c8f610-9698-41f6-9d56-daf25177d7c7	\N	6367d003-99fc-49a4-9483-027c35743dae	40.00	11.11	2026-01-01 00:00:00	2026-12-31 00:00:00	t	2026-01-01 08:00:00
8439e5ff-af20-4e48-95ba-14b6cf9f34fb	0dd6a192-48ba-421f-ada6-260526794109	275e62c1-f956-4bd1-89bb-1657fd73beba	\N	6367d003-99fc-49a4-9483-027c35743dae	12.00	14.29	2026-01-01 00:00:00	2026-12-31 00:00:00	t	2026-01-01 08:00:00
94a4c529-fe8c-4e55-9611-ff337e29f53c	0dd6a192-48ba-421f-ada6-260526794109	d0a339fb-b36c-4a05-b5c9-a77a4448e492	\N	96863531-ac24-4446-88fc-8f9b5a1b7504	1350.00	6.90	2025-01-01 00:00:00	2026-02-28 00:00:00	t	2025-01-01 08:00:00
13732509-7b50-4c0c-b040-4af84954e830	0dd6a192-48ba-421f-ada6-260526794109	13cfd6a0-3bf7-4d5f-89fc-8b346bfc4413	\N	96863531-ac24-4446-88fc-8f9b5a1b7504	820.00	7.87	2025-01-01 00:00:00	2026-02-28 00:00:00	t	2025-01-01 08:00:00
cb5c6b73-4d34-43e7-b199-c373e3df6650	0dd6a192-48ba-421f-ada6-260526794109	c5be5ced-16da-4c1d-8ad9-8bcfcbcf2dc7	\N	96863531-ac24-4446-88fc-8f9b5a1b7504	580.00	10.77	2025-01-01 00:00:00	2026-02-28 00:00:00	t	2025-01-01 08:00:00
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, organization_id, user_id, type, title, message, link, metadata, read, created_at) FROM stdin;
9e8a416a-651d-4374-a208-34efb8302a0a	0dd6a192-48ba-421f-ada6-260526794109	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	proposal_received	Nova Proposta Recebida	Tech Solutions enviou proposta para REQ-2026-001 (Notebooks)	/proposals	\N	f	2026-01-12 14:30:00
f0501d8d-ab1a-4250-99dc-5f75e72c1c8c	0dd6a192-48ba-421f-ada6-260526794109	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	proposal_received	Nova Proposta Recebida	Fast Logistics enviou proposta para REQ-2026-001 (Notebooks)	/proposals	\N	f	2026-01-13 16:00:00
9eea6b42-b2d5-43c7-983c-c7cc46142225	0dd6a192-48ba-421f-ada6-260526794109	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	approval_required	Aprovação Pendente	Requisição REQ-2026-006 (Licenças Microsoft) aguarda aprovação financeira	/approvals	\N	f	2026-01-21 09:00:00
117ae47d-e52e-44b9-b99d-2322620e6a21	0dd6a192-48ba-421f-ada6-260526794109	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	contract_expiring	Contrato Vencendo	Contrato CTR-2025-010 (Mobiliário) vence em 15 dias	/admin/contracts	\N	f	2026-01-15 08:00:00
89c777dc-9610-4974-888a-bbbdd6fd97e9	0dd6a192-48ba-421f-ada6-260526794109	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	document_expired	Documento Vencido	Certidão INSS da Green Energy Soluções expirou	/suppliers	\N	t	2026-01-28 08:00:00
a47a3efe-b478-4ea0-896b-43ec7978e167	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	order_delivered	Pedido Entregue	Pedido PED-2026-001 (Nobreaks) foi entregue e confirmado	/orders	\N	t	2026-02-15 14:00:00
aeff17a6-716b-4bb5-9315-3fcd52fae985	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	chat_message	Nova Mensagem	Premium Furniture respondeu no canal de Mobiliário RJ	/chat	\N	f	2026-01-10 11:00:00
04d6bf1f-bfcd-4e74-b0ab-db971a7a105b	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	request_published	Requisição Publicada	REQ-2026-002 (Material de Escritório) foi publicada	/requests	\N	t	2026-01-15 11:00:00
7c08b48d-5400-463c-88f4-92bfb6987c5d	0dd6a192-48ba-421f-ada6-260526794109	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	approval_required	Aprovação Pendente	Requisição REQ-2026-006 (Licenças Microsoft) precisa da sua aprovação	/approvals	\N	f	2026-01-21 09:05:00
54fa53c8-7dd6-4548-a144-04e0156c5a5f	0dd6a192-48ba-421f-ada6-260526794109	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	evaluation_needed	Avaliação Necessária	Propostas de mobiliário (REQ-2026-003) estão pendentes de avaliação	/proposals	\N	f	2026-01-14 08:00:00
5259447f-1b99-4e6d-bd48-824f1e044d1b	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	questionnaire_submitted	Questionário Respondido	Green Energy Soluções respondeu o questionário de Compliance	/admin/questionnaires	\N	f	2026-01-25 16:00:00
2d43c7ba-0b9b-40f2-a3a4-f47df3216ffa	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	budget_alert	Alerta de Orçamento	Orçamento do Departamento de TI está em 85% de utilização	/budget	\N	f	2026-01-28 09:00:00
550e9fbd-6463-47cf-b34a-6a30b5b3fc93	0dd6a192-48ba-421f-ada6-260526794109	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	request_status_changed	Status Atualizado	Sua requisição REQ-2026-002 (Material de Escritório) recebeu proposta	/requests	\N	f	2026-01-18 15:00:00
a309e79f-bb64-47ea-b747-d842035c70cd	0dd6a192-48ba-421f-ada6-260526794109	\N	rfp_published	Nova RFP Publicada	A requisição "Concorrência Pública Teste Visibilidade" foi publicada e está aberta para propostas	/requests/7db996a5-3127-42a8-ac64-1daf214a6e4a	{"requestId":"7db996a5-3127-42a8-ac64-1daf214a6e4a","code":"TESTPUB-3Jqv_k"}	f	2026-02-11 03:08:40.961235
c779d6fb-66b8-494e-a33d-33437c150a92	0dd6a192-48ba-421f-ada6-260526794109	supplier-complete-ty6GQCXS	new_opportunity	Nova Oportunidade Disponível	Uma nova RFP foi publicada: "Concorrência Pública Teste Visibilidade"	/supplier/opportunities/7db996a5-3127-42a8-ac64-1daf214a6e4a	{"requestId":"7db996a5-3127-42a8-ac64-1daf214a6e4a","code":"TESTPUB-3Jqv_k","type":"rfp"}	f	2026-02-11 03:08:40.974812
bc2ea6c9-3332-4666-9633-ceb151247220	0dd6a192-48ba-421f-ada6-260526794109	\N	rfp_published	Nova RFP Publicada	A requisição "Concorrência Privada Teste Visibilidade" foi publicada e está aberta para propostas	/requests/7a50307f-6616-4f61-a45f-3b6965d97560	{"requestId":"7a50307f-6616-4f61-a45f-3b6965d97560","code":"TESTPRI-Bxok1S"}	f	2026-02-11 03:08:51.318853
006a9f19-5666-4296-bc03-24e62f9e0a82	0dd6a192-48ba-421f-ada6-260526794109	supplier-complete-ty6GQCXS	new_opportunity	Nova Oportunidade Disponível	Uma nova RFP foi publicada: "Concorrência Privada Teste Visibilidade"	/supplier/opportunities/7a50307f-6616-4f61-a45f-3b6965d97560	{"requestId":"7a50307f-6616-4f61-a45f-3b6965d97560","code":"TESTPRI-Bxok1S","type":"rfp"}	f	2026-02-11 03:08:51.323019
e2997715-8a02-4783-82eb-c6c7d571b01a	0dd6a192-48ba-421f-ada6-260526794109	\N	rfp_published	Nova RFP Publicada	A requisição "Teste Prazo e Publicação" foi publicada e está aberta para propostas	/requests/692980ae-b184-41b8-8d03-03a9957d68cd	{"requestId":"692980ae-b184-41b8-8d03-03a9957d68cd","code":"TEST-I8nG50"}	f	2026-02-11 11:15:38.220885
eddd1aa8-b8cf-4f79-82a7-dea3d78ec2bd	0dd6a192-48ba-421f-ada6-260526794109	supplier-complete-ty6GQCXS	new_opportunity	Nova Oportunidade Disponível	Uma nova RFP foi publicada: "Teste Prazo e Publicação"	/supplier/opportunities/692980ae-b184-41b8-8d03-03a9957d68cd	{"requestId":"692980ae-b184-41b8-8d03-03a9957d68cd","code":"TEST-I8nG50","type":"rfp"}	f	2026-02-11 11:15:38.228769
488ec07d-a840-4614-9405-4f6bb8d2230c	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	order_created	Pedido Criado Automaticamente	Pedido PED-2026-0003 foi criado a partir da proposta aceita para "Aquisição de Notebooks para TI"	/orders/f0c156c2-2930-49e8-9a0e-ad9af7b63f1e	{"orderId":"f0c156c2-2930-49e8-9a0e-ad9af7b63f1e","proposalId":"prop-demo-002"}	f	2026-02-11 14:01:14.629416
2a8a8df5-2569-4d0f-a239-97e123942033	0dd6a192-48ba-421f-ada6-260526794109	0cc515ad-81a0-4139-a810-7926a1362e7d	proposal_accepted	Proposta aceita	Sua proposta PROP-001-FL para "Aquisição de Notebooks para TI" foi aceita	/proposals/prop-demo-002	{"proposalId":"prop-demo-002","requestId":"req-demo-001"}	f	2026-02-11 14:01:14.641427
d33021a1-1475-40c2-91ac-3a71e7888c79	0dd6a192-48ba-421f-ada6-260526794109	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	chat_message	Nova mensagem em Aquisição Notebooks TI	Comprador: Teste E2E chat zCiPIY	\N	{"channelId":1,"messageId":17,"requestId":"req-demo-001"}	f	2026-02-11 14:30:42.596364
2307989e-8c6c-429e-b047-4f36eaffad01	0dd6a192-48ba-421f-ada6-260526794109	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	chat_message	Nova mensagem em Aquisição Notebooks TI	Comprador: Teste E2E chat zCiPIY	\N	{"channelId":1,"messageId":17,"requestId":"req-demo-001"}	f	2026-02-11 14:30:42.603003
bf55e233-c56b-4aef-a3df-71a7c9a4311d	0dd6a192-48ba-421f-ada6-260526794109	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	chat_message	Nova mensagem em Aquisição Notebooks TI	Comprador: Mensagem de notificação E2E BDYybp	\N	{"channelId":1,"messageId":18,"requestId":"req-demo-001"}	f	2026-02-11 14:31:47.7726
cfb142ae-bd57-4c01-958e-bc7cf1fffa7b	0dd6a192-48ba-421f-ada6-260526794109	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	chat_message	Nova mensagem em Aquisição Notebooks TI	Comprador: Mensagem de notificação E2E BDYybp	\N	{"channelId":1,"messageId":18,"requestId":"req-demo-001"}	f	2026-02-11 14:31:47.776757
093233b1-7dc4-4beb-8e28-8af84327982f	f99cef50-e6e8-477f-8b92-964a9de1d705	285b4b65-9f46-40c1-a86e-ae2579b52aaf	order_created	Pedido Criado Automaticamente	Pedido PED-2026-0001 foi criado a partir da proposta aceita para "Aquisição de Notebooks para TI"	/orders/29e50a0a-944f-4a82-bb97-4396c3c178d0	{"orderId":"29e50a0a-944f-4a82-bb97-4396c3c178d0","proposalId":"63749248-9949-4162-87a6-6e9d9a8b05c7"}	f	2026-02-11 19:34:49.13772
ef70c8ab-15d6-447d-b34e-0e089b531c68	f99cef50-e6e8-477f-8b92-964a9de1d705	2eb3856e-18ac-45fa-aec6-48fae1350918	proposal_accepted	Proposta aceita	Sua proposta PROP-2026-idtwva para "Aquisição de Notebooks para TI" foi aceita	/proposals/63749248-9949-4162-87a6-6e9d9a8b05c7	{"proposalId":"63749248-9949-4162-87a6-6e9d9a8b05c7","requestId":"8f555df7-1a6b-432d-be54-47ef534a83d8"}	f	2026-02-11 19:34:49.147063
365267e8-4600-4162-b494-cb64a01d9d21	0dd6a192-48ba-421f-ada6-260526794109	\N	rfp_published	Nova RFP Publicada	A requisição "Teste Unicidade Código Alpha" foi publicada e está aberta para propostas	/requests/3258f1c1-44ce-4db5-9106-cc1b8b596fbb	{"requestId":"3258f1c1-44ce-4db5-9106-cc1b8b596fbb","code":"RFP-2026-502504"}	f	2026-02-12 21:25:27.919296
a95b4988-a9dd-43a5-b391-871a9f81e633	0dd6a192-48ba-421f-ada6-260526794109	supplier-complete-ty6GQCXS	new_opportunity	Nova Oportunidade Disponível	Uma nova RFP foi publicada: "Teste Unicidade Código Alpha"	/supplier/opportunities/3258f1c1-44ce-4db5-9106-cc1b8b596fbb	{"requestId":"3258f1c1-44ce-4db5-9106-cc1b8b596fbb","code":"RFP-2026-502504","type":"rfp"}	f	2026-02-12 21:25:27.944034
f272244f-bf5c-431b-8ff6-28a561c530f7	f99cef50-e6e8-477f-8b92-964a9de1d705	285b4b65-9f46-40c1-a86e-ae2579b52aaf	deadline_reminder	Prazo Aproximando	A requisição "Aquisição de Notebooks para TI" (RFP-2026-001) tem prazo em menos de 48 horas.	/requests/8f555df7-1a6b-432d-be54-47ef534a83d8	{"requestId":"8f555df7-1a6b-432d-be54-47ef534a83d8","code":"RFP-2026-001","deadline":"2026-02-15T00:00:00.000Z"}	f	2026-02-13 00:04:04.284384
\.


--
-- Data for Name: onboarding_progress; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.onboarding_progress (id, user_id, organization_id, role, tour_completed, tour_dismissed, tour_current_step, checklist_items, created_at, updated_at) FROM stdin;
7b6a175b-fcc4-4c5f-8290-f79862a1d78b	0cc515ad-81a0-4139-a810-7926a1362e7d	0dd6a192-48ba-421f-ada6-260526794109	representante_comercial	f	t	0	{}	2026-02-08 16:25:11.696252	2026-02-08 16:25:11.696252
288fc32a-b1f7-4013-a13a-814538cb6453	3e409916-9e6e-4258-9ac7-3570d2061eda	0dd6a192-48ba-421f-ada6-260526794109	admin	f	t	0	{}	2026-02-08 16:26:20.873456	2026-02-08 16:26:20.873456
be83050c-7113-465b-9714-857566f228c7	22903862-c700-411d-8942-8d81603e1b3c	0dd6a192-48ba-421f-ada6-260526794109	comprador	f	t	0	{"explore_catalog": true, "complete_profile": true}	2026-02-08 16:31:08.031243	2026-02-12 00:04:55.691
0dfcb98e-eef5-423f-b66b-6c92f8058536	1fb2a872-f975-447c-b028-9796f20cadb4	f99cef50-e6e8-477f-8b92-964a9de1d705	admin	f	t	0	{}	2026-02-12 01:59:51.124643	2026-02-12 01:59:51.124643
aa8cfae4-ae47-4057-b077-190bdd50449d	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	0dd6a192-48ba-421f-ada6-260526794109	requisitante	t	f	7	{}	2026-02-13 02:15:38.002346	2026-02-13 02:15:51.113
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_items (id, order_id, product_id, product_name, product_category, ncm_code, quantity, unit_price, total_price, icms_rate, ipi_rate, pis_rate, cofins_rate, created_at) FROM stdin;
oi-demo-001	order-demo-001	\N	Nobreak SMS Sinus 3000VA	Energia	85043100	5	7800.00	39000.00	12.00	5.00	1.65	7.60	2026-02-07 23:51:08.793478
oi-demo-002	order-demo-001	\N	Nobreak APC Back-UPS 1500VA	Energia	85043100	30	1100.00	33000.00	12.00	5.00	1.65	7.60	2026-02-07 23:51:08.793478
oi-demo-003	order-demo-001	\N	Estabilizador 2000VA	Energia	85043100	50	250.00	12500.00	12.00	5.00	1.65	7.60	2026-02-07 23:51:08.793478
oi-demo-004	order-demo-002	\N	Camisa Polo Masculina c/ Logo	Vestuário	61051000	100	75.00	7500.00	12.00	0.00	1.65	7.60	2026-02-07 23:51:08.793478
oi-demo-005	order-demo-002	\N	Camisa Polo Feminina c/ Logo	Vestuário	61061000	80	75.00	6000.00	12.00	0.00	1.65	7.60	2026-02-07 23:51:08.793478
oi-demo-006	order-demo-002	\N	Jaqueta Softshell Premium	Vestuário	62011200	50	220.00	11000.00	12.00	0.00	1.65	7.60	2026-02-07 23:51:08.793478
oi-demo-007	order-demo-003	\N	Papel Chamex A4 75g/m²	Papelaria	48025610	100	26.00	2600.00	12.00	5.00	1.65	7.60	2026-02-07 23:51:08.793478
oi-demo-008	order-demo-003	\N	Caneta Esferográfica Azul CX50	Papelaria	96081000	10	42.00	420.00	12.00	5.00	1.65	7.60	2026-02-07 23:51:08.793478
oi-demo-009	order-demo-003	\N	Toner HP 26A Original	Impressão	37079090	8	295.00	2360.00	12.00	5.00	1.65	7.60	2026-02-07 23:51:08.793478
oi-demo-010	order-demo-004	\N	Notebook Dell Latitude 5540	Hardware	84713012	5	4500.00	22500.00	12.00	5.00	1.65	7.60	2026-02-07 23:51:08.793478
8bc672dc-5c5b-4632-8373-93f8a3a02531	f0c156c2-2930-49e8-9a0e-ad9af7b63f1e	\N	Notebook Dell Latitude 5540	Hardware	84713012	30	3900.00	117000.00	\N	\N	\N	\N	2026-02-11 14:01:14.618906
87485697-cf87-4ef7-a3d7-a2c5e9e73216	f0c156c2-2930-49e8-9a0e-ad9af7b63f1e	\N	Notebook Lenovo ThinkPad E14	Hardware	84713012	20	3400.00	68000.00	\N	\N	\N	\N	2026-02-11 14:01:14.624372
deb7725a-683e-44f5-bffc-207237ce8f8e	f0c156c2-2930-49e8-9a0e-ad9af7b63f1e	\N	Docking Station USB-C	Periféricos	84716052	50	500.00	25000.00	\N	\N	\N	\N	2026-02-11 14:01:14.626738
5bcc8843-1b71-48a8-bc1e-605c90d7e817	29e50a0a-944f-4a82-bb97-4396c3c178d0	\N	Notebook Dell Latitude 5540	Hardware	\N	30	150.00	4500.00	\N	\N	\N	\N	2026-02-11 19:34:49.126326
ff069116-5f8d-4844-bf05-5ba7b6a733c7	29e50a0a-944f-4a82-bb97-4396c3c178d0	\N	Notebook Lenovo ThinkPad E14	Hardware	\N	20	200.00	4000.00	\N	\N	\N	\N	2026-02-11 19:34:49.134081
e4d9c054-d4b5-408f-8e64-de963a630b53	f578a4dc-f59d-4f50-9b58-6d194919b4cf	\N	Produto Com Contrato	\N	\N	1	500.00	500.00	\N	\N	\N	\N	2026-02-11 19:40:40.634615
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, organization_id, code, buyer_id, supplier_id, supplier_name, request_id, proposal_id, status, payment_status, payment_terms, subtotal, tax_amount, shipping_amount, total_amount, currency, delivery_address, delivery_date, notes, approved_by, approved_at, created_at, updated_at) FROM stdin;
order-demo-001	0dd6a192-48ba-421f-ada6-260526794109	PED-2026-001	22903862-c700-411d-8942-8d81603e1b3c	92435071-3eb8-4592-b237-e41732c395c5	Green Energy Soluções	req-demo-004	prop-demo-007	delivered	paid	30 dias faturamento	92500.00	24281.25	0.00	116781.25	BRL	São Paulo - SP, Matriz CPD	2026-02-15 00:00:00	Entrega e instalação realizada com sucesso	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	2025-12-24 10:00:00	2025-12-24 09:00:00	2026-02-15 14:00:00
order-demo-002	0dd6a192-48ba-421f-ada6-260526794109	PED-2025-015	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	fd8e4ccc-9da1-44df-9546-fadc8b00df01	Fast Logistics Transporte	req-demo-007	prop-demo-008	delivered	paid	30 dias	38500.00	8181.25	0.00	46681.25	BRL	Matriz São Paulo	2025-12-10 00:00:00	Uniformes entregues conforme aprovação da arte	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	2025-10-22 08:00:00	2025-10-22 09:00:00	2025-12-10 16:00:00
order-demo-003	0dd6a192-48ba-421f-ada6-260526794109	PED-2026-002	22903862-c700-411d-8942-8d81603e1b3c	ad553671-2f94-462a-8f56-a1996ab39a40	Office Supplies S/A	\N	\N	confirmed	pending	28 dias faturamento	8500.00	2232.50	0.00	10732.50	BRL	Todas as unidades	2026-02-20 00:00:00	Pedido via catálogo - entrega parcial	\N	\N	2026-01-25 10:00:00	2026-01-25 10:00:00
order-demo-004	0dd6a192-48ba-421f-ada6-260526794109	PED-2026-003	22903862-c700-411d-8942-8d81603e1b3c	83579061-e4b0-4f46-a05a-0521e1853e9c	Tech Solutions Brasil Ltda	\N	\N	pending	pending	30 dias	22500.00	5906.25	0.00	28406.25	BRL	São Paulo - SP	2026-03-01 00:00:00	Pedido direto do catálogo	\N	\N	2026-01-29 14:00:00	2026-01-29 14:00:00
f0c156c2-2930-49e8-9a0e-ad9af7b63f1e	0dd6a192-48ba-421f-ada6-260526794109	PED-2026-0003	22903862-c700-411d-8942-8d81603e1b3c	fd8e4ccc-9da1-44df-9546-fadc8b00df01	Fast Logistics Transporte	req-demo-001	prop-demo-002	pending	pending	\N	210000.00	0.00	0.00	210000.00	BRL	São Paulo - SP, Matriz	\N	\N	\N	\N	2026-02-11 14:01:14.615325	2026-02-11 14:01:14.615325
29e50a0a-944f-4a82-bb97-4396c3c178d0	f99cef50-e6e8-477f-8b92-964a9de1d705	PED-2026-0001	1fb2a872-f975-447c-b028-9796f20cadb4	01eba6f3-6d84-45ca-bb58-07730b88bd83	Empresa Teste E2E 1TgS	8f555df7-1a6b-432d-be54-47ef534a83d8	63749248-9949-4162-87a6-6e9d9a8b05c7	pending	pending	\N	8500.00	0.00	0.00	8500.00	BRL	São Paulo, SP - Matriz	\N	\N	\N	\N	2026-02-11 19:34:49.122153	2026-02-11 19:34:49.122153
f578a4dc-f59d-4f50-9b58-6d194919b4cf	f99cef50-e6e8-477f-8b92-964a9de1d705	PED-2026-0002	1fb2a872-f975-447c-b028-9796f20cadb4	\N	Fornecedor Teste	\N	\N	pending	pending	\N	500.00	0.00	0.00	500.00	BRL	\N	\N	Pedido criado via checkout direto com 1 item(s)	\N	\N	2026-02-11 19:40:40.626551	2026-02-11 19:40:40.626551
\.


--
-- Data for Name: organizations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.organizations (id, name, cnpj, address, created_at, session_timeout_minutes) FROM stdin;
f99cef50-e6e8-477f-8b92-964a9de1d705	Acme Corporation Brasil	12.345.678/0001-90	Av. Paulista, 1000 - São Paulo, SP	2026-01-18 13:44:39.096412	45
test-org-1	Test Organization	00000000000000	Rua Teste 1	2026-01-27 22:01:05.026745	30
test-budget-org-1aRp1m	Test Budget Org	\N	\N	2026-01-29 16:26:19.807905	30
bdash-org-X1NgLY	Test Dashboard Org	\N	\N	2026-01-29 16:29:46.894564	30
bdash-org-aXtKdc	Test Dashboard Org	\N	\N	2026-01-29 16:30:04.983712	30
bdash-org-5vHiE0	Test Dashboard Org	\N	\N	2026-01-29 16:30:17.874608	30
bdash-org-trgDH3	Test Dashboard Org	\N	\N	2026-01-29 16:30:32.989345	30
b053a120-f3ea-4e5f-8375-e9e8d2f1d811	Org Teste Auto	\N	\N	2026-02-11 00:09:53.020947	30
80a34518-dd35-4ba0-a969-fcdd2417b0bc	Fornecedora Auto LTDA	12.345.678/0001-90	\N	2026-02-11 00:10:49.093064	30
0dd6a192-48ba-421f-ada6-260526794109	Empresa Demo Ahlex	00.000.000/0001-00	\N	2026-01-27 14:19:41.047301	60
90fd0a27-80c9-48a0-a629-728c219ed77d	Empresa RF01 Teste	\N	\N	2026-02-11 02:22:38.919674	30
a61bea09-4dd5-41d9-8e40-58153bfa0a1b	Fornecedora RF02 LTDA	98.765.432/0001-10	\N	2026-02-11 02:23:23.189249	30
0766bd23-bbb6-4c32-83ab-ac9d6c1e6fad	Org RF01 I7xD	\N	\N	2026-02-11 02:24:31.88717	30
30d3feb7-07cb-4fa4-a823-2eb9e26d28f5	Fornecedora RF02 wCTH	11.222.333/0001-44	\N	2026-02-11 02:24:58.893887	30
c6b22758-f971-4c9c-8ab3-1344801c8fdd	UI Org Teste	\N	\N	2026-02-11 02:25:46.576074	30
\.


--
-- Data for Name: password_reset_tokens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.password_reset_tokens (id, user_id, token, expires_at, used_at, created_at) FROM stdin;
8f33a1b3-e12a-4bc7-a1fc-6f6fc01ee727	uid_SF07RKhE	68e813dce92e89079d52c79e17d7f49dd93758cc527a3c960ec3caefca1e08259fddeec78031c985b8faccdf8820948b	2026-02-11 01:07:44.898	\N	2026-02-11 00:07:44.899633
f57053f5-575c-4417-be06-9ac2a372a6be	8f3dbc28-2b95-4110-99be-5794ba37794a	128d7d1dc1a58992054389d2567f6bff3508d4270c863edc40f6ae8037c8485349b37aabb06a75270426cb7c7f68da03	2026-02-11 01:11:58.764	2026-02-11 00:12:16.267	2026-02-11 00:11:58.765062
ff51233a-eef5-483b-b0f5-506f0381fbf4	b6a82e9f-2413-4247-b33f-4085712fb6eb	6989720aa44a59a89c7c92e0e9b0b235bf1d2bcce3a6bcddfc8c11313797bf1f93f68d7b2fcbe81a197f807c5c10d1e7	2026-02-11 03:26:10.796	2026-02-11 02:26:11.488	2026-02-11 02:26:10.79891
\.


--
-- Data for Name: price_history; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.price_history (id, organization_id, ncm_code, item_name, unit_price, currency, company_id, proposal_id, recorded_at) FROM stdin;
1	0dd6a192-48ba-421f-ada6-260526794109	8471.30.19	Notebook Dell Latitude 5540	4800.0000	BRL	83579061-e4b0-4f46-a05a-0521e1853e9c	prop-demo-001	2025-03-15 10:00:00
2	0dd6a192-48ba-421f-ada6-260526794109	8471.30.19	Notebook Dell Latitude 5540	4650.0000	BRL	83579061-e4b0-4f46-a05a-0521e1853e9c	prop-demo-001	2025-06-20 10:00:00
3	0dd6a192-48ba-421f-ada6-260526794109	8471.30.19	Notebook Dell Latitude 5540	4500.0000	BRL	83579061-e4b0-4f46-a05a-0521e1853e9c	prop-demo-001	2025-09-10 10:00:00
4	0dd6a192-48ba-421f-ada6-260526794109	8471.30.19	Notebook Dell Latitude 5540	4200.0000	BRL	83579061-e4b0-4f46-a05a-0521e1853e9c	prop-demo-001	2026-01-12 14:30:00
5	0dd6a192-48ba-421f-ada6-260526794109	8471.30.19	Notebook Lenovo ThinkPad T14	4200.0000	BRL	fd8e4ccc-9da1-44df-9546-fadc8b00df01	prop-demo-002	2025-05-10 10:00:00
6	0dd6a192-48ba-421f-ada6-260526794109	8471.30.19	Notebook Lenovo ThinkPad T14	3900.0000	BRL	fd8e4ccc-9da1-44df-9546-fadc8b00df01	prop-demo-002	2025-08-15 10:00:00
7	0dd6a192-48ba-421f-ada6-260526794109	8471.30.19	Notebook Lenovo ThinkPad T14	3800.0000	BRL	fd8e4ccc-9da1-44df-9546-fadc8b00df01	prop-demo-002	2026-01-13 16:00:00
8	0dd6a192-48ba-421f-ada6-260526794109	4802.56.99	Papel Chamex A4 500 Folhas	32.0000	BRL	ad553671-2f94-462a-8f56-a1996ab39a40	prop-demo-003	2025-01-20 10:00:00
9	0dd6a192-48ba-421f-ada6-260526794109	4802.56.99	Papel Chamex A4 500 Folhas	29.5000	BRL	ad553671-2f94-462a-8f56-a1996ab39a40	prop-demo-003	2025-04-15 10:00:00
10	0dd6a192-48ba-421f-ada6-260526794109	4802.56.99	Papel Chamex A4 500 Folhas	27.0000	BRL	ad553671-2f94-462a-8f56-a1996ab39a40	prop-demo-003	2025-07-20 10:00:00
11	0dd6a192-48ba-421f-ada6-260526794109	4802.56.99	Papel Chamex A4 500 Folhas	25.0000	BRL	ad553671-2f94-462a-8f56-a1996ab39a40	prop-demo-003	2026-01-18 14:00:00
12	0dd6a192-48ba-421f-ada6-260526794109	9401.30.90	Cadeira Ergonômica Presidente	1600.0000	BRL	d26a5584-7056-494d-836d-39c4d7af8a04	prop-demo-004	2025-02-10 10:00:00
13	0dd6a192-48ba-421f-ada6-260526794109	9401.30.90	Cadeira Ergonômica Presidente	1500.0000	BRL	d26a5584-7056-494d-836d-39c4d7af8a04	prop-demo-004	2025-06-15 10:00:00
14	0dd6a192-48ba-421f-ada6-260526794109	9401.30.90	Cadeira Ergonômica Presidente	1380.0000	BRL	d26a5584-7056-494d-836d-39c4d7af8a04	prop-demo-004	2025-10-20 10:00:00
15	0dd6a192-48ba-421f-ada6-260526794109	9401.30.90	Cadeira Ergonômica Presidente	1350.0000	BRL	d26a5584-7056-494d-836d-39c4d7af8a04	prop-demo-004	2026-01-08 17:00:00
16	0dd6a192-48ba-421f-ada6-260526794109	8504.40.40	Nobreak SMS 1500VA	980.0000	BRL	92435071-3eb8-4592-b237-e41732c395c5	prop-demo-007	2025-04-10 10:00:00
17	0dd6a192-48ba-421f-ada6-260526794109	8504.40.40	Nobreak SMS 1500VA	920.0000	BRL	92435071-3eb8-4592-b237-e41732c395c5	prop-demo-007	2025-08-20 10:00:00
18	0dd6a192-48ba-421f-ada6-260526794109	8504.40.40	Nobreak SMS 1500VA	890.0000	BRL	92435071-3eb8-4592-b237-e41732c395c5	prop-demo-007	2025-12-20 14:00:00
19	0dd6a192-48ba-421f-ada6-260526794109	8528.52.20	Monitor LG 27" 4K UHD	2100.0000	BRL	83579061-e4b0-4f46-a05a-0521e1853e9c	prop-demo-006	2025-03-10 10:00:00
20	0dd6a192-48ba-421f-ada6-260526794109	8528.52.20	Monitor LG 27" 4K UHD	1950.0000	BRL	83579061-e4b0-4f46-a05a-0521e1853e9c	prop-demo-006	2025-07-15 10:00:00
21	0dd6a192-48ba-421f-ada6-260526794109	8528.52.20	Monitor LG 27" 4K UHD	1850.0000	BRL	83579061-e4b0-4f46-a05a-0521e1853e9c	prop-demo-006	2025-11-20 10:00:00
22	0dd6a192-48ba-421f-ada6-260526794109	8528.52.20	Monitor LG 27" 4K UHD	1750.0000	BRL	83579061-e4b0-4f46-a05a-0521e1853e9c	prop-demo-006	2026-01-12 14:30:00
\.


--
-- Data for Name: price_tiers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.price_tiers (id, organization_id, product_id, account_id, min_quantity, max_quantity, tier_price, discount_percent, is_active, created_at) FROM stdin;
73780474-7200-4b87-9bed-f7374ba97edd	0dd6a192-48ba-421f-ada6-260526794109	f1473ded-4abf-4560-8334-28948c817104	\N	1	5	4500.00	\N	t	2026-01-30 14:13:39.933885
4cdf8a4e-58f9-4ed5-887b-e04478ffe325	0dd6a192-48ba-421f-ada6-260526794109	f1473ded-4abf-4560-8334-28948c817104	\N	6	20	4200.00	6.67	t	2026-01-30 14:13:39.933885
70eb9317-57df-4ccb-b4ca-3fe387a4c888	0dd6a192-48ba-421f-ada6-260526794109	f1473ded-4abf-4560-8334-28948c817104	\N	21	50	3950.00	12.22	t	2026-01-30 14:13:39.933885
61ad5a35-5d34-444c-abba-2b506bab9ea3	0dd6a192-48ba-421f-ada6-260526794109	f1473ded-4abf-4560-8334-28948c817104	\N	51	\N	3700.00	17.78	t	2026-01-30 14:13:39.933885
d123306e-a390-4161-b6e5-246912d6dd28	0dd6a192-48ba-421f-ada6-260526794109	4f7687e4-cbe9-4c71-820c-4df730fdb98b	\N	1	10	28.50	\N	t	2026-01-30 14:13:39.933885
25aff4b9-427d-4c92-84b7-0d131d18395a	0dd6a192-48ba-421f-ada6-260526794109	4f7687e4-cbe9-4c71-820c-4df730fdb98b	\N	11	50	26.00	8.77	t	2026-01-30 14:13:39.933885
f03bcf39-628f-4101-88ed-ae42400d0357	0dd6a192-48ba-421f-ada6-260526794109	4f7687e4-cbe9-4c71-820c-4df730fdb98b	\N	51	100	24.00	15.79	t	2026-01-30 14:13:39.933885
575a086b-6bbd-4594-b3cd-7011bacaa0d4	0dd6a192-48ba-421f-ada6-260526794109	4f7687e4-cbe9-4c71-820c-4df730fdb98b	\N	101	\N	22.00	22.81	t	2026-01-30 14:13:39.933885
5369d180-09df-429f-a5f2-5afb827c0e49	0dd6a192-48ba-421f-ada6-260526794109	d0a339fb-b36c-4a05-b5c9-a77a4448e492	\N	1	5	1450.00	\N	t	2026-01-30 14:13:39.933885
96ff5cc7-72cb-4a95-a0c9-f515d893afcd	0dd6a192-48ba-421f-ada6-260526794109	d0a339fb-b36c-4a05-b5c9-a77a4448e492	\N	6	15	1350.00	6.90	t	2026-01-30 14:13:39.933885
ec80543c-2338-4b4d-a656-5739b7710f61	0dd6a192-48ba-421f-ada6-260526794109	d0a339fb-b36c-4a05-b5c9-a77a4448e492	\N	16	\N	1250.00	13.79	t	2026-01-30 14:13:39.933885
\.


--
-- Data for Name: product_catalog; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_catalog (id, organization_id, supplier_id, sku, name, description, category, subcategory, ncm_code, unit, base_price, market_price, currency, image_url, specifications, is_active, created_at, updated_at) FROM stdin;
f1473ded-4abf-4560-8334-28948c817104	0dd6a192-48ba-421f-ada6-260526794109	83579061-e4b0-4f46-a05a-0521e1853e9c	NB-DELL-5540	Notebook Dell Latitude 5540	Intel Core i7 13ª Gen, 16GB RAM, 512GB SSD, Tela 15.6"	Tecnologia	Notebooks	84713012	UN	4500.00	5200.00	BRL	\N	\N	t	2026-01-30 14:13:17.799497	2026-01-30 14:13:17.799497
cf180d8a-8973-47bc-ac3b-7dc7d6516f2f	0dd6a192-48ba-421f-ada6-260526794109	83579061-e4b0-4f46-a05a-0521e1853e9c	NB-LENOVO-T14	Notebook Lenovo ThinkPad T14	AMD Ryzen 7, 16GB RAM, 256GB SSD, Tela 14"	Tecnologia	Notebooks	84713012	UN	3800.00	4200.00	BRL	\N	\N	t	2026-01-30 14:13:17.799497	2026-01-30 14:13:17.799497
3ecd49f7-0daf-4a95-9c9d-55db14ce48b4	0dd6a192-48ba-421f-ada6-260526794109	83579061-e4b0-4f46-a05a-0521e1853e9c	MON-LG-27	Monitor LG 27" 4K UHD	Monitor IPS 27 polegadas, 4K UHD, HDR10, USB-C	Tecnologia	Monitores	85285210	UN	1850.00	2100.00	BRL	\N	\N	t	2026-01-30 14:13:17.799497	2026-01-30 14:13:17.799497
e42ec3c2-7d0f-4ce9-bef2-b917d4112288	0dd6a192-48ba-421f-ada6-260526794109	83579061-e4b0-4f46-a05a-0521e1853e9c	TEC-LOGITECH-MX	Teclado Logitech MX Keys	Teclado sem fio com retroiluminação inteligente	Tecnologia	Periféricos	84716052	UN	650.00	750.00	BRL	\N	\N	t	2026-01-30 14:13:17.799497	2026-01-30 14:13:17.799497
860e9052-3395-4df1-aad1-740e2ce5616a	0dd6a192-48ba-421f-ada6-260526794109	83579061-e4b0-4f46-a05a-0521e1853e9c	MOUSE-LOGITECH-MX	Mouse Logitech MX Master 3S	Mouse ergonômico sem fio, 8000 DPI	Tecnologia	Periféricos	84716052	UN	550.00	620.00	BRL	\N	\N	t	2026-01-30 14:13:17.799497	2026-01-30 14:13:17.799497
4f7687e4-cbe9-4c71-820c-4df730fdb98b	0dd6a192-48ba-421f-ada6-260526794109	ad553671-2f94-462a-8f56-a1996ab39a40	PAP-CHAMEX-A4	Papel Chamex A4 500 Folhas	Papel sulfite 75g/m², branco, pacote 500 folhas	Material de Escritório	Papelaria	48025610	PCT	28.50	32.00	BRL	\N	\N	t	2026-01-30 14:13:17.799497	2026-01-30 14:13:17.799497
61c8f610-9698-41f6-9d56-daf25177d7c7	0dd6a192-48ba-421f-ada6-260526794109	ad553671-2f94-462a-8f56-a1996ab39a40	CAN-BIC-AZUL	Caneta BIC Cristal Azul (Caixa 50un)	Caneta esferográfica azul, ponta média	Material de Escritório	Papelaria	96081000	CX	45.00	52.00	BRL	\N	\N	t	2026-01-30 14:13:17.799497	2026-01-30 14:13:17.799497
275e62c1-f956-4bd1-89bb-1657fd73beba	0dd6a192-48ba-421f-ada6-260526794109	ad553671-2f94-462a-8f56-a1996ab39a40	PAST-AZ	Pasta AZ Ofício	Pasta arquivo AZ tamanho ofício, lombada larga	Material de Escritório	Organização	48201000	UN	18.90	22.00	BRL	\N	\N	t	2026-01-30 14:13:17.799497	2026-01-30 14:13:17.799497
0d660de7-4d35-4bd2-b95f-d332c373bb0d	0dd6a192-48ba-421f-ada6-260526794109	ad553671-2f94-462a-8f56-a1996ab39a40	CLIPS-50MM	Clipes 50mm (Caixa 100un)	Clipes niquelados tamanho grande 50mm	Material de Escritório	Organização	83051000	CX	8.50	10.00	BRL	\N	\N	t	2026-01-30 14:13:17.799497	2026-01-30 14:13:17.799497
d0a339fb-b36c-4a05-b5c9-a77a4448e492	0dd6a192-48ba-421f-ada6-260526794109	d26a5584-7056-494d-836d-39c4d7af8a04	CAD-ERGO-PRO	Cadeira Ergonômica Presidente	Cadeira executiva com apoio lombar, braços reguláveis	Mobiliário	Cadeiras	94013000	UN	1450.00	1800.00	BRL	\N	\N	t	2026-01-30 14:13:17.799497	2026-01-30 14:13:17.799497
13cfd6a0-3bf7-4d5f-89fc-8b346bfc4413	0dd6a192-48ba-421f-ada6-260526794109	d26a5584-7056-494d-836d-39c4d7af8a04	MESA-L-160	Mesa em L 160x60cm	Mesa de trabalho em L com gavetas, tampo MDF	Mobiliário	Mesas	94033000	UN	890.00	1050.00	BRL	\N	\N	t	2026-01-30 14:13:17.799497	2026-01-30 14:13:17.799497
c5be5ced-16da-4c1d-8ad9-8bcfcbcf2dc7	0dd6a192-48ba-421f-ada6-260526794109	d26a5584-7056-494d-836d-39c4d7af8a04	ARM-ALTO	Armário Alto 2 Portas	Armário de escritório alto com chave, 4 prateleiras	Mobiliário	Armários	94034000	UN	620.00	750.00	BRL	\N	\N	t	2026-01-30 14:13:17.799497	2026-01-30 14:13:17.799497
e363e391-e105-4f7d-af6b-f68bba48f047	0dd6a192-48ba-421f-ada6-260526794109	92435071-3eb8-4592-b237-e41732c395c5	NOBREAK-SMS	Nobreak SMS 1500VA	Nobreak senoidal 1500VA, 8 tomadas, autonomia 30min	Energia	Nobreaks	85044099	UN	890.00	980.00	BRL	\N	\N	t	2026-01-30 14:13:17.799497	2026-01-30 14:13:17.799497
a2a691ce-a44b-4792-99fc-a4cd429a3c39	0dd6a192-48ba-421f-ada6-260526794109	92435071-3eb8-4592-b237-e41732c395c5	FILTRO-LINHA	Filtro de Linha 8 Tomadas	Filtro de linha com proteção contra surtos, 8 tomadas	Energia	Acessórios	85363000	UN	85.00	95.00	BRL	\N	\N	t	2026-01-30 14:13:17.799497	2026-01-30 14:13:17.799497
\.


--
-- Data for Name: projects; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.projects (id, organization_id, code, name, description, cost_center_id, department, budget_amount, spent_amount, start_date, end_date, status, created_at, updated_at) FROM stdin;
proj-TnJi61XX	test-budget-org-lib8lu	PROJ-Oa9f	ERP Implementation	Project for ERP rollout	cc-o74dVWM4	TI	50000.00	0.00	2026-01-01 00:00:00	2026-12-31 00:00:00	active	2026-01-29 16:17:49.734831	2026-01-29 16:17:49.734831
proj-001	f99cef50-e6e8-477f-8b92-964a9de1d705	PRJ-2026-001	Modernização Datacenter	Atualização completa do datacenter principal	5ee21a80-25f9-4f20-9588-83889d0b5c68	TI e Infraestrutura	200000.00	45000.00	2026-01-01 00:00:00	2026-06-30 00:00:00	active	2026-02-11 20:14:40.637977	2026-02-11 20:14:40.637977
proj-002	f99cef50-e6e8-477f-8b92-964a9de1d705	PRJ-2026-002	Renovação Notebooks	Substituição de notebooks para equipe de engenharia	5ee21a80-25f9-4f20-9588-83889d0b5c68	TI e Infraestrutura	300000.00	80000.00	2026-02-01 00:00:00	2026-04-30 00:00:00	active	2026-02-11 20:14:40.637977	2026-02-11 20:14:40.637977
proj-003	f99cef50-e6e8-477f-8b92-964a9de1d705	PRJ-2026-003	Campanha Digital Q1	Campanha de marketing digital primeiro trimestre	58560811-8594-4f38-85e0-2096ac8a4959	Marketing	80000.00	30000.00	2026-01-01 00:00:00	2026-03-31 00:00:00	active	2026-02-11 20:14:40.637977	2026-02-11 20:14:40.637977
proj-004	f99cef50-e6e8-477f-8b92-964a9de1d705	PRJ-2026-004	Treinamento Equipe 2026	Programa de capacitação anual	a23dc505-a58f-4c4b-936b-1f25ee92d110	Recursos Humanos	50000.00	10000.00	2026-01-01 00:00:00	2026-12-31 00:00:00	active	2026-02-11 20:14:40.637977	2026-02-11 20:14:40.637977
proj-005	f99cef50-e6e8-477f-8b92-964a9de1d705	PRJ-2025-010	ERP Legacy	Manutenção sistema ERP legado	5ee21a80-25f9-4f20-9588-83889d0b5c68	TI e Infraestrutura	100000.00	95000.00	2025-01-01 00:00:00	2025-12-31 00:00:00	completed	2026-02-11 20:14:40.637977	2026-02-11 20:14:40.637977
da0deca3-f019-4662-8247-381d6a21aa10	0dd6a192-48ba-421f-ada6-260526794109	PROJ-TI-001	Renovação Parque de TI	Substituição de notebooks e desktops corporativos	7360efbe-895c-4200-b215-0817880294e4	TI	250000.00	50000.00	2026-01-01 00:00:00	2026-06-30 00:00:00	active	2026-02-13 02:28:14.935508	2026-02-13 02:28:14.935508
8e6fab25-0fa7-4d25-95b8-1684a8e378ce	0dd6a192-48ba-421f-ada6-260526794109	PROJ-TI-002	Implantação ERP	Implementação do novo sistema ERP	7360efbe-895c-4200-b215-0817880294e4	TI	180000.00	30000.00	2026-02-01 00:00:00	2026-12-31 00:00:00	active	2026-02-13 02:28:14.935508	2026-02-13 02:28:14.935508
c2cd3ef4-fbad-4834-8a7d-c6829388ca6a	0dd6a192-48ba-421f-ada6-260526794109	PROJ-MKT-001	Campanha Marketing Q1	Campanha publicitária primeiro trimestre	1873d6d7-335d-48ec-8df6-8ea811b750a8	Marketing	120000.00	45000.00	2026-01-01 00:00:00	2026-03-31 00:00:00	active	2026-02-13 02:28:14.935508	2026-02-13 02:28:14.935508
712e79ac-e6d4-4d8f-82ab-a522b05c586a	0dd6a192-48ba-421f-ada6-260526794109	PROJ-RH-001	Programa de Treinamento	Capacitação da equipe em novas tecnologias	213130fc-6ff5-42af-a46e-c956e6eb8bb0	RH	80000.00	20000.00	2026-01-15 00:00:00	2026-07-31 00:00:00	active	2026-02-13 02:28:14.935508	2026-02-13 02:28:14.935508
65a2b36c-1f30-40b6-842b-89e6e7c82f84	0dd6a192-48ba-421f-ada6-260526794109	PROJ-OPS-001	Otimização Logística	Melhoria dos processos de supply chain	a3983a18-b50f-48b1-a2d3-c22a28fd1d30	Operações	150000.00	35000.00	2026-01-01 00:00:00	2026-09-30 00:00:00	active	2026-02-13 02:28:14.935508	2026-02-13 02:28:14.935508
\.


--
-- Data for Name: proposal_evaluations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.proposal_evaluations (id, proposal_id, evaluated_by_id, price_score, quality_score, delivery_score, technical_score, overall_score, price_weight, quality_weight, delivery_weight, technical_weight, notes, recommendation, created_at) FROM stdin;
pe-demo-001	prop-demo-004	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	9	8	7	8	8.15	30	25	20	15	Melhor custo-benefício. Montagem inclusa é diferencial.	approve	2026-01-15 14:00:00
pe-demo-002	prop-demo-004	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	8	9	7	9	8.25	30	25	20	15	Qualidade superior, garantia estendida.	approve	2026-01-16 10:00:00
pe-demo-003	prop-demo-005	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	7	7	6	7	6.85	30	25	20	15	Preço mais alto e frete FOB. Prazo razoável.	review	2026-01-15 15:00:00
pe-demo-004	prop-demo-006	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	5	9	8	9	7.30	30	25	20	15	Preço mais alto, mas qualidade premium. Considerar para itens críticos.	review	2026-01-15 16:00:00
pe-demo-005	prop-demo-007	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	9	9	8	9	8.85	30	25	20	15	Excelente proposta. Instalação e garantia inclusas. Aprovado.	approve	2025-12-23 10:00:00
\.


--
-- Data for Name: proposal_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.proposal_items (id, proposal_id, request_item_id, unit_price, quantity, brand_model, lead_time, notes, total_price, created_at, ncm_code, cfop_code, icms_rate, icms_amount, ipi_rate, ipi_amount, pis_rate, cofins_rate) FROM stdin;
1	985eb5a8-9a7a-4912-817e-5ba26ebefb31	4	1150.00	15	Mesa Executiva Premium L-Shape 1.80m	15 dias úteis	Garantia de 5 anos contra defeitos de fabricação	17250.00	2026-01-18 13:44:39.18726	9403.30.00	5102	12.00	2070.00	5.00	862.50	1.65	7.60
2	985eb5a8-9a7a-4912-817e-5ba26ebefb31	5	1890.00	10	Cadeira Presidente Ergonômica Premium	20 dias úteis	Inclui apoio lombar ajustável e braços 4D	18900.00	2026-01-20 17:08:37.440659	9401.30.10	5102	12.00	2268.00	5.00	945.00	1.65	7.60
3	prop-demo-001	7	4200.00	30	Dell Latitude 5540 i7	15 dias úteis	Com garantia on-site 3 anos	126000.00	2026-02-07 23:50:05.423596	84713012	6102	12.00	15120.00	5.00	6300.00	1.65	7.60
4	prop-demo-001	8	3500.00	20	Lenovo ThinkPad E14 Gen 5	10 dias úteis	Garantia depot 1 ano	70000.00	2026-02-07 23:50:05.423596	84713012	6102	12.00	8400.00	5.00	3500.00	1.65	7.60
5	prop-demo-001	9	580.00	50	Dell WD19S 130W	10 dias úteis	\N	29000.00	2026-02-07 23:50:05.423596	84716052	6102	12.00	3480.00	5.00	1450.00	1.65	7.60
6	prop-demo-002	7	3900.00	30	Dell Latitude 5540 i7	20 dias úteis	Garantia padrão 1 ano	117000.00	2026-02-07 23:50:05.423596	84713012	6102	12.00	14040.00	5.00	5850.00	1.65	7.60
7	prop-demo-002	8	3400.00	20	Lenovo ThinkPad E14 Gen 5	15 dias úteis	\N	68000.00	2026-02-07 23:50:05.423596	84713012	6102	12.00	8160.00	5.00	3400.00	1.65	7.60
8	prop-demo-002	9	500.00	50	Lenovo USB-C Mini Dock	15 dias úteis	\N	25000.00	2026-02-07 23:50:05.423596	84716052	6102	12.00	3000.00	5.00	1250.00	1.65	7.60
9	prop-demo-003	10	26.00	200	Chamex Office A4 75g	5 dias úteis	Entrega parcelada em 4 lotes	5200.00	2026-02-07 23:50:05.423596	48025610	5102	12.00	624.00	5.00	260.00	1.65	7.60
10	prop-demo-003	11	42.00	20	BIC Cristal c/50	5 dias úteis	\N	840.00	2026-02-07 23:50:05.423596	96081000	5102	12.00	100.80	5.00	42.00	1.65	7.60
11	prop-demo-003	12	295.00	15	HP CF226A Original	7 dias úteis	Original HP selado	4425.00	2026-02-07 23:50:05.423596	37079090	5102	12.00	531.00	5.00	221.25	1.65	7.60
12	prop-demo-003	13	32.00	30	Cis Metal 26/6	5 dias úteis	\N	960.00	2026-02-07 23:50:05.423596	82052000	5102	12.00	115.20	5.00	48.00	1.65	7.60
13	prop-demo-004	14	1350.00	40	Cavaletti Way Plus	25 dias corridos	Garantia 5 anos estrutura	54000.00	2026-02-07 23:50:05.423596	94013000	5102	12.00	6480.00	5.00	2700.00	1.65	7.60
14	prop-demo-004	15	820.00	40	Móveis Escritório L160	25 dias corridos	Montagem inclusa	32800.00	2026-02-07 23:50:05.423596	94033000	5102	12.00	3936.00	5.00	1640.00	1.65	7.60
15	prop-demo-004	16	580.00	20	Móveis Escritório Armário	25 dias corridos	\N	11600.00	2026-02-07 23:50:05.423596	94033000	5102	12.00	1392.00	5.00	580.00	1.65	7.60
16	prop-demo-004	17	350.00	40	Gaveteiro Slim	25 dias corridos	\N	14000.00	2026-02-07 23:50:05.423596	94033000	5102	12.00	1680.00	5.00	700.00	1.65	7.60
17	prop-demo-007	18	7800.00	5	SMS Sinus 3kVA Biv	10 dias úteis	Instalação e config. inclusa	39000.00	2026-02-07 23:50:05.423596	85043100	6102	12.00	4680.00	5.00	1950.00	1.65	7.60
18	prop-demo-007	19	1100.00	30	APC BX1500M-BR	7 dias úteis	Garantia 2 anos	33000.00	2026-02-07 23:50:05.423596	85043100	6102	12.00	3960.00	5.00	1650.00	1.65	7.60
19	prop-demo-007	20	250.00	50	SMS Revolution V 2kVA	7 dias úteis	\N	12500.00	2026-02-07 23:50:05.423596	85043100	6102	12.00	1500.00	5.00	625.00	1.65	7.60
20	prop-demo-008	24	75.00	100	Polo Piquet M/F c/ bordado	15 dias após arte	Inclui bordado logo	7500.00	2026-02-07 23:50:05.423596	61051000	5102	12.00	900.00	0.00	0.00	1.65	7.60
21	prop-demo-008	25	75.00	80	Polo Piquet Fem c/ bordado	15 dias após arte	Inclui bordado logo	6000.00	2026-02-07 23:50:05.423596	61061000	5102	12.00	720.00	0.00	0.00	1.65	7.60
22	prop-demo-008	26	220.00	50	Jaqueta Softshell Premium	20 dias após arte	Impermeável com logo	11000.00	2026-02-07 23:50:05.423596	62011200	5102	12.00	1320.00	0.00	0.00	1.65	7.60
23	63749248-9949-4162-87a6-6e9d9a8b05c7	1	150.00	30	Marca Teste	\N	\N	4500.00	2026-02-11 18:47:41.012997	\N	\N	0.00	0.00	0.00	0.00	0.00	0.00
24	63749248-9949-4162-87a6-6e9d9a8b05c7	2	200.00	20	Marca Teste 2	\N	\N	4000.00	2026-02-11 18:47:41.02245	\N	\N	0.00	0.00	0.00	0.00	0.00	0.00
\.


--
-- Data for Name: proposals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.proposals (id, request_id, company_id, submitted_by_id, code, currency, payment_terms, valid_until, freight_type, freight_cost, remarks, total_amount, status, created_at, submitted_at, total_icms, total_ipi, total_pis, total_cofins, total_with_taxes) FROM stdin;
985eb5a8-9a7a-4912-817e-5ba26ebefb31	f3e73d75-f1e6-404f-b037-779173a68c57	3d93baa1-3426-4d81-87cc-5bcb4d913045	\N	PROP-2026-001	BRL	30/60/90 Dias	2026-03-15 00:00:00	cif	850.00	Proposta inclui garantia estendida de 24 meses. Frete incluso para região metropolitana de SP. Produtos com certificação ISO 9001.	35500.00	submitted	2026-01-18 13:44:39.182492	2026-01-18 13:44:39.181	4260.00	1775.00	585.75	2698.00	44818.75
prop-demo-001	req-demo-001	83579061-e4b0-4f46-a05a-0521e1853e9c	0cc515ad-81a0-4139-a810-7926a1362e7d	PROP-001-TS	BRL	30 dias faturamento	2026-04-15 23:59:59	CIF	0.00	Incluímos garantia estendida de 3 anos em todos os equipamentos	207500.00	submitted	2026-01-12 10:00:00	2026-01-12 14:30:00	24900.00	10375.00	3423.75	15795.00	261993.75
prop-demo-003	req-demo-002	ad553671-2f94-462a-8f56-a1996ab39a40	0cc515ad-81a0-4139-a810-7926a1362e7d	PROP-002-OS	BRL	28 dias faturamento	2026-03-31 23:59:59	CIF	0.00	Entrega parcelada conforme necessidade	13500.00	submitted	2026-01-18 11:00:00	2026-01-18 15:00:00	1620.00	675.00	222.75	1026.00	17043.75
prop-demo-004	req-demo-003	d26a5584-7056-494d-836d-39c4d7af8a04	0cc515ad-81a0-4139-a810-7926a1362e7d	PROP-003-PF	BRL	30/60/90 dias	2026-03-20 23:59:59	CIF	0.00	Montagem inclusa. Garantia de 5 anos na estrutura metálica.	165000.00	submitted	2026-01-08 08:00:00	2026-01-08 17:00:00	19800.00	8250.00	2722.50	12540.00	208312.50
prop-demo-005	req-demo-003	fd8e4ccc-9da1-44df-9546-fadc8b00df01	0cc515ad-81a0-4139-a810-7926a1362e7d	PROP-003-FL	BRL	30 dias	2026-03-15 23:59:59	FOB	3500.00	Prazo de entrega: 20 dias corridos	172000.00	submitted	2026-01-09 10:00:00	2026-01-09 14:00:00	20640.00	8600.00	2838.00	13072.00	220650.00
prop-demo-006	req-demo-003	83579061-e4b0-4f46-a05a-0521e1853e9c	0cc515ad-81a0-4139-a810-7926a1362e7d	PROP-003-TS	BRL	30 dias faturamento	2026-03-25 23:59:59	CIF	0.00	Produtos de primeira linha. Montagem e instalação inclusas.	185000.00	submitted	2026-01-10 09:00:00	2026-01-10 11:00:00	22200.00	9250.00	3052.50	14060.00	233562.50
prop-demo-007	req-demo-004	92435071-3eb8-4592-b237-e41732c395c5	0cc515ad-81a0-4139-a810-7926a1362e7d	PROP-004-GE	BRL	30 dias faturamento	2026-03-10 23:59:59	CIF	0.00	Instalação e configuração inclusas. Garantia de 2 anos.	92500.00	accepted	2025-12-23 10:00:00	2025-12-23 16:00:00	11100.00	4625.00	1526.25	7030.00	116781.25
prop-demo-008	req-demo-007	fd8e4ccc-9da1-44df-9546-fadc8b00df01	0cc515ad-81a0-4139-a810-7926a1362e7d	PROP-007-FL	BRL	30 dias	2025-12-31 23:59:59	CIF	0.00	Prazo de produção: 15 dias após aprovação da arte	38500.00	accepted	2025-10-20 09:00:00	2025-10-20 14:00:00	4620.00	0.00	635.25	2926.00	46681.25
prop-demo-002	req-demo-001	fd8e4ccc-9da1-44df-9546-fadc8b00df01	0cc515ad-81a0-4139-a810-7926a1362e7d	PROP-001-FL	BRL	45 dias faturamento	2026-04-10 23:59:59	FOB	2500.00	Entrega em até 15 dias úteis após aprovação	195000.00	accepted	2026-01-13 09:00:00	2026-01-13 16:00:00	23400.00	9750.00	3217.50	14820.00	248687.50
63749248-9949-4162-87a6-6e9d9a8b05c7	8f555df7-1a6b-432d-be54-47ef534a83d8	01eba6f3-6d84-45ca-bb58-07730b88bd83	2eb3856e-18ac-45fa-aec6-48fae1350918	PROP-2026-idtwva	BRL	30dd	2026-12-31 00:00:00	cif	0.00	\N	8500.00	accepted	2026-02-11 18:47:40.967921	2026-02-11 18:47:40.983	0.00	0.00	0.00	0.00	\N
\.


--
-- Data for Name: questionnaire_questions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.questionnaire_questions (id, template_id, text, description, type, options, weight, required, order_index, min_value, max_value, created_at) FROM stdin;
a8991ab1-3842-4873-8116-1da57cbcfe66	ef6c8d03-f2e6-4369-949f-e2d4914e972d	Pergunta 1	Primeira pergunta	text	\N	1	t	0	\N	\N	2026-01-24 19:52:11.430422
99690866-ea6f-4550-8f09-1dba3d1e0b1d	ef6c8d03-f2e6-4369-949f-e2d4914e972d	Pergunta 2		multiple_choice	[{"value":"opt_1769284346923","label":"Opção 1"},{"value":"opt_1769284352495","label":"Opção 2"}]	1	t	1	\N	\N	2026-01-24 19:52:38.801262
4f6b506d-a05c-4732-83b7-dce4973db9b5	qt-demo-001	A empresa possui certificação ISO 9001?	Sistema de gestão da qualidade	boolean	\N	15	t	1	\N	\N	2026-02-07 23:53:44.663099
d7a5bf82-c337-4021-88f9-3e162d4dca2f	qt-demo-001	Há quanto tempo a empresa atua no mercado?	Tempo de experiência no segmento	single_choice	["Menos de 1 ano", "1 a 3 anos", "3 a 5 anos", "5 a 10 anos", "Mais de 10 anos"]	10	t	2	\N	\N	2026-02-07 23:53:44.663099
eb1b133f-b5de-479a-a3c2-f0e2232d2132	qt-demo-001	Qual o faturamento anual aproximado?	Faixa de faturamento	single_choice	["Até R$1 milhão", "R$1 a R$5 milhões", "R$5 a R$20 milhões", "R$20 a R$100 milhões", "Acima de R$100 milhões"]	10	t	3	\N	\N	2026-02-07 23:53:44.663099
0e38e101-3a77-4a5f-8883-f990b3fa5d67	qt-demo-001	Número de funcionários	Porte da empresa	number	\N	5	t	4	\N	\N	2026-02-07 23:53:44.663099
b407467c-cb00-4938-bb84-afc3dc5d47b3	qt-demo-001	Descreva suas principais referências comerciais	Clientes e projetos relevantes	text	\N	15	t	5	\N	\N	2026-02-07 23:53:44.663099
7d37b56d-2639-4440-8f3f-0a2181d176fe	qt-demo-001	Prazo médio de entrega (em dias)	Capacidade de atendimento	number	\N	10	t	6	\N	\N	2026-02-07 23:53:44.663099
24a89b59-0b5b-4e47-837c-b4f9a951e78e	qt-demo-001	A empresa possui seguro de responsabilidade civil?	Cobertura de riscos	boolean	\N	10	t	7	\N	\N	2026-02-07 23:53:44.663099
fe48db65-f792-4dd7-8841-cb31699e939e	qt-demo-001	Quais formas de pagamento são aceitas?	Flexibilidade financeira	multiple_choice	["Boleto", "Cartão de crédito", "Transferência bancária", "PIX", "Faturamento 30/60/90 dias"]	5	t	8	\N	\N	2026-02-07 23:53:44.663099
1ae72361-79bb-4a3f-a4c6-92f5f366adef	qt-demo-002	A empresa possui parceria/certificação com os fabricantes?	Nível de parceria com fabricantes	single_choice	["Não possui", "Registered Partner", "Silver Partner", "Gold Partner", "Platinum Partner"]	20	t	1	\N	\N	2026-02-07 23:53:44.663099
812172df-c3ce-4272-8c34-d81b42b7ee2e	qt-demo-002	Possui equipe técnica certificada?	Profissionais com certificações oficiais	boolean	\N	15	t	2	\N	\N	2026-02-07 23:53:44.663099
b7c9e56a-cd1e-47f1-a38f-479f62f11f46	qt-demo-002	Qual o SLA de atendimento para suporte técnico?	Tempo de resposta	single_choice	["Sem SLA definido", "24 horas", "8 horas", "4 horas", "2 horas"]	20	t	3	\N	\N	2026-02-07 23:53:44.663099
88d6e349-326d-4921-a387-9d4d0330bc34	qt-demo-002	Descreva a infraestrutura de suporte disponível	Capacidade de suporte pós-venda	text	\N	15	t	4	\N	\N	2026-02-07 23:53:44.663099
af923b59-7fb7-45d9-85da-7330bc0f2699	qt-demo-002	Possui estoque local dos principais produtos?	Disponibilidade imediata	boolean	\N	15	t	5	\N	\N	2026-02-07 23:53:44.663099
2109bcfe-9ce6-404f-9953-bf35f026f2b3	qt-demo-002	Quais certificações de segurança da informação a empresa possui?	Segurança e conformidade	multiple_choice	["ISO 27001", "SOC 2", "PCI DSS", "LGPD Compliance", "Nenhuma"]	15	t	6	\N	\N	2026-02-07 23:53:44.663099
25bbcfd9-6c6f-4bd4-9f43-d6fa7374db2e	qt-demo-003	A empresa possui programa de compliance ativo?	Programa formal de conformidade	boolean	\N	20	t	1	\N	\N	2026-02-07 23:53:44.663099
bbb0cf13-b033-487d-aa75-c24f1679c382	qt-demo-003	Possui código de ética e conduta?	Documentação ética	boolean	\N	15	t	2	\N	\N	2026-02-07 23:53:44.663099
b9244906-95b1-4c7e-9a0f-6ac2dc80dbd4	qt-demo-003	Utiliza práticas de sustentabilidade ambiental?	Responsabilidade ambiental	single_choice	["Não", "Em implementação", "Parcialmente", "Sim, certificada"]	15	t	3	\N	\N	2026-02-07 23:53:44.663099
2f6b866c-fb8c-47f2-9db0-b7ce7c705bf4	qt-demo-003	A empresa já sofreu sanções administrativas nos últimos 5 anos?	Histórico regulatório	boolean	\N	20	t	4	\N	\N	2026-02-07 23:53:44.663099
735ba3a5-9a55-4ce4-b1a4-35cec8d7607f	qt-demo-003	Possui política de diversidade e inclusão?	Responsabilidade social	boolean	\N	10	t	5	\N	\N	2026-02-07 23:53:44.663099
ae1a6ec9-5733-4031-be6f-274fa64a350a	qt-demo-003	Descreva as iniciativas de responsabilidade social da empresa	Ações sociais e comunitárias	text	\N	10	t	6	\N	\N	2026-02-07 23:53:44.663099
17a8fe71-fdaa-4a0e-b00f-8f90206d7f23	qt-demo-003	A empresa cumpre todas as normas trabalhistas e previdenciárias?	Conformidade trabalhista	boolean	\N	10	t	7	\N	\N	2026-02-07 23:53:44.663099
f4ba1d9e-b1bc-4a4f-9494-9bbc22664830	5e7f0aab-db4d-423f-9773-bd4d13e4be09	Qual é a certificação ISO da empresa?		text	\N	1	t	0	\N	\N	2026-02-11 02:41:22.233265
\.


--
-- Data for Name: questionnaire_responses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.questionnaire_responses (id, assignment_id, question_id, answer_text, answer_number, answer_boolean, answer_option_ids, file_reference, score, reviewer_comments, created_at, updated_at) FROM stdin;
964ef7ed-01c0-4bfe-b72e-cc2078d094ab	sqa-demo-001	4f6b506d-a05c-4732-83b7-dce4973db9b5	\N	\N	t	\N	\N	15	Certificação válida até 2027	2026-02-07 23:54:42.091084	2026-02-07 23:54:42.091084
36a0ad40-2335-495b-94f0-7db732e72ade	sqa-demo-001	d7a5bf82-c337-4021-88f9-3e162d4dca2f	Mais de 10 anos	\N	\N	["Mais de 10 anos"]	\N	10	\N	2026-02-07 23:54:42.091084	2026-02-07 23:54:42.091084
01c42d45-ef73-4d8c-96de-e389d5e565c7	sqa-demo-001	eb1b133f-b5de-479a-a3c2-f0e2232d2132	R$20 a R$100 milhões	\N	\N	["R$20 a R$100 milhões"]	\N	8	\N	2026-02-07 23:54:42.091084	2026-02-07 23:54:42.091084
be4497ce-2a02-4475-a5ad-93bec200915a	sqa-demo-001	0e38e101-3a77-4a5f-8883-f990b3fa5d67	\N	350.00	\N	\N	\N	5	\N	2026-02-07 23:54:42.091084	2026-02-07 23:54:42.091084
3942c8aa-6da9-4144-a498-4f544f6ffb5f	sqa-demo-001	b407467c-cb00-4938-bb84-afc3dc5d47b3	Principais clientes: Petrobras, Vale, Embraer, Itaú. Mais de 500 projetos entregues.	\N	\N	\N	\N	12	Referências de alta qualidade	2026-02-07 23:54:42.091084	2026-02-07 23:54:42.091084
b5fa3bc4-efc0-4569-8571-83a057bf655f	sqa-demo-001	7d37b56d-2639-4440-8f3f-0a2181d176fe	\N	7.00	\N	\N	\N	8	Bom prazo	2026-02-07 23:54:42.091084	2026-02-07 23:54:42.091084
22549f0b-72e3-4865-8fcc-3c3087577444	sqa-demo-001	24a89b59-0b5b-4e47-837c-b4f9a951e78e	\N	\N	t	\N	\N	10	\N	2026-02-07 23:54:42.091084	2026-02-07 23:54:42.091084
937a2011-63fb-408b-9b3f-54f097d255c2	sqa-demo-001	fe48db65-f792-4dd7-8841-cb31699e939e	\N	\N	\N	["Boleto", "Transferência bancária", "PIX", "Faturamento 30/60/90 dias"]	\N	4	\N	2026-02-07 23:54:42.091084	2026-02-07 23:54:42.091084
\.


--
-- Data for Name: questionnaire_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.questionnaire_templates (id, organization_id, name, description, category, status, created_by_id, created_at, updated_at) FROM stdin;
ef6c8d03-f2e6-4369-949f-e2d4914e972d	f99cef50-e6e8-477f-8b92-964a9de1d705	Questionario 01	Primeiro quesrionario	general	draft	c1424c27-d761-4afa-a63b-667b1721ec03	2026-01-24 19:51:36.323197	2026-01-24 19:51:36.323197
qt-demo-001	0dd6a192-48ba-421f-ada6-260526794109	Qualificação Geral de Fornecedores	Questionário padrão para avaliação inicial de novos fornecedores	general	active	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-06-01 08:00:00	2026-02-07 23:53:20.368107
qt-demo-002	0dd6a192-48ba-421f-ada6-260526794109	Qualificação Técnica - TI	Avaliação técnica para fornecedores de tecnologia da informação	technical	active	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-06-15 10:00:00	2026-02-07 23:53:20.368107
qt-demo-003	0dd6a192-48ba-421f-ada6-260526794109	Compliance e Sustentabilidade	Avaliação de conformidade legal e práticas sustentáveis	compliance	active	3e409916-9e6e-4258-9ac7-3570d2061eda	2025-07-01 08:00:00	2026-02-07 23:53:20.368107
5e7f0aab-db4d-423f-9773-bd4d13e4be09	0dd6a192-48ba-421f-ada6-260526794109	Questionário E2E Test Yj-8	Teste automatizado de qualificação	general	draft	3e409916-9e6e-4258-9ac7-3570d2061eda	2026-02-11 02:40:53.131072	2026-02-11 02:40:53.131072
\.


--
-- Data for Name: request_attachments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.request_attachments (id, request_id, file_name, file_size, mime_type, storage_path, uploaded_by, created_at) FROM stdin;
\.


--
-- Data for Name: request_evaluation_config; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.request_evaluation_config (id, request_id, template_id, custom_criteria, created_at) FROM stdin;
37705412-0810-4718-9e3c-e3694cfcb196	req-demo-001	ect-demo-002	\N	2026-01-10 09:30:00
a41ba202-edb6-4191-be7b-47b34be1f20a	req-demo-002	ect-demo-003	\N	2026-01-15 10:30:00
efe304cb-e4ef-445e-bf18-ef287aa7f323	req-demo-003	ect-demo-001	{"weight_quality": 40, "weight_price": 30, "weight_delivery": 20, "weight_sustainability": 10}	2026-01-05 08:30:00
29d8cb88-bac6-4262-ac07-c3c9d4cebd39	req-demo-004	ect-demo-002	\N	2025-12-18 14:00:00
89f79e32-110c-4f66-a099-429c88b3694d	req-demo-005	\N	{"weight_price": 25, "weight_experience": 30, "weight_references": 20, "weight_proposal_quality": 15, "weight_response_time": 10}	2025-11-10 09:00:00
c0fc029d-3d10-4c54-881d-867636fdffed	req-demo-006	ect-demo-003	\N	2026-01-20 11:30:00
\.


--
-- Data for Name: request_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.request_items (id, request_id, name, description, category, quantity, unit, target_price, specifications, created_at, ncm_code) FROM stdin;
1	8f555df7-1a6b-432d-be54-47ef534a83d8	Notebook Dell Latitude 5540	Intel Core i7 13ª Gen, 16GB RAM, 512GB SSD, Tela 15.6"	Hardware	30	Unidade	4500.00	{"processor":"Intel Core i7-1355U","ram":"16GB DDR4","storage":"512GB SSD NVMe","display":"15.6\\" Full HD","os":"Windows 11 Pro"}	2026-01-18 13:44:39.15765	\N
2	8f555df7-1a6b-432d-be54-47ef534a83d8	Notebook Lenovo ThinkPad E14	Intel Core i5 13ª Gen, 16GB RAM, 256GB SSD, Tela 14"	Hardware	20	Unidade	3800.00	{"processor":"Intel Core i5-1335U","ram":"16GB DDR4","storage":"256GB SSD NVMe","display":"14\\" Full HD","os":"Windows 11 Pro"}	2026-01-18 13:44:39.15765	\N
3	8cc55782-6639-4f5d-9cea-daea1bf0c3fd	Gestão de Redes Sociais	Pacote mensal incluindo criação de conteúdo e gestão de 3 redes	Serviços	12	Mês	8000.00	\N	2026-01-18 13:44:39.167637	\N
4	f3e73d75-f1e6-404f-b037-779173a68c57	Mesa de Escritório L	Mesa em formato L, 1.60m x 1.40m, com gaveteiro	Mobiliário	15	Unidade	1200.00	\N	2026-01-18 13:44:39.177093	\N
5	f3e73d75-f1e6-404f-b037-779173a68c57	Cadeira Ergonômica	Cadeira presidente com apoio lombar e regulagem de altura	Mobiliário	20	Unidade	800.00	\N	2026-01-18 13:44:39.177093	\N
6	fbde9b08-54cf-4a79-8e07-5c06f9d55612	Notebook Dell com Processador Intel i7	Notebook Dell com processador Intel i7, 16GB de RAM, SSD de 512GB, tela de 15.6 polegadas, sistema operacional Windows 10 Pro.	Informática	5	Unidade	6000.00	{"processador":"Intel i7","memoriaRAM":"16GB","armazenamento":"SSD 512GB","tela":"15.6 polegadas","sistemaOperacional":"Windows 10 Pro"}	2026-01-20 22:40:21.327209	8471.30.19
7	req-demo-001	Notebook Dell Latitude 5540	Intel Core i7-1365U, 16GB DDR5, 512GB SSD, Tela 15.6" FHD	Hardware	30	UN	4500.00	\N	2026-02-07 23:48:51.981132	84713012
8	req-demo-001	Notebook Lenovo ThinkPad E14	AMD Ryzen 7 7730U, 16GB DDR4, 256GB SSD, Tela 14" FHD	Hardware	20	UN	3800.00	\N	2026-02-07 23:48:51.981132	84713012
9	req-demo-001	Docking Station USB-C	Dock universal com HDMI, DisplayPort, USB 3.0, RJ45	Periféricos	50	UN	650.00	\N	2026-02-07 23:48:51.981132	84716052
10	req-demo-002	Papel Chamex A4 75g/m²	Resma 500 folhas, branco	Papelaria	200	RSM	28.50	\N	2026-02-07 23:48:51.981132	48025610
11	req-demo-002	Caneta Esferográfica Azul	Caixa com 50 unidades BIC Cristal	Papelaria	20	CX	45.00	\N	2026-02-07 23:48:51.981132	96081000
12	req-demo-002	Toner HP 26A Original	Cartucho toner preto CF226A para HP LaserJet Pro	Impressão	15	UN	320.00	\N	2026-02-07 23:48:51.981132	37079090
13	req-demo-002	Grampeador Metal 26/6	Grampeador de mesa capacidade 25 folhas	Escritório	30	UN	35.00	\N	2026-02-07 23:48:51.981132	82052000
14	req-demo-003	Cadeira Presidente Ergonômica	Cadeira executiva com apoio lombar, braços reguláveis, base giratória	Cadeiras	40	UN	1450.00	\N	2026-02-07 23:48:51.981132	94013000
15	req-demo-003	Mesa em L 160x60cm	Mesa de trabalho com tampo MDP 25mm, pés em aço, gavetas	Mesas	40	UN	890.00	\N	2026-02-07 23:48:51.981132	94033000
16	req-demo-003	Armário Alto 2 Portas	Armário em MDP com prateleiras reguláveis, 180x80x45cm	Armários	20	UN	650.00	\N	2026-02-07 23:48:51.981132	94033000
17	req-demo-003	Gaveteiro Volante 3 Gavetas	Gaveteiro com rodízios, chave, estrutura em aço	Mesas	40	UN	380.00	\N	2026-02-07 23:48:51.981132	94033000
18	req-demo-004	Nobreak SMS Sinus 3000VA	Online dupla conversão, bivolt, senoidal puro	Energia	5	UN	8500.00	\N	2026-02-07 23:48:51.981132	85043100
19	req-demo-004	Nobreak APC Back-UPS 1500VA	Linha interativa, 8 tomadas, USB	Energia	30	UN	1200.00	\N	2026-02-07 23:48:51.981132	85043100
20	req-demo-004	Estabilizador 2000VA	Bivolt automático com 4 tomadas	Energia	50	UN	280.00	\N	2026-02-07 23:48:51.981132	85043100
21	req-demo-006	Microsoft 365 E3 (anual)	Licença por usuário, inclui Office, Teams, OneDrive	Software	200	LIC	1200.00	\N	2026-02-07 23:48:51.981132	85234919
22	req-demo-006	Créditos Azure (mensal)	Créditos para serviços cloud Microsoft Azure	Cloud	12	MÊS	5000.00	\N	2026-02-07 23:48:51.981132	85234919
23	req-demo-006	Microsoft Power BI Pro	Licença Power BI Pro por usuário/ano	Software	30	LIC	600.00	\N	2026-02-07 23:48:51.981132	85234919
24	req-demo-007	Camisa Polo Masculina	Polo corporativa com logo bordado, algodão/poliéster	Vestuário	100	UN	85.00	\N	2026-02-07 23:48:51.981132	61051000
25	req-demo-007	Camisa Polo Feminina	Polo corporativa com logo bordado, algodão/poliéster	Vestuário	80	UN	85.00	\N	2026-02-07 23:48:51.981132	61061000
26	req-demo-007	Jaqueta Softshell	Jaqueta corporativa impermeável com logo	Vestuário	50	UN	250.00	\N	2026-02-07 23:48:51.981132	62011200
27	999849e7-532c-4dca-b8c5-1ec3e6c0e6ad	Monitor Dell 27pol	Monitor LED Full HD	\N	3	unidade	\N	\N	2026-02-08 13:21:37.847452	\N
28	999849e7-532c-4dca-b8c5-1ec3e6c0e6ad	Teclado Mecânico	Teclado switch blue	\N	5	unidade	\N	\N	2026-02-08 13:21:37.852061	\N
29	21b929db-9838-4d76-a941-98fc0361e83c	Item orçamento	Teste orçamento por centro de custo	Geral	1	Unidade	\N	\N	2026-02-08 17:04:52.240602	\N
30	d47ddc15-f65f-41fb-a004-f917c06a5e23	Notebook Workstation i9 32GB RAM	Aquisição de 50 unidades de notebooks de alta performance para atender a expansão do time de engenharia, com garantia on-site de 36 meses.Preciso de 10 notebooks Dell Latitude para o departamento de TI, com processador i7, 16GB RAM e SSD 512GB. Entrega em São Paulo em 30 dias.	Geral	1	Unidade	\N	\N	2026-02-11 12:01:50.818154	\N
31	4ff8e9ad-ff73-4f25-bbd7-7d2457afb15f	Notebook Dell Latitude 5540	\N	Hardware TI	3	Unidade	5890.00	\N	2026-02-11 18:55:15.316196	8471.30.19
32	4ff8e9ad-ff73-4f25-bbd7-7d2457afb15f	Monitor LG 27" 4K	\N	Hardware TI	5	Unidade	2150.00	\N	2026-02-11 18:55:15.32405	8528.52.20
33	req-closed-001	Papel A4 Sulfite	Resma de papel A4 75g/m2 - 500 folhas	Material de Escritório	50	Resma	\N	\N	2026-02-11 20:28:21.23247	\N
34	req-closed-001	Caneta Esferográfica Azul	Caneta esferográfica ponta média azul	Material de Escritório	200	Unidade	\N	\N	2026-02-11 20:28:21.23247	\N
35	req-closed-001	Toner HP 80A	Cartucho de toner HP CF280A original	Suprimentos de Impressão	10	Unidade	\N	\N	2026-02-11 20:28:21.23247	\N
36	c580b7f1-6f38-468e-ada5-1291b11d43dc	Mesa de Escritório L	Mesa em formato L, 1.60m x 1.40m, com gaveteiro	Mobiliário	15	Unidade	\N	\N	2026-02-11 20:36:19.602095	\N
37	c580b7f1-6f38-468e-ada5-1291b11d43dc	Cadeira Ergonômica	Cadeira presidente com apoio lombar e regulagem de altura	Mobiliário	20	Unidade	\N	\N	2026-02-11 20:36:19.605338	\N
38	686de400-3917-4ad8-8efa-6c9c27e3d52d	Notebook Dell Latitude 5540	Intel Core i7 13ª Gen, 16GB RAM, 512GB SSD, Tela 15.6"	Hardware	30	Unidade	\N	{"details":"{\\"processor\\":\\"Intel Core i7-1355U\\",\\"ram\\":\\"16GB DDR4\\",\\"storage\\":\\"512GB SSD NVMe\\",\\"display\\":\\"15.6\\\\\\" Full HD\\",\\"os\\":\\"Windows 11 Pro\\"}"}	2026-02-11 20:37:33.365107	\N
39	686de400-3917-4ad8-8efa-6c9c27e3d52d	Notebook Lenovo ThinkPad E14	Intel Core i5 13ª Gen, 16GB RAM, 256GB SSD, Tela 14"	Hardware	20	Unidade	\N	{"details":"{\\"processor\\":\\"Intel Core i5-1335U\\",\\"ram\\":\\"16GB DDR4\\",\\"storage\\":\\"256GB SSD NVMe\\",\\"display\\":\\"14\\\\\\" Full HD\\",\\"os\\":\\"Windows 11 Pro\\"}"}	2026-02-11 20:37:33.368062	\N
40	e6ff2aef-bb14-497d-adf4-fc9ed0f7204e	Papel A4	Resma papel sulfite	Escritório	10	pacote	\N	{"details":"75g/m²"}	2026-02-11 21:11:11.874461	4802.56.10
41	e6ff2aef-bb14-497d-adf4-fc9ed0f7204e	Monitor 24pol	Monitor Full HD	TI	3	unidade	\N	{"details":"LED IPS"}	2026-02-11 21:11:11.87835	8528.52.20
42	25dd25ba-2be9-4821-9ca0-ed20511e2836	Papel A4	Resma papel sulfite	Escritório	10	pacote	\N	{"details":"75g"}	2026-02-11 21:15:01.660614	4802.56.10
43	25dd25ba-2be9-4821-9ca0-ed20511e2836	Monitor 24pol	Monitor Full HD	TI	3	unidade	\N	{"details":"LED"}	2026-02-11 21:15:01.666788	8528.52.20
44	4749ea92-90a2-4ca3-988a-f7bcb080c5b7	Papel A4	Resma papel sulfite	Escritório	10	pacote	\N	{"details":"75g"}	2026-02-11 21:18:50.878496	4802.56.10
45	4749ea92-90a2-4ca3-988a-f7bcb080c5b7	Monitor 24pol	Monitor Full HD	TI	3	unidade	\N	{"details":"LED"}	2026-02-11 21:18:50.882	8528.52.20
46	96a9841e-b383-4c09-a887-eb027b8fa532	Papel A4	Resma	Escritório	10	pacote	\N	{"details":"75g"}	2026-02-11 21:22:57.455639	4802.56.10
47	96a9841e-b383-4c09-a887-eb027b8fa532	Monitor	Monitor HD	TI	3	unidade	\N	{"details":"LED"}	2026-02-11 21:22:57.459302	8528.52.20
48	925d19db-8865-45c3-a2ab-01ed9b9c0918	Mesa de Escritório L	Mesa em formato L, 1.60m x 1.40m, com gaveteiro	Mobiliário	15	Unidade	1200.00	\N	2026-02-11 21:24:07.482158	\N
49	925d19db-8865-45c3-a2ab-01ed9b9c0918	Cadeira Ergonômica	Cadeira presidente com apoio lombar e regulagem de altura	Mobiliário	20	Unidade	800.00	\N	2026-02-11 21:24:07.48635	\N
\.


--
-- Data for Name: request_template_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.request_template_items (id, template_id, name, description, category, ncm_code, unit, default_quantity, specifications, sort_order, created_at) FROM stdin;
64be672b-f9ec-4892-ac2d-55f0a155e12d	e334a332-c86c-4bdb-94cc-d7af24f78b51	Notebook Dell Latitude 5540	Intel Core i7, 16GB RAM, 512GB SSD	Hardware	84713012	UN	30	\N	0	2026-01-30 14:16:49.704508
9b0ddfde-f655-49b2-ae97-9db9bb395472	e334a332-c86c-4bdb-94cc-d7af24f78b51	Monitor LG 27" 4K	Monitor IPS 27 polegadas 4K UHD	Hardware	85285210	UN	30	\N	0	2026-01-30 14:16:49.704508
a37d1516-2728-4d5e-af62-f74d87bc4bb6	e334a332-c86c-4bdb-94cc-d7af24f78b51	Teclado + Mouse Logitech	Kit teclado e mouse sem fio	Periféricos	84716052	KIT	30	\N	0	2026-01-30 14:16:49.704508
f90cecd3-c5d7-4b57-bc02-75a72074197e	add468f2-876f-4e3b-989e-834d4f33a6b6	Papel Chamex A4	Pacote 500 folhas 75g/m²	Papelaria	48025610	PCT	50	\N	0	2026-01-30 14:16:49.704508
7b72d9de-b9d7-4f38-aaf4-53de6e92cb59	add468f2-876f-4e3b-989e-834d4f33a6b6	Caneta BIC Azul	Caixa com 50 unidades	Papelaria	96081000	CX	10	\N	0	2026-01-30 14:16:49.704508
d5c3cf9c-736f-482f-92eb-76d1f938917a	add468f2-876f-4e3b-989e-834d4f33a6b6	Pasta AZ Ofício	Pasta arquivo tamanho ofício	Organização	48201000	UN	100	\N	0	2026-01-30 14:16:49.704508
46d8e735-bfff-4496-9db1-887bf7180b7a	46fe7406-c7a9-4b58-91bc-6dc9465a6688	Cadeira Ergonômica Presidente	Cadeira executiva com apoio lombar	Cadeiras	94013000	UN	20	\N	0	2026-01-30 14:16:49.704508
144d0b9f-666b-4d84-a709-5caf4635796a	46fe7406-c7a9-4b58-91bc-6dc9465a6688	Mesa em L 160x60cm	Mesa de trabalho com gavetas	Mesas	94033000	UN	20	\N	0	2026-01-30 14:16:49.704508
4e7e5e8e-b9ad-4884-9de5-5fc24b2c3e82	d37dc6a8-7573-4aea-8232-f7a1dc23e75f	Papel A4 Sulfite	Resma de papel A4 75g/m2 - 500 folhas	Material de Escritório	\N	Resma	50	\N	0	2026-02-11 20:30:13.717934
36aa41c0-ea4b-4084-b349-f981b3ae98f4	d37dc6a8-7573-4aea-8232-f7a1dc23e75f	Caneta Esferográfica Azul	Caneta esferográfica ponta média azul	Material de Escritório	\N	Unidade	200	\N	1	2026-02-11 20:30:13.725672
5f37d5c9-2508-44d6-b813-8a0aff4b9dab	d37dc6a8-7573-4aea-8232-f7a1dc23e75f	Toner HP 80A	Cartucho de toner HP CF280A original	Suprimentos de Impressão	\N	Unidade	10	\N	2	2026-02-11 20:30:13.741249
6a6de9ec-6f8f-428e-bb2c-c07052187d0d	d48a36e3-f123-486a-a191-312e86854911	Mesa de Escritório L	Mesa em formato L, 1.60m x 1.40m, com gaveteiro	Mobiliário	\N	Unidade	15	\N	0	2026-02-11 20:34:22.669242
ca14989c-0101-4b4c-a054-1ab72f6b7d50	d48a36e3-f123-486a-a191-312e86854911	Cadeira Ergonômica	Cadeira presidente com apoio lombar e regulagem de altura	Mobiliário	\N	Unidade	20	\N	1	2026-02-11 20:34:22.672997
3ec3149a-c08f-4376-af4b-a38d13601558	2a62360d-8eb2-495d-b124-c7c5a4899ab7	Mesa de Escritório L	Mesa em formato L, 1.60m x 1.40m, com gaveteiro	Mobiliário	\N	Unidade	15	\N	0	2026-02-11 20:36:19.568302
f54d47b8-a3f3-4928-8570-7522fd906743	2a62360d-8eb2-495d-b124-c7c5a4899ab7	Cadeira Ergonômica	Cadeira presidente com apoio lombar e regulagem de altura	Mobiliário	\N	Unidade	20	\N	1	2026-02-11 20:36:19.57256
6447a8b1-4f7b-482e-87d8-e67e0f8c8426	516798c7-3f58-4516-9d5c-731abd6df874	Notebook Dell Latitude 5540	Intel Core i7 13ª Gen, 16GB RAM, 512GB SSD, Tela 15.6"	Hardware	\N	Unidade	30	{"processor":"Intel Core i7-1355U","ram":"16GB DDR4","storage":"512GB SSD NVMe","display":"15.6\\" Full HD","os":"Windows 11 Pro"}	0	2026-02-11 20:37:05.960081
aba6bb23-2f0d-4c65-a453-27c225d8f595	516798c7-3f58-4516-9d5c-731abd6df874	Notebook Lenovo ThinkPad E14	Intel Core i5 13ª Gen, 16GB RAM, 256GB SSD, Tela 14"	Hardware	\N	Unidade	20	{"processor":"Intel Core i5-1335U","ram":"16GB DDR4","storage":"256GB SSD NVMe","display":"14\\" Full HD","os":"Windows 11 Pro"}	1	2026-02-11 20:37:05.966997
\.


--
-- Data for Name: request_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.request_templates (id, organization_id, created_by_id, name, category, description, type, delivery_location, default_deadline_days, is_public, usage_count, last_used_at, created_at, updated_at) FROM stdin;
e334a332-c86c-4bdb-94cc-d7af24f78b51	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	Renovação de Parque de TI	Tecnologia	Template para solicitação de notebooks e equipamentos de TI	rfp	\N	14	t	15	\N	2026-01-30 14:15:40.529951	2026-01-30 14:15:40.529951
add468f2-876f-4e3b-989e-834d4f33a6b6	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	Material de Escritório Mensal	Material de Escritório	Pedido recorrente de materiais de escritório	rfp	\N	14	t	28	\N	2026-01-30 14:15:40.529951	2026-01-30 14:15:40.529951
46fe7406-c7a9-4b58-91bc-6dc9465a6688	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	Mobiliário para Nova Unidade	Mobiliário	Equipar nova filial com mobiliário completo	rfp	\N	14	t	5	\N	2026-01-30 14:15:40.529951	2026-01-30 14:15:40.529951
d37dc6a8-7573-4aea-8232-f7a1dc23e75f	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	Reordenação - Material de Escritório Q4 2025	\N	Reordenação automática da requisição RFP-2025-010	rfp	\N	14	f	0	\N	2026-02-11 20:30:13.709969	2026-02-11 20:30:13.709969
d48a36e3-f123-486a-a191-312e86854911	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	Reordenação - Mobiliário para Novo Escritório	\N	Reordenação automática da requisição RFP-2026-003	rfp	Campinas, SP	14	f	0	\N	2026-02-11 20:34:22.663214	2026-02-11 20:34:22.663214
2a62360d-8eb2-495d-b124-c7c5a4899ab7	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	Reordenação - Mobiliário para Novo Escritório	\N	Reordenação automática da requisição RFP-2026-003	rfp	Campinas, SP	14	f	1	2026-02-11 20:36:19.607	2026-02-11 20:36:19.476904	2026-02-11 20:36:19.607
516798c7-3f58-4516-9d5c-731abd6df874	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	Modelo E2E - Notebooks		Necessitamos de 50 notebooks para renovação do parque de TI da empresa	rfp	São Paulo, SP - Matriz	14	f	1	2026-02-11 20:37:33.391	2026-02-11 20:37:05.949606	2026-02-11 20:37:33.391
\.


--
-- Data for Name: request_transfers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.request_transfers (id, request_id, from_unit_id, to_unit_id, transferred_by_id, reason, status, approved_by_id, approved_at, notes, created_at) FROM stdin;
3acab7c5-62de-4d42-938d-beda5cc42935	req-demo-003	bu-matriz-001	bu-filial-rj	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	Mobiliário destinado à nova filial RJ - orçamento será da unidade RJ	approved	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	2026-01-06 10:00:00	Transferência aprovada. Orçamento da filial RJ comporta a aquisição.	2026-01-05 15:00:00
9e171cc9-8a06-4ec7-a8b7-b274ab91cb1a	req-demo-007	bu-dept-rh	bu-matriz-001	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	Uniformes são para todas as unidades - consolidar na Matriz	pending	\N	\N	\N	2026-01-25 14:00:00
83a1baa7-f145-46f8-baf8-737eed424327	req-demo-002	bu-matriz-001	bu-filial-mg	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	Filial MG solicitou material - tentativa de transferir para orçamento local	rejected	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	2026-01-16 16:00:00	Orçamento da filial MG já comprometido. Manter na Matriz.	2026-01-15 11:00:00
cbe5b82f-9625-4253-aa18-b535b0cf202a	req-demo-008	bu-dept-ti	bu-filial-rs	22903862-c700-411d-8942-8d81603e1b3c	Cabeamento para infraestrutura da filial RS	approved	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	2026-01-23 11:00:00	Aprovado. Projeto de infraestrutura filial RS prioritário.	2026-01-22 09:00:00
\.


--
-- Data for Name: requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.requests (id, organization_id, created_by_id, code, title, description, type, cost_center_id, currency, deadline, desired_delivery_date, delivery_location, delivery_flexible, visibility, status, created_at, published_at, project_id, estimated_value, business_unit_id) FROM stdin;
8f555df7-1a6b-432d-be54-47ef534a83d8	f99cef50-e6e8-477f-8b92-964a9de1d705	285b4b65-9f46-40c1-a86e-ae2579b52aaf	RFP-2026-001	Aquisição de Notebooks para TI	Necessitamos de 50 notebooks para renovação do parque de TI da empresa	rfp	5ee21a80-25f9-4f20-9588-83889d0b5c68	BRL	2026-02-15 00:00:00	2026-03-01 00:00:00	São Paulo, SP - Matriz	f	public	published	2026-01-18 13:44:39.152182	2026-01-18 13:44:39.15	\N	0.00	\N
8cc55782-6639-4f5d-9cea-daea1bf0c3fd	f99cef50-e6e8-477f-8b92-964a9de1d705	285b4b65-9f46-40c1-a86e-ae2579b52aaf	RFQ-2026-002	Contratação de Serviços de Marketing Digital	Busca por agência especializada em marketing digital e gestão de redes sociais	rfq	58560811-8594-4f38-85e0-2096ac8a4959	BRL	2026-02-28 00:00:00	\N	\N	f	private	draft	2026-01-18 13:44:39.16299	\N	\N	0.00	\N
f3e73d75-f1e6-404f-b037-779173a68c57	f99cef50-e6e8-477f-8b92-964a9de1d705	285b4b65-9f46-40c1-a86e-ae2579b52aaf	RFP-2026-003	Mobiliário para Novo Escritório	Aquisição de mesas, cadeiras e armários para nova filial	rfp	a23dc505-a58f-4c4b-936b-1f25ee92d110	BRL	2026-02-20 00:00:00	2026-03-15 00:00:00	Campinas, SP	t	public	published	2026-01-18 13:44:39.17239	2026-01-10 00:00:00	\N	0.00	\N
fbde9b08-54cf-4a79-8e07-5c06f9d55612	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	RFP-2026-004	Aquisição de Notebooks Dell para o Departamento de TI	Estamos em busca de 5 notebooks Dell com especificações avançadas para atender as demandas do nosso departamento de TI. Os notebooks devem possuir processador Intel i7, 16GB de RAM e SSD de 512GB, garantindo desempenho e eficiência nas atividades diárias da equipe.	rfp	\N	BRL	2026-02-04 00:00:00	2026-02-19 00:00:00	\N	f	private	draft	2026-01-20 22:40:21.193447	\N	\N	0.00	\N
req-GNe0HMHg	f99cef50-e6e8-477f-8b92-964a9de1d705	test-buyer-chat-001	REQ-TEST-001	Teste de Chat - Requisição	\N	rfq	\N	BRL	\N	\N	\N	f	private	published	2026-01-27 00:39:49.705451	2026-01-27 00:40:03.006149	\N	0.00	\N
req-demo-001	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	REQ-2026-001	Aquisição de Notebooks para TI	Compra de notebooks corporativos para renovação do parque de TI da matriz e filiais	rfp	\N	BRL	2026-03-15 23:59:59	2026-04-01 00:00:00	São Paulo - SP, Matriz	f	private	published	2026-01-10 09:00:00	2026-01-10 14:00:00	\N	225000.00	bu-dept-ti
req-demo-002	0dd6a192-48ba-421f-ada6-260526794109	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	REQ-2026-002	Material de Escritório Mensal	Reposição mensal de material de escritório para todas as unidades	rfq	\N	BRL	2026-02-28 23:59:59	2026-03-10 00:00:00	Todas as unidades	f	private	published	2026-01-15 10:30:00	2026-01-15 11:00:00	\N	15000.00	bu-matriz-001
req-demo-003	0dd6a192-48ba-421f-ada6-260526794109	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	REQ-2026-003	Mobiliário para Nova Filial RJ	Aquisição de mobiliário completo para a nova filial do Rio de Janeiro	rfp	\N	BRL	2026-02-20 23:59:59	2026-03-20 00:00:00	Rio de Janeiro - RJ, Filial	f	private	evaluating	2026-01-05 08:00:00	2026-01-06 09:00:00	\N	180000.00	bu-filial-rj
req-demo-004	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	REQ-2026-004	Nobreaks e Estabilizadores	Aquisição de nobreaks para servidores e estações de trabalho	rfp	\N	BRL	2026-02-10 23:59:59	2026-02-28 00:00:00	São Paulo - SP, Matriz CPD	f	private	approved	2025-12-20 14:00:00	2025-12-21 08:00:00	\N	95000.00	bu-proj-infra
req-demo-005	0dd6a192-48ba-421f-ada6-260526794109	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	REQ-2026-005	Contratação de Serviço de Limpeza	Contratação de empresa de limpeza para matriz e filiais	rfq	\N	BRL	2026-03-30 23:59:59	2026-04-15 00:00:00	Todas as unidades	f	private	draft	2026-01-28 16:00:00	\N	\N	120000.00	bu-matriz-001
req-demo-006	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	REQ-2026-006	Licenças Microsoft 365 e Azure	Renovação anual de licenças Microsoft 365 E3 e créditos Azure	rfp	\N	BRL	2026-03-01 23:59:59	2026-03-15 00:00:00	Remoto / Cloud	f	private	pending_approval	2026-01-20 11:00:00	\N	\N	350000.00	bu-dept-ti
req-demo-007	0dd6a192-48ba-421f-ada6-260526794109	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	REQ-2025-015	Uniformes Corporativos 2025	Aquisição de uniformes para equipe operacional	rfq	\N	BRL	2025-11-30 23:59:59	2025-12-15 00:00:00	Matriz São Paulo	f	private	closed	2025-10-15 09:00:00	2025-10-16 08:00:00	\N	45000.00	bu-dept-rh
req-demo-008	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	REQ-2025-018	Cabeamento Estruturado Cat6	Instalação de cabeamento estruturado na filial MG - CANCELADO por mudança de plano	rfp	\N	BRL	2025-12-31 23:59:59	2026-01-20 00:00:00	Belo Horizonte - MG	f	private	cancelled	2025-11-01 10:00:00	2025-11-02 08:00:00	\N	75000.00	bu-filial-mg
999849e7-532c-4dca-b8c5-1ec3e6c0e6ad	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	IMP-MLDRV1V0	Importação em massa - 08/02/2026	Requisição criada via importação de 2 itens	rfp	\N	BRL	2026-02-22 13:21:37.837	\N	\N	f	private	draft	2026-02-08 13:21:37.839005	\N	\N	0.00	\N
21b929db-9838-4d76-a941-98fc0361e83c	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	RFP-2026-328	RFP Budget Test CC	Teste orçamento por centro de custo	rfp	\N	BRL	2026-03-10 00:00:00	\N	Matriz - Av. Paulista, 1000 - SP	f	public	published	2026-02-08 17:04:52.129376	\N	\N	5000.00	\N
7db996a5-3127-42a8-ac64-1daf214a6e4a	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	TESTPUB-3Jqv_k	Concorrência Pública Teste Visibilidade	Teste de visibilidade pública	rfp	\N	BRL	\N	\N	\N	f	public	published	2026-02-11 03:08:40.797901	2026-02-11 03:08:40.956	\N	0.00	\N
7a50307f-6616-4f61-a45f-3b6965d97560	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	TESTPRI-Bxok1S	Concorrência Privada Teste Visibilidade	Teste de visibilidade privada	rfp	\N	BRL	\N	\N	\N	f	private	published	2026-02-11 03:08:51.278259	2026-02-11 03:08:51.314	\N	0.00	\N
692980ae-b184-41b8-8d03-03a9957d68cd	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	TEST-I8nG50	Teste Prazo e Publicação	Validação de deadline e publicação	rfp	\N	BRL	2026-06-15 18:00:00	\N	\N	f	public	published	2026-02-11 11:14:44.233828	2026-02-11 11:15:38.212	\N	0.00	\N
5b7ba131-901c-48be-8a94-73a10386b90b	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	ATT-TEST-001	Teste Anexos Persistentes	Validação de upload e persistência de anexos	rfp	\N	BRL	\N	\N	\N	f	public	draft	2026-02-11 11:39:46.555371	\N	\N	0.00	\N
d47ddc15-f65f-41fb-a004-f917c06a5e23	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	RFP-2026-798	Renovação de Notebooks Alta Performance (Q1/2026)	Aquisição de 50 unidades de notebooks de alta performance para atender a expansão do time de engenharia, com garantia on-site de 36 meses.Preciso de 10 notebooks Dell Latitude para o departamento de TI, com processador i7, 16GB RAM e SSD 512GB. Entrega em São Paulo em 30 dias.	rfp	\N	BRL	\N	2026-03-01 00:00:00	Matriz - Av. Paulista, 1000 - SP	t	public	draft	2026-02-11 12:01:50.796206	\N	\N	600000.00	\N
85ab5b9a-a53d-40fc-9899-7c2b10df11e5	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	RFP-2026-058269	Teste API Aberta - Materiais de Escritório	Requisição criada via API para teste de integridade	rfp	\N	BRL	\N	\N	\N	f	private	draft	2026-02-11 16:24:18.27283	\N	\N	0.00	\N
1461adb3-c4f7-401c-b5e8-d0d5a0c14020	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	RFP-2026-085243		\N	rfp	\N	BRL	\N	\N	\N	f	private	draft	2026-02-11 16:24:45.24457	\N	\N	0.00	\N
63d2a644-46cf-437b-8318-04cb4c3ddca5	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	RFQ-2026-099750	Teste Idempotência RF-51	Verificação de idempotência	rfq	\N	BRL	\N	\N	\N	f	public	draft	2026-02-11 16:24:59.751674	\N	\N	0.00	\N
5bb9d9ff-4df0-4344-8cb7-f14e6d9df941	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	RFP-2026-227822	Teste API - Materiais Escritório	Teste de integridade via API	rfp	\N	BRL	\N	\N	\N	f	private	draft	2026-02-11 16:27:07.825778	\N	\N	0.00	\N
fd69da44-3b42-4a6c-8979-15a8f3ba9713	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	RFQ-2026-265307	Teste Idempotência	\N	rfq	\N	BRL	\N	\N	\N	f	public	draft	2026-02-11 16:27:45.309223	\N	\N	0.00	\N
4ff8e9ad-ff73-4f25-bbd7-7d2457afb15f	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	RFQ-2026-003	Nova Solicitação de Cotação	Solicitação gerada a partir do carrinho	rfq	\N	BRL	\N	\N	Brasil	f	private	draft	2026-02-11 18:55:15.299144	\N	\N	0.00	\N
req-closed-001	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	RFP-2025-010	Material de Escritório Q4 2025	Compra de materiais de escritório para o último trimestre	rfp	58560811-8594-4f38-85e0-2096ac8a4959	BRL	\N	\N	\N	f	public	closed	2026-01-12 20:28:21.23247	\N	\N	0.00	\N
c580b7f1-6f38-468e-ada5-1291b11d43dc	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	RFP-2026-005	Requisição baseada em: Reordenação - Mobiliário para Novo Escritório	Reordenação automática da requisição RFP-2026-003	rfp	\N	BRL	2026-02-25 20:36:19.597	\N	Campinas, SP	f	private	draft	2026-02-11 20:36:19.598443	\N	\N	0.00	\N
686de400-3917-4ad8-8efa-6c9c27e3d52d	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	RFP-2026-006	Requisição baseada em: Modelo E2E - Notebooks	Necessitamos de 50 notebooks para renovação do parque de TI da empresa	rfp	\N	BRL	2026-02-25 20:37:33.323	\N	São Paulo, SP - Matriz	f	private	draft	2026-02-11 20:37:33.324216	\N	\N	0.00	\N
e6ff2aef-bb14-497d-adf4-fc9ed0f7204e	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	IMP-2026-001	Importação em massa - 11/02/2026	Requisição criada via importação de 2 itens	rfp	\N	BRL	2026-02-25 21:11:11.829	\N	\N	f	private	draft	2026-02-11 21:11:11.832054	\N	\N	0.00	\N
25dd25ba-2be9-4821-9ca0-ed20511e2836	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	IMP-2026-002	Importação em massa - 11/02/2026	Requisição criada via importação de 2 itens	rfp	\N	BRL	2026-02-25 21:15:01.572	\N	\N	f	private	draft	2026-02-11 21:15:01.574067	\N	\N	0.00	\N
4749ea92-90a2-4ca3-988a-f7bcb080c5b7	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	IMP-2026-003	Importação em massa - 11/02/2026	Requisição criada via importação de 2 itens	rfp	\N	BRL	2026-02-25 21:18:50.872	\N	\N	f	private	draft	2026-02-11 21:18:50.874613	\N	\N	0.00	\N
96a9841e-b383-4c09-a887-eb027b8fa532	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	IMP-2026-004	Importação em massa - 11/02/2026	Requisição criada via importação de 2 itens	rfp	\N	BRL	2026-02-25 21:22:57.45	\N	\N	f	private	draft	2026-02-11 21:22:57.451715	\N	\N	0.00	\N
925d19db-8865-45c3-a2ab-01ed9b9c0918	f99cef50-e6e8-477f-8b92-964a9de1d705	1fb2a872-f975-447c-b028-9796f20cadb4	RFP-2026-007	Recompra: Mobiliário para Novo Escritório	Aquisição de mesas, cadeiras e armários para nova filial	rfp	a23dc505-a58f-4c4b-936b-1f25ee92d110	BRL	\N	\N	Campinas, SP	f	private	draft	2026-02-11 21:24:07.47909	\N	\N	0.00	dcb3983a-f74e-4149-8c68-1a963ff65e1e
175e815d-1a80-4131-95dd-6018b29c5ef2	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	RFP-2026-518523	Teste Unicidade Código Beta	\N	rfp	\N	BRL	\N	\N	\N	f	private	draft	2026-02-12 21:25:18.526067	\N	\N	0.00	\N
3258f1c1-44ce-4db5-9106-cc1b8b596fbb	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	RFP-2026-502504	Teste Unicidade Código Alpha	\N	rfp	\N	BRL	\N	\N	\N	f	private	published	2026-02-12 21:25:02.507307	2026-02-12 21:25:27.911	\N	0.00	\N
e3ff7aa7-6f6d-4ab2-9332-826c7cecc89a	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	RFP-2026-299295	Teste Budget CC	\N	rfp	305425b5-3b6b-4675-a5eb-1b77aad63f79	BRL	\N	\N	\N	f	private	draft	2026-02-12 21:38:19.298335	\N	\N	99999.00	\N
c5fc0451-38c9-483e-8527-1bf68d2cbff7	0dd6a192-48ba-421f-ada6-260526794109	3e409916-9e6e-4258-9ac7-3570d2061eda	RFP-2026-566724	Teste Orçamento Centro de Custo	\N	rfp	b7256e50-2060-4f79-9528-7976cf98b459	BRL	\N	\N	\N	f	private	draft	2026-02-12 21:42:46.729648	\N	\N	99999.00	\N
\.


--
-- Data for Name: reverse_auctions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.reverse_auctions (id, organization_id, request_id, created_by_id, title, description, status, auction_type, starting_price, current_lowest_bid, minimum_decrement, decrement_type, currency, start_time, end_time, original_end_time, auto_extend, extension_minutes, extension_trigger_minutes, max_extensions, extensions_used, reserve_price, winner_id, total_bids, total_participants, created_at, updated_at) FROM stdin;
auc-001	0dd6a192-48ba-421f-ada6-260526794109	8f555df7-1a6b-432d-be54-47ef534a83d8	3e409916-9e6e-4258-9ac7-3570d2061eda	Leilão - Equipamentos de TI	Leilão reverso para aquisição de notebooks e desktops para o departamento de TI	active	english_reverse	250000.00	215000.00	1000.00	value	BRL	2026-02-07 23:22:00.775592	2026-02-08 05:22:00.775592	2026-02-08 05:22:00.775592	t	5	2	10	0	\N	\N	7	3	2026-02-08 01:22:00.775592	2026-02-08 01:22:00.775592
auc-002	0dd6a192-48ba-421f-ada6-260526794109	8cc55782-6639-4f5d-9cea-daea1bf0c3fd	3e409916-9e6e-4258-9ac7-3570d2061eda	Leilão - Material de Escritório	Leilão reverso para compra de materiais de escritório para todas as unidades	scheduled	english_reverse	50000.00	\N	500.00	value	BRL	2026-02-09 01:22:00.775592	2026-02-10 01:22:00.775592	2026-02-10 01:22:00.775592	t	5	2	10	0	\N	\N	0	0	2026-02-08 01:22:00.775592	2026-02-08 01:22:00.775592
auc-003	0dd6a192-48ba-421f-ada6-260526794109	f3e73d75-f1e6-404f-b037-779173a68c57	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	Leilão - Serviços de Limpeza	Contratação de serviços de limpeza e conservação predial	completed	english_reverse	180000.00	142000.00	2000.00	value	BRL	2026-02-05 01:22:00.775592	2026-02-06 01:22:00.775592	2026-02-06 01:22:00.775592	t	5	2	10	2	\N	\N	12	4	2026-02-08 01:22:00.775592	2026-02-08 01:22:00.775592
auc-004	0dd6a192-48ba-421f-ada6-260526794109	fbde9b08-54cf-4a79-8e07-5c06f9d55612	22903862-c700-411d-8942-8d81603e1b3c	Leilão - Mobiliário Corporativo	Aquisição de mesas, cadeiras e armários para nova filial	draft	sealed_bid	320000.00	\N	5000.00	value	BRL	2026-02-11 01:22:00.775592	2026-02-12 01:22:00.775592	2026-02-12 01:22:00.775592	f	0	0	0	0	\N	\N	0	0	2026-02-08 01:22:00.775592	2026-02-08 01:22:00.775592
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sessions (sid, sess, expire) FROM stdin;
jih8m_NLh4BJzBZoONsrnQr7XvRbBK9R	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-20T02:24:26.258Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770953066, "access_token": "demo-token-demo-admin"}}}	2026-02-20 02:24:27
lUx1Gi8BXl2lX2W2UhB-aSNWVbc4HNRw	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T01:25:35.809Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770517535, "iat": 1770513935, "iss": "https://test-mock-oidc.replit.app/", "jti": "746a3517cb6f99885cb00b359c48d02c", "sub": "Ep3GHE", "email": "Ep3GHE@example.com", "auth_time": 1770513935, "last_name": "Doe", "first_name": "John"}, "expires_at": 1770517535, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwNTEzOTM1LCJleHAiOjE3NzA1MTc1MzUsInN1YiI6IkVwM0dIRSIsImVtYWlsIjoiRXAzR0hFQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkpvaG4iLCJsYXN0X25hbWUiOiJEb2UifQ.m_unIZXvjHWpLx16DRvzKVbny0ZEtAIH3kFY2vWSLoxFDcmQlJXPDIZIBJBVm8vHr4pIRypY80qVU-AjAYcd-Mck4lZGeegEneUecBzh95QfHx8-vhXQWqTGKKtoP8t8AttHi0R2M19pBYK8JFpDRTx20o82196qlpr6a1nQk0oeiX186Z2ui1nFtpoUmKBDnY6i24-SxNg5jjPUlig-i7bIa8lx6eedSb_PtVBFryqhSgfukrndT1HHO7_mt_6InfMlGg4DC69OrZY7uEc8edqJPbPXKcilHOidMaPowrbEl6OO5PbfRtA8LpyPeLWO20M6puNkzKSx3KBvEUg00g", "refresh_token": "eyJzdWIiOiJFcDNHSEUiLCJlbWFpbCI6IkVwM0dIRUBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJKb2huIiwibGFzdF9uYW1lIjoiRG9lIn0"}}}	2026-02-15 01:27:14
771g3RPo53JLK5fgR6a_y6TSD9Epps2p	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T00:12:38.948Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "corp-8f3dbc28-2b95-4110-99be-5794ba37794a", "email": "buyer_mnPmY_@test.com", "last_name": "Comprador Auto", "first_name": "Teste"}, "expires_at": 1770772358, "access_token": "corp-token-8f3dbc28-2b95-4110-99be-5794ba37794a"}}, "lastActivityAt": 1770768758946}	2026-02-18 00:12:39
tOWb0BaWNjvOKsJChmSpqaOXaCgIbhpw	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T16:31:08.034Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-comprador", "email": "comprador@demo.ahlex.com.br", "last_name": "", "first_name": "Comprador"}, "expires_at": 1770571821, "access_token": "demo-token-demo-comprador"}}, "lastActivityAt": 1770568268027}	2026-02-15 16:31:22
3mM2GmfFjSJwoJShaYQpXvd-TkW9KIi7	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T02:54:46.619Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-representante", "email": "comercial@fornecedor.demo.ahlex.com.br", "last_name": "Comercial", "first_name": "Representante"}, "expires_at": 1770782079, "access_token": "demo-token-demo-representante"}}, "lastActivityAt": 1770778486619}	2026-02-18 02:54:47
ICUYlLzoe3AoKDqYk8L850BqyJUQyZ1D	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T02:24:51.253Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "corp-b6a82e9f-2413-4247-b33f-4085712fb6eb", "email": "buyer_CwFu6I@rf01.com", "last_name": "RF01 WlW9", "first_name": "Comprador"}, "expires_at": 1770780290, "access_token": "corp-token-b6a82e9f-2413-4247-b33f-4085712fb6eb"}}, "lastActivityAt": 1770776691251}	2026-02-18 02:27:22
k_u_9a0fk2V861SiilxXNc08H2CLM3T3	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T21:25:42.402Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770935082, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770931542400}	2026-02-19 21:25:44
sNDp77CqJNPRtvRYkhYSFC3ZFA9INh2D	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T11:40:45.749Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770554445, "iat": 1770550845, "iss": "https://test-mock-oidc.replit.app/", "jti": "1b9bddee6df54b13c53acd403e5c4ba6", "sub": "demo-admin", "email": "admin@ahlex.com", "auth_time": 1770550845, "last_name": "Teste", "first_name": "Admin"}, "expires_at": 1770554445, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwNTUwODQ1LCJleHAiOjE3NzA1NTQ0NDUsInN1YiI6ImRlbW8tYWRtaW4iLCJlbWFpbCI6ImFkbWluQGFobGV4LmNvbSIsImZpcnN0X25hbWUiOiJBZG1pbiIsImxhc3RfbmFtZSI6IlRlc3RlIn0.Z1h49H7_RRK221VuwLpqtDNUrdWF317v56QRWfN4ngARXVhDl_7jkrraejKrUmij3SnddwQ2TgIv8sNBe45Ds60kCCH8GmicrluPzpd_5jChypWoKKeFoOzm-qrZmBDK0rVZYPPegVNnMR_jpdWtuwqSMml7Mw4i8cxqpGy2q8VnIdLxRyzn7pbxd1L5-nUxAEE9HwlBTTDQ1FvXoNyLb0n3j_fvVMVWI0YV5xLf8jV-nHh4CJPxO-i1BG7SYcGh9Sd04p2wTcDeH9ixR2xkSbUY62yNIu_G8VPrCVi8J8F0xYb3xqqOT0uTOSYBhrAPA218APLLJNzCMlIItLAGLQ", "refresh_token": "eyJzdWIiOiJkZW1vLWFkbWluIiwiZW1haWwiOiJhZG1pbkBhaGxleC5jb20iLCJmaXJzdF9uYW1lIjoiQWRtaW4iLCJsYXN0X25hbWUiOiJUZXN0ZSJ9"}}}	2026-02-15 11:53:41
PkB2uQo4SUJkt5eT796ilc-HpPZZaYre	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T23:08:21.807Z", "httpOnly": true, "originalMaxAge": 604800000}, "replit.com": {"code_verifier": "Y37vsCQNk4KD6WshYqq1WBuKZdATFOCBp7iNeUnTXQ4"}}	2026-02-18 23:08:22
jhwA-L1DURsEzntK3Aq6MSxY2IoeMp5P	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T16:10:13.786Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770570613, "iat": 1770567013, "iss": "https://test-mock-oidc.replit.app/", "jti": "668bd08de94a664ef60c0b0e9f436940", "sub": "onboarding-test-1", "email": "onboard@example.com", "auth_time": 1770567013, "last_name": "Silva", "first_name": "Ana"}, "expires_at": 1770570613, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwNTY3MDEzLCJleHAiOjE3NzA1NzA2MTMsInN1YiI6Im9uYm9hcmRpbmctdGVzdC0xIiwiZW1haWwiOiJvbmJvYXJkQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkFuYSIsImxhc3RfbmFtZSI6IlNpbHZhIn0.OIecvQWemVa1OmudG8o5Gr_XIB8YrXPckNSxHvreZGklvDzyQ5xLG-epAeGrFquUcKg6qVHdUUyPNZ-topTQC82VflANbMtTTTa4Lpf4PCcVyjqIHA0N9A6Rx_5kxuLv73xrrJ990yZ8RJ_izT_QzGFXOzlv5SM4n6fRrLrilyKZy2aqTkSAO-m3og9rZ-3zOuFAvIUtxlV2olo2p_7-AQL1NNiOL9nZSRKdTAaxmmBBZhEQHf2hZzjbGqJXi8yVQ7UBuj8jNJNmIX7FFx5XTLJKwGDi5BNLTeQfzGg6sIBhJtikzOIMz4rXd5-S7CMP8ZSE2BOE7nfgfkjVYcKfGw", "refresh_token": "eyJzdWIiOiJvbmJvYXJkaW5nLXRlc3QtMSIsImVtYWlsIjoib25ib2FyZEBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJBbmEiLCJsYXN0X25hbWUiOiJTaWx2YSJ9"}}}	2026-02-15 16:11:35
4VaBMmEFn_-yVGfddSxabpxmkc9zewTZ	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T02:01:28.649Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770865147, "iat": 1770861547, "iss": "https://test-mock-oidc.replit.app/", "jti": "428b6ac220c4d0a2d75b734c83f42c63", "sub": "1fb2a872-f975-447c-b028-9796f20cadb4", "email": "admin@acme.com.br", "auth_time": 1770861547, "last_name": "Silva", "first_name": "Carlos"}, "expires_at": 1770865147, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODYxNTQ3LCJleHAiOjE3NzA4NjUxNDcsInN1YiI6IjFmYjJhODcyLWY5NzUtNDQ3Yy1iMDI4LTk3OTZmMjBjYWRiNCIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQ2FybG9zIiwibGFzdF9uYW1lIjoiU2lsdmEifQ.m6o1F-_AcActHs4aebV3v3f4CtIaioUi3dhqfubJE47T6Be2k6xL_goZ45qzG8hHID48iJf74jkxTJvOHE4MaMbkecL0ZJp64cBm1p1IBZ_kuhHLF5TCJAmfNx3n7NumQcrp_-H0JgaAu1yRdGY9aM5_IifiUcdv7BkOZBVP2eLGQcsX4z9s3eiwxs_OwR9LF_esO1iGTeKGNOlgP9J_wRLChUMb5w-KzfdrU7NvImtEKj3DKr1GFOIaJa3YwNjKf3hsDNUblJm2ObijFP1xZ7CMkqpum4UQr9n2khzYzc2poUkauCPwAW7trwLjfgQ57M8jtHa_gUVmV0WipFnaRw", "refresh_token": "eyJzdWIiOiIxZmIyYTg3Mi1mOTc1LTQ0N2MtYjAyOC05Nzk2ZjIwY2FkYjQiLCJlbWFpbCI6ImFkbWluQGFjbWUuY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNhcmxvcyIsImxhc3RfbmFtZSI6IlNpbHZhIn0"}}, "lastActivityAt": 1770861688646}	2026-02-19 02:02:17
NSEgsYbujG_l60IePc94D3MZG8dyUV3V	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T02:25:24.298Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "corp-7390e4f2-74d1-4f51-8c19-f46d60e6610a", "email": "supplier_Trngpw@rf02.com", "last_name": "RF02 QgxT", "first_name": "Fornecedor"}, "expires_at": 1770780324, "access_token": "corp-token-7390e4f2-74d1-4f51-8c19-f46d60e6610a"}}, "lastActivityAt": 1770776724296}	2026-02-18 02:27:25
nPFZptP_-D2JUM8VfIvpzEKoz2Z8MqzF	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T02:58:37.561Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770782283, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770778717558}	2026-02-18 02:58:38
x7aTY1rTU2I50b9gn8o-mGT9bt-7TTwu	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T02:41:22.268Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770781184, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770777682228}	2026-02-18 02:42:15
prj6db4oe4fOfyKinnnxca6nYw7KT15s	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T21:43:35.126Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770936121, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770932615122}	2026-02-19 21:44:02
7CBw9NJkbOJS2Ppeh5S3asA5Zi479nFG	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T00:21:25.823Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-comprador", "email": "comprador@demo.ahlex.com.br", "last_name": "", "first_name": "Comprador"}, "expires_at": 1770513678, "access_token": "demo-token-demo-comprador"}}, "lastActivityAt": 1770510085820}	2026-02-15 00:21:26
ItxBS5-VgyvACc5ng3ac9fpjj8icnb1k	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T21:39:15.191Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770935746, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770932355189}	2026-02-19 21:39:17
WpAMj31K9abZQ--O_wV6F3-ygj38mZqJ	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T13:15:58.331Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770560130, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770556558314}	2026-02-15 13:15:59
U5Ps35LMQGEFnKhrRSA1lnU4OzSyzxMI	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T02:55:56.986Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-representante", "email": "comercial@fornecedor.demo.ahlex.com.br", "last_name": "Comercial", "first_name": "Representante"}, "expires_at": 1770782156, "access_token": "demo-token-demo-representante"}}}	2026-02-18 02:55:57
TRmgDKV0o-7470AZp9IuU-wenfq96pQp	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T02:26:57.619Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "corp-b6a82e9f-2413-4247-b33f-4085712fb6eb", "email": "buyer_CwFu6I@rf01.com", "last_name": "RF01 WlW9", "first_name": "Comprador"}, "expires_at": 1770780416, "access_token": "corp-token-b6a82e9f-2413-4247-b33f-4085712fb6eb"}}, "lastActivityAt": 1770776817614}	2026-02-18 02:27:28
Kdf5xyDmuuVSZCs2sTVIbLNESCZWyVkL	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T00:35:37.075Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-comprador", "email": "comprador@demo.ahlex.com.br", "last_name": "", "first_name": "Comprador"}, "expires_at": 1770773651, "access_token": "demo-token-demo-comprador"}}, "lastActivityAt": 1770770137074}	2026-02-18 00:35:38
Ggur17Ba4LodiS445sg7LqDHYS4bkmfD	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T00:03:42.918Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770512592, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770509022916}	2026-02-15 00:03:44
gTyBBT64hqx4_ImRrnE0N-R_tobaotb_	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T02:41:59.678Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-representante", "email": "comercial@fornecedor.demo.ahlex.com.br", "last_name": "Comercial", "first_name": "Representante"}, "expires_at": 1770781294, "access_token": "demo-token-demo-representante"}}, "lastActivityAt": 1770777719668}	2026-02-18 02:42:06
P6-C7F8Z1098F7f32gndyoTalwP1iEG5	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T15:21:41.199Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770567701, "iat": 1770564101, "iss": "https://test-mock-oidc.replit.app/", "jti": "2aa8c473fdb0d9a3f0a396253cedcb3a", "sub": "test-mobile-user-1", "email": "mobile-test@example.com", "auth_time": 1770564101, "last_name": "User", "first_name": "Mobile"}, "expires_at": 1770567701, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwNTY0MTAxLCJleHAiOjE3NzA1Njc3MDEsInN1YiI6InRlc3QtbW9iaWxlLXVzZXItMSIsImVtYWlsIjoibW9iaWxlLXRlc3RAZXhhbXBsZS5jb20iLCJmaXJzdF9uYW1lIjoiTW9iaWxlIiwibGFzdF9uYW1lIjoiVXNlciJ9.u_G1vfSFPY-ttLlliPLvTqELm8QSEE9Ga557BBm1GOl8KtSgqHqIM1ekzsjIQw-eJZln4tVck2E6VtLpzflkE-fhPOOAW1EWWrlpocPKgKQdmyw45h3HJb_Bb0fbVfuonCey-Fy8eRcrUcV6pJobm06JxatvBKCqxHe8bMbSQV1j0UQNHzDLobKptSOAx9zf3ARQQhYa7hbQh8LkLnD-n1BMyPzPl1_EtIbqQ7HEHCmGs0OO08Gvs_cxXsEHvNe28m_ndoXUDpCUlbugSFPEhK-KMSpUDjR-32BSM4wP21ZAAblUdXcDdKO1BIfQv7Y-vPeRjLZ1j4bo_v0vtx-IIw", "refresh_token": "eyJzdWIiOiJ0ZXN0LW1vYmlsZS11c2VyLTEiLCJlbWFpbCI6Im1vYmlsZS10ZXN0QGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6Ik1vYmlsZSIsImxhc3RfbmFtZSI6IlVzZXIifQ"}}}	2026-02-15 15:23:17
aXNc2FvnIA4E_kVJaf_4u0qZmJCtNeE9	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T00:05:03.982Z", "httpOnly": true, "originalMaxAge": 604799999}, "passport": {"user": {"claims": {"sub": "demo-demo-comprador", "email": "comprador@demo.ahlex.com.br", "last_name": "", "first_name": "Comprador"}, "expires_at": 1770854977, "access_token": "demo-token-demo-comprador"}}, "lastActivityAt": 1770854703982}	2026-02-19 00:05:04
4XB5QgW0PuXT5CoVX9hO2ykt1cgWJoHa	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T02:57:47.823Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-representante", "email": "comercial@fornecedor.demo.ahlex.com.br", "last_name": "Comercial", "first_name": "Representante"}, "expires_at": 1770782223, "access_token": "demo-token-demo-representante"}}, "lastActivityAt": 1770778667822}	2026-02-18 02:58:18
AnW9sH87lT1x9yk3nbYC0jBfy2QB2UcG	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T02:59:17.674Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-representante", "email": "comercial@fornecedor.demo.ahlex.com.br", "last_name": "Comercial", "first_name": "Representante"}, "expires_at": 1770782357, "access_token": "demo-token-demo-representante"}}}	2026-02-18 02:59:18
n6RgGJ5KR7Q2On9qFW-39a4iO1FgEGww	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T13:18:02.458Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770560261, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770556682451}	2026-02-15 13:18:20
lL11tCiKdcBwUvDUp1FTkf87RvBCMHcY	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T16:57:30.060Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-comprador", "email": "comprador@demo.ahlex.com.br", "last_name": "", "first_name": "Comprador"}, "expires_at": 1770573362, "access_token": "demo-token-demo-comprador"}}, "lastActivityAt": 1770569850058}	2026-02-15 16:57:33
ekSWl2gXJd8eQ7_X00zXfH7du3Dq8Tai	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T01:28:10.938Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-comprador", "email": "comprador@demo.ahlex.com.br", "last_name": "", "first_name": "Comprador"}, "expires_at": 1770517683, "access_token": "demo-token-demo-comprador"}}, "lastActivityAt": 1770514090922}	2026-02-15 01:28:12
aWmc_AAXydGpn90QDE4P_Edvkj00FQvr	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-20T02:34:39.534Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-requisitante", "email": "requisitante@demo.ahlex.com.br", "last_name": "", "first_name": "Requisitante"}, "expires_at": 1770953679, "access_token": "demo-token-demo-requisitante"}}}	2026-02-20 02:34:40
Jlx7aiBsZ4bZhwIRExUfJxTsBmRIGFQG	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T11:41:08.929Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770813577, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770810068928}	2026-02-18 11:41:10
pvdh2zg06eDy4OjzwyR1skvk24cqFyDn	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-20T03:07:32.323Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-requisitante", "email": "requisitante@demo.ahlex.com.br", "last_name": "", "first_name": "Requisitante"}, "expires_at": 1770952532, "access_token": "demo-token-demo-requisitante"}}, "lastActivityAt": 1770952052319}	2026-02-20 11:04:02
_6ulCkxwkB3HlyI7ua6wcDzmYTKlEn72	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T01:55:48.423Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-representante", "email": "comercial@fornecedor.demo.ahlex.com.br", "last_name": "Comercial", "first_name": "Representante"}, "expires_at": 1770519341, "access_token": "demo-token-demo-representante"}}, "lastActivityAt": 1770515748421}	2026-02-15 01:55:49
Vorys59sXdS1VXaKGZI3EK_X4Phqex1y	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T17:05:09.529Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-comprador", "email": "comprador@demo.ahlex.com.br", "last_name": "", "first_name": "Comprador"}, "expires_at": 1770573574, "access_token": "demo-token-demo-comprador"}}, "lastActivityAt": 1770570309526}	2026-02-15 17:05:40
qv62VVboM8gI1_UaRrzV0uYhMtjs-cf6	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T12:41:43.322Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770557972, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770554503300}	2026-02-15 12:41:44
vkniqvaw0jFRoPSGywpbAnUQ3zVsGCal	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T19:06:21.294Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770926678, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770923181291}	2026-02-19 19:06:22
PTYm5ReKTZpFzW1NaNsLmW9TnKUo2iF6	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T13:21:37.854Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770560474, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770556897834}	2026-02-15 13:21:38
q0mSY7Kpv7PLraiJKjww0vHzaQKasMhG	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-20T02:36:43.172Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-requisitante", "email": "requisitante@demo.ahlex.com.br", "last_name": "", "first_name": "Requisitante"}, "expires_at": 1770953803, "access_token": "demo-token-demo-requisitante"}}}	2026-02-20 02:36:44
WYLWI-PJz60ctpTGvAOvPG6Asi_jhmCR	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T16:22:00.094Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770830508, "iat": 1770826908, "iss": "https://test-mock-oidc.replit.app/", "jti": "74dec08c3070f2b5e82965aaf30609e5", "sub": "3e409916-9e6e-4258-9ac7-3570d2061eda", "email": "admin@demo.ahlex.com.br", "auth_time": 1770826908, "last_name": "Demo", "first_name": "Admin"}, "expires_at": 1770830508, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODI2OTA4LCJleHAiOjE3NzA4MzA1MDgsInN1YiI6IjNlNDA5OTE2LTllNmUtNDI1OC05YWM3LTM1NzBkMjA2MWVkYSIsImVtYWlsIjoiYWRtaW5AZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW4iLCJsYXN0X25hbWUiOiJEZW1vIn0.KQN8OCNVxZE2ZKixtWYHhsCy3oLfGOMbL5Cd2nOHxdBfUbsRiWAytt6NAc2nnoOr0K-rzYnDBvBkNongBGRzCs3dMNqifXLWygm34NxVkjsfcDi6bhVdASvI9BRBH9XDPFbmy4DNrVAU0Ru_uT3z707WM24sid6XdBKIEL_h-uot2GYusmeoi7qma4u12vtpmBnhVgkdF9uMUdSs5_xGP_oshaZhH2BTHAc9QyJvX9iZKkbiKuC-RAFl-9GK8h_w9SQRWHaS2gJZ7uis13g1oCPiSaOpkhg-5BB6KT3ElqWc2_G_qk-P0WL8YAVuLus-Zog9GbqSeB7schRpwixfrA", "refresh_token": "eyJzdWIiOiIzZTQwOTkxNi05ZTZlLTQyNTgtOWFjNy0zNTcwZDIwNjFlZGEiLCJlbWFpbCI6ImFkbWluQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkFkbWluIiwibGFzdF9uYW1lIjoiRGVtbyJ9"}}, "lastActivityAt": 1770826920068}	2026-02-18 16:22:01
Tb7ovhJy4O82MCxN0yIw8oEk6_nKQQeL	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T16:37:12.678Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-representante", "email": "comercial@fornecedor.demo.ahlex.com.br", "last_name": "Comercial", "first_name": "Representante"}, "expires_at": 1770572232, "access_token": "demo-token-demo-representante"}}, "lastActivityAt": 1770568632675}	2026-02-15 16:37:19
gYu5d-t_NJex7Ww_15MVBFQ4EPfciMme	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T20:30:13.842Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770845384, "iat": 1770841784, "iss": "https://test-mock-oidc.replit.app/", "jti": "2f240372c8d59322c53d9e5de1e3cc40", "sub": "1fb2a872-f975-447c-b028-9796f20cadb4", "email": "admin@acme.com.br", "auth_time": 1770841784, "last_name": "Silva", "first_name": "Carlos"}, "expires_at": 1770845384, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODQxNzg0LCJleHAiOjE3NzA4NDUzODQsInN1YiI6IjFmYjJhODcyLWY5NzUtNDQ3Yy1iMDI4LTk3OTZmMjBjYWRiNCIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQ2FybG9zIiwibGFzdF9uYW1lIjoiU2lsdmEifQ.wg6WmCpXRHos9hcUlh3dqUWuaL6e5hCwZpoJjAH-yz2NokeHOkqDAyfgEe81jloLvCQh4F_rmQx3JtM2Ew01uUEmGVF5kNqE2uO5XVdmUCSmDEVw70YGtF-N349dfsGS6pefJxqQaXpy-ke7JzidNUCDlmL38pREuvJXv6-eW0fZWM4ek-HGVdLmy9Ptf2ZY1M3K84PRqu6lHsLa-dI4lpF6fiKQx4y3Onb5Iv3BYn1ax1ULRIfnPHX7tzUEUa5xFJ6H5Y25b8p3efJ-u35tHuC1BcJXbxv6VN07xiWUMwMmhEekRBTIKz6v3to_hf48XoYK-9qcDi6t675y1l8JIw", "refresh_token": "eyJzdWIiOiIxZmIyYTg3Mi1mOTc1LTQ0N2MtYjAyOC05Nzk2ZjIwY2FkYjQiLCJlbWFpbCI6ImFkbWluQGFjbWUuY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNhcmxvcyIsImxhc3RfbmFtZSI6IlNpbHZhIn0"}}, "lastActivityAt": 1770841813773}	2026-02-18 20:30:14
JO-fInSCaDZOwfEfBgttUxQJup5buHPg	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T16:41:12.633Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770572313, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770568872627}	2026-02-15 16:41:13
fCfRdqePrU91TCP_OO0_E83PrJQjDu-P	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-17T23:48:55.265Z", "httpOnly": true, "originalMaxAge": 604800000}}	2026-02-17 23:48:57
TjO1-fopw5UxLJtYSsK5ODsGjPrYa1uQ	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T13:09:58.016Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770559687, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770556198015}	2026-02-15 13:09:59
z6L_SpnpfrIHL6IHGmtv4aLsuJSnt2YG	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-20T02:37:26.707Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-requisitante", "email": "requisitante@demo.ahlex.com.br", "last_name": "", "first_name": "Requisitante"}, "expires_at": 1770953838, "access_token": "demo-token-demo-requisitante"}}, "lastActivityAt": 1770950246698}	2026-02-20 02:38:49
LMnBdMWu6dYdK4rvDr5srfXK9bK4pvU_	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T16:27:06.403Z", "httpOnly": true, "originalMaxAge": 604799999}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770571559, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770568026401}	2026-02-15 16:27:07
g42hR3-sOd1wLYjh2RforcWlDFrY7odt	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T01:54:01.974Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-representante", "email": "comercial@fornecedor.demo.ahlex.com.br", "last_name": "Comercial", "first_name": "Representante"}, "expires_at": 1770519228, "access_token": "demo-token-demo-representante"}}, "lastActivityAt": 1770515641973}	2026-02-15 01:54:21
maaFrNm6U0NYLotBC-OXlOxT_h775l3s	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T01:30:59.743Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-representante", "email": "comercial@fornecedor.demo.ahlex.com.br", "last_name": "Comercial", "first_name": "Representante"}, "expires_at": 1770517851, "access_token": "demo-token-demo-representante"}}, "lastActivityAt": 1770514259740}	2026-02-15 01:31:00
fIyZw6WgIFiMjSCWdbHs5eZDTzQ58Cle	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T00:22:25.802Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770772945, "iat": 1770769345, "iss": "https://test-mock-oidc.replit.app/", "jti": "77449bb82734d326ada4f0fedfc921ef", "sub": "vbCmji", "email": "vbCmji@example.com", "auth_time": 1770769345, "last_name": "User", "first_name": "Comprador"}, "expires_at": 1770772945, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwNzY5MzQ1LCJleHAiOjE3NzA3NzI5NDUsInN1YiI6InZiQ21qaSIsImVtYWlsIjoidmJDbWppQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkNvbXByYWRvciIsImxhc3RfbmFtZSI6IlVzZXIifQ.X2OKhoaSwrik2lKeYuYEdTsKm23QNPD0GCSGmXnGQY9z_PCvTPbR9OtQPrW8NqC2iw9UIFdJX5uEqrR83WYPcmWxHrrIh-GyPwTRoMeEsLw6xitMdPjoCu5w_TSQkUPFVh4TuPzoxKakeGLrEfsuEXP14fC7trz-olt8AXot4helRXZpLph306xCPF47_AwOEqmhnl15z5Mvro5KxUiiPKDdIxvjjUmGChUTWqjZ-PUlp8SNq9KJt4Y3Irx5LNlGkR45R_RQuGOl58AxoBEkarzUq8IKScu3GpbxjOj5KPJ5Wi-grq5ElbqnXArUQw1NSpD72P0ZNzlvhDBtqPiepg", "refresh_token": "eyJzdWIiOiJ2YkNtamkiLCJlbWFpbCI6InZiQ21qaUBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJDb21wcmFkb3IiLCJsYXN0X25hbWUiOiJVc2VyIn0"}}}	2026-02-18 00:32:58
04Gwi5AzK_0nBcFR0mjIQISkOGpis7Kg	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T03:10:35.333Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-representante", "email": "comercial@fornecedor.demo.ahlex.com.br", "last_name": "Comercial", "first_name": "Representante"}, "expires_at": 1770782970, "access_token": "demo-token-demo-representante"}}, "lastActivityAt": 1770779435320}	2026-02-18 03:11:36
SOOBT6k4U3H1Pr0dpvg8lnZ_yl6b3oz8	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T11:15:48.399Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770812065, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770808548396}	2026-02-18 11:15:49
xGUYIaJZA8H5TLXlB6zwIgtXvfbFM62j	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T12:02:16.836Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-comprador", "email": "comprador@demo.ahlex.com.br", "last_name": "", "first_name": "Comprador"}, "expires_at": 1770814734, "access_token": "demo-token-demo-comprador"}}, "lastActivityAt": 1770811336835}	2026-02-18 12:02:17
xTBD5knDd20rGQ-Oep_eubWKKdayFr6P	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T22:03:42.842Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770937387, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770933817706}	2026-02-19 22:03:43
xrtHCjx21WIQNf5UimGgIEVnOQCrTWR6	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T14:01:28.792Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770821930, "iat": 1770818330, "iss": "https://test-mock-oidc.replit.app/", "jti": "f577889d2559a78c6a46932f282a1c7d", "sub": "comprador-demo-001", "email": "comprador@demo.ahlex.com.br", "auth_time": 1770818330, "last_name": "Demo", "first_name": "Comprador"}, "expires_at": 1770821930, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODE4MzMwLCJleHAiOjE3NzA4MjE5MzAsInN1YiI6ImNvbXByYWRvci1kZW1vLTAwMSIsImVtYWlsIjoiY29tcHJhZG9yQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNvbXByYWRvciIsImxhc3RfbmFtZSI6IkRlbW8ifQ.nI3ZSbn7fePneruc-nHhAlsqnqc-92HoTamF9vt6Rq-8oaOXD9ZcZxLxcGfz6_zk_dY16yBptmcIdc6DjFjWzpriDjQUonI81uVnmTe4oaR1R016ANIjrdv3B-Cifn6p2Ib2QjCQC2xA9m1WfV5abX_G8ZY-3FLLloNTnVIcFIYL9EId1dUvOtMK4zhtz79uR4ypyd9tfZV3pmj5YByZmKZD3sYFWircuGyy6nc8TQhfqB3-6sO5L7VFcqIC6rvWMCF-VwcctvnTOtS4BqeWplOCEm-taJZWIl0Ge-sTdVzQxIYmArJ3A7CMqmmZDYYGMpAchrToixyxMegbNgLl8w", "refresh_token": "eyJzdWIiOiJjb21wcmFkb3ItZGVtby0wMDEiLCJlbWFpbCI6ImNvbXByYWRvckBkZW1vLmFobGV4LmNvbS5iciIsImZpcnN0X25hbWUiOiJDb21wcmFkb3IiLCJsYXN0X25hbWUiOiJEZW1vIn0"}}, "lastActivityAt": 1770818488792}	2026-02-18 14:01:29
7awZlQ_CjxClj5REhwZO59-XatIfZKLn	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T15:55:53.771Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770828857, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770825353770}	2026-02-18 15:55:54
_A9Q9laHZCbekihW2N65MoHO11JwJ1Ij	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T21:16:06.419Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770848065, "iat": 1770844465, "iss": "https://test-mock-oidc.replit.app/", "jti": "c9649228353bb2b43c859e586830a438", "sub": "1fb2a872-f975-447c-b028-9796f20cadb4", "email": "admin@acme.com.br", "auth_time": 1770844465, "last_name": "Silva", "first_name": "Carlos"}, "expires_at": 1770848065, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODQ0NDY1LCJleHAiOjE3NzA4NDgwNjUsInN1YiI6IjFmYjJhODcyLWY5NzUtNDQ3Yy1iMDI4LTk3OTZmMjBjYWRiNCIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQ2FybG9zIiwibGFzdF9uYW1lIjoiU2lsdmEifQ.HcCc478aClULUS478uY6NNY4_UiAkgY6dBvz1RkhD6kaOLO8iQkVWzV_uv1VxiqUulrJAtBj2ASGGqeo0ViRqQj2tFRk3LtAFIu2mN3uygVHDuS3WRVCJCyM3mfs_dqdleY3IYT3pj58GCLJGwLxS0NVGy1bqznO7GfqYS2OgqhrhNAqqF_EtxTeyZdMZiZYmt_htSi67NpDBm1b0R5tKgYiDTSgNiuiARbXqihQv0NbSh8lZqA8vKU-k7F_0TNnF8YudD_kHaX0Ezzrh8pVmEQfha2iSQ9eohxszg3NUWjCrhOBxV9Gd0hveS9mcoiIc1Mik7hhqRmNgNJqIRPcNg", "refresh_token": "eyJzdWIiOiIxZmIyYTg3Mi1mOTc1LTQ0N2MtYjAyOC05Nzk2ZjIwY2FkYjQiLCJlbWFpbCI6ImFkbWluQGFjbWUuY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNhcmxvcyIsImxhc3RfbmFtZSI6IlNpbHZhIn0"}}, "lastActivityAt": 1770844566368}	2026-02-18 21:16:07
XgwFjzoNfcsMCPeIToPTKbbqPioQaT9Y	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T03:10:44.832Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770782896, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770779444830}	2026-02-18 03:11:45
lI74jB2REOdXUXaOeyyxObE7683uH6Hd	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-20T02:32:30.555Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-requisitante", "email": "requisitante@demo.ahlex.com.br", "last_name": "", "first_name": "Requisitante"}, "expires_at": 1770953543, "access_token": "demo-token-demo-requisitante"}}, "lastActivityAt": 1770949950554}	2026-02-20 02:34:01
Mntn6w10W1DHEYX2rMdvyRCZOm3EAb5i	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-20T02:21:52.766Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770952904, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770949312765}	2026-02-20 02:23:23
FaMIKHPbdHIgW7k6albJ7y_f6TtaznVh	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-20T02:29:13.708Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-requisitante", "email": "requisitante@demo.ahlex.com.br", "last_name": "", "first_name": "Requisitante"}, "expires_at": 1770953339, "access_token": "demo-token-demo-requisitante"}}, "lastActivityAt": 1770949753707}	2026-02-20 02:29:14
rIVZwppStqf0MxhgLtiZPa1KnXj4ImIX	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T02:35:32.128Z", "httpOnly": true, "originalMaxAge": 604799999}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770780848, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770777332128}	2026-02-18 02:35:33
nA9a2LZNQI3xLAQ9he--NDleLFUMveBv	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T00:06:55.235Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770771990, "iat": 1770768390, "iss": "https://test-mock-oidc.replit.app/", "jti": "9092adb781d3b34387a31307c22016f1", "sub": "GB3H61", "email": "supplier_KRZAez@test.com", "auth_time": 1770768390, "last_name": "Fornecedor", "first_name": "Teste"}, "expires_at": 1770771990, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwNzY4MzkwLCJleHAiOjE3NzA3NzE5OTAsInN1YiI6IkdCM0g2MSIsImVtYWlsIjoic3VwcGxpZXJfS1JaQWV6QHRlc3QuY29tIiwiZmlyc3RfbmFtZSI6IlRlc3RlIiwibGFzdF9uYW1lIjoiRm9ybmVjZWRvciJ9.cpZaXpI7rHNUIyIq-qSjgyufzQwDmGbjWaColgphltYrve4v5bKcFvT5xO2EolEdH28kqGl58p-gb-I8gqfMe4vRT_jZnQ4YbIjIzJS_toHLOUkPdP95CTzqktgo1zyvCtl9VsVXT_ofkHAOs3mW36X49KeEMRsIcCjConOgNUij_upTuqUeOlNe5fQHhF-aUDOytzaVfVL8a0pdAo-NjwJWPlAj-UEvyWl-sDTYpSWfJVPezrSOdbDHWIebDjMijkjfML0dxH3Ba1PkqWObWYOOIZbB4yhx8Qesjk-aC7dtVgAnXIfZseoo4ISXmHhgouSWosCIQ9m-1PugQhTdWw", "refresh_token": "eyJzdWIiOiJHQjNINjEiLCJlbWFpbCI6InN1cHBsaWVyX0tSWkFlekB0ZXN0LmNvbSIsImZpcnN0X25hbWUiOiJUZXN0ZSIsImxhc3RfbmFtZSI6IkZvcm5lY2Vkb3IifQ"}}, "lastActivityAt": 1770768415234}	2026-02-18 00:07:56
fmzYXubE0JayI6f9g7W8BR1NHKaWEAZw	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T03:07:43.852Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770782863, "iat": 1770779263, "iss": "https://test-mock-oidc.replit.app/", "jti": "97f897a9c9b33b7b5f54cef739456f48", "sub": "pKWPfY", "email": "pKWPfY@example.com", "auth_time": 1770779263, "last_name": "User", "first_name": "Admin"}, "expires_at": 1770782863, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwNzc5MjYzLCJleHAiOjE3NzA3ODI4NjMsInN1YiI6InBLV1BmWSIsImVtYWlsIjoicEtXUGZZQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkFkbWluIiwibGFzdF9uYW1lIjoiVXNlciJ9.SzrfCByzq2tO10d068J5g586_HSS2XmssQzlAjjakT_8QafjunALJUqA2eY_lpx-WtEHmz-5vHdmhHsfic7wSCgTKtemMdwOwRwarWFKqB7_OJXWD1_Oag3-ku4r2ss07gwWEJrPwK95NQ3aC6YLec_kF-F0js2uY0ekixcY3KTOobV7WyEJ72GNxm_EDfvglKaDU5T0oEsB1vzmb2b4zaWpjQ4OtgbNriz0dP0ySabgAp8xxDNUBQKWyv-QQTPX5NFu9YgP3i3T60z8RIJopnWMwuMN6TFTuJSN3NXP9OfNcc-VkYqSoAStlcs2pYvNAFP09nEnewSab8eTxBq2ag", "refresh_token": "eyJzdWIiOiJwS1dQZlkiLCJlbWFpbCI6InBLV1BmWUBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJBZG1pbiIsImxhc3RfbmFtZSI6IlVzZXIifQ"}}}	2026-02-18 03:11:46
DfzbXMG-wug_-l2dLJsnZohaxPcDhDUR	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T16:41:33.070Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770831677, "iat": 1770828077, "iss": "https://test-mock-oidc.replit.app/", "jti": "859fb328877ed35ccd6bab27ca6564c0", "sub": "3e409916-9e6e-4258-9ac7-3570d2061eda", "email": "admin@demo.ahlex.com.br", "auth_time": 1770828077, "last_name": "Demo", "first_name": "Admin"}, "expires_at": 1770831677, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODI4MDc3LCJleHAiOjE3NzA4MzE2NzcsInN1YiI6IjNlNDA5OTE2LTllNmUtNDI1OC05YWM3LTM1NzBkMjA2MWVkYSIsImVtYWlsIjoiYWRtaW5AZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW4iLCJsYXN0X25hbWUiOiJEZW1vIn0.D4ZEPrmJFTA1ELOw-6jeaUDfHEU5YG644eacrYAKG7fCT2p2JuH4t7wSEOrFUuYtQbopmhfC_-g5bwNpAycdmUt9ZS1bRUYltUDEIDyFvL_pTVZ0mIXxmgCc3pjOK3vvAatCeYXVwySsw0MTattGpMLMocIzs7rKURP9oEgQxO_7Wi5Qm_GZVBgXtunA8PHRYegG8c3Ih0azNWZO2hrPE401XKVLDZb57Pnn-HO68O2cChSbtFJX6JVbIje_Rx9QzTTU2jKWk6Nlj5u2pynQyVgC4CYNH12KImiRS2Gy1RUhep1wmn5UtCpQSaMMivzvCabwMtCLSiAclyKQOUlUHA", "refresh_token": "eyJzdWIiOiIzZTQwOTkxNi05ZTZlLTQyNTgtOWFjNy0zNTcwZDIwNjFlZGEiLCJlbWFpbCI6ImFkbWluQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkFkbWluIiwibGFzdF9uYW1lIjoiRGVtbyJ9"}}, "lastActivityAt": 1770828093066}	2026-02-18 16:42:33
9aBhGmgGTFTGNPTdndh6vMkGYgMfnVhe	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T02:52:48.119Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770781968, "iat": 1770778368, "iss": "https://test-mock-oidc.replit.app/", "jti": "b022db7db9fdaf2b8b82457f6a69a23e", "sub": "FBsDDn", "email": "FBsDDn@example.com", "auth_time": 1770778368, "last_name": "User", "first_name": "Supplier"}, "expires_at": 1770781968, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwNzc4MzY4LCJleHAiOjE3NzA3ODE5NjgsInN1YiI6IkZCc0REbiIsImVtYWlsIjoiRkJzRERuQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IlN1cHBsaWVyIiwibGFzdF9uYW1lIjoiVXNlciJ9.sxXSvwA0whhqfB4rz6EHJwsd8oC06drUWA84J76QLGW9ZFNjvamQEM0zmKHDG7gCn7dbV2l99CK6T3KHxWNHbBTDUogvv2z4Bj9BF8M_FGQGuYVaqTquOyKgWcWd6KXdIU4xsUngY5uSoaeqBH1HFQWma-rOIqlO4h-fLm-qiNy0rV4mFTBKENkP3J0xoILSbqxEc1GXmK1yHQFL4o1ZcZkYGeOEsSEXufiRkNF3hgjHi0Wr56GVRsiLf-poLGZp47JUQ8dG55QYi4KCZgxHx3nVYUKrNbnSCB8kvdXycacnF0VlO9RMAWVPZ6V4BqAq2qbdlBfrUsDfib7C1RLL4A", "refresh_token": "eyJzdWIiOiJGQnNERG4iLCJlbWFpbCI6IkZCc0REbkBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJTdXBwbGllciIsImxhc3RfbmFtZSI6IlVzZXIifQ"}}}	2026-02-18 02:52:59
04gzQXRT4IDW2TWvjUjMxDUuNxfvOkkE	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T21:24:07.666Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770848543, "iat": 1770844943, "iss": "https://test-mock-oidc.replit.app/", "jti": "93c38e9a233cad42c021ef10763d0127", "sub": "1fb2a872-f975-447c-b028-9796f20cadb4", "email": "admin@acme.com.br", "auth_time": 1770844943, "last_name": "Silva", "first_name": "Carlos"}, "expires_at": 1770848543, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODQ0OTQzLCJleHAiOjE3NzA4NDg1NDMsInN1YiI6IjFmYjJhODcyLWY5NzUtNDQ3Yy1iMDI4LTk3OTZmMjBjYWRiNCIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQ2FybG9zIiwibGFzdF9uYW1lIjoiU2lsdmEifQ.S0MimKfU-n9Wvbd0412U7_ndw3fLPkcswYUdnAyj2pyk6e0msvi0BzZ2iWNMUIvFSCtK0Mw5FeZZY1ct72VpUWOmhqG10awm-vVsITw_fl1OAnXZ9wTbe6jMxOXNl10a1ExKTi4MqKg5wv2TkyUhzLc8D9BsU5q0LNmtdewY7TsXPbyOElGsPKmR596GVsan7hRzd_6h51SeLj8OuhG9RjLQCYwZDq94_9-g1DJwMKqPwyLVdiYqOS2ZjBNtkIt-zS_eg9hYOUkIC2i1l2QCDby_0Ocbo2v_7fXoAZdBTlr63KpNaJ_sUYL_HhDy7pGc0p53VXbYK3NTdcQFX0JBbw", "refresh_token": "eyJzdWIiOiIxZmIyYTg3Mi1mOTc1LTQ0N2MtYjAyOC05Nzk2ZjIwY2FkYjQiLCJlbWFpbCI6ImFkbWluQGFjbWUuY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNhcmxvcyIsImxhc3RfbmFtZSI6IlNpbHZhIn0"}}, "lastActivityAt": 1770845047664}	2026-02-18 21:24:27
rgdk6LMHqXfCxGOmjyOKgi-oHR6oOQtk	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T16:25:09.103Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770830648, "iat": 1770827048, "iss": "https://test-mock-oidc.replit.app/", "jti": "fa3ded06300681d2cfe5ad250d17b871", "sub": "3e409916-9e6e-4258-9ac7-3570d2061eda", "email": "admin@demo.ahlex.com.br", "auth_time": 1770827047, "last_name": "Demo", "first_name": "Admin"}, "expires_at": 1770830648, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODI3MDQ4LCJleHAiOjE3NzA4MzA2NDgsInN1YiI6IjNlNDA5OTE2LTllNmUtNDI1OC05YWM3LTM1NzBkMjA2MWVkYSIsImVtYWlsIjoiYWRtaW5AZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW4iLCJsYXN0X25hbWUiOiJEZW1vIn0.clmR5ZnMS_j0-ztQRdzwPOMmDbKkOBu9GgzelzV9TD7IScflMZjpJYlQIFXamLdOA_4BpDwQCFPOJg-SdRpjz-5iM5TBy9fo9--VKKX78AeA7jjgGrFwMqTrVFmQth2q-_scxtC9rXLbGBBN6CshcaAZqW_m7RFShSW-x5yas5lI9SHow6jhn3k8tHM2PUfHSsXZrN9gz8eUG5BtEt1OL2PX-UxF_p2g1oXbn9W4bwOmZJcHis6qiSTEYDNLMEuocg5nToo_dHWCfvUdCm2y_cBCac32EF1sUX_6n2Cs06CN5y3spo-JQarJvySyrn9uuut-Gf_CVynC3ZtbmwHKtg", "refresh_token": "eyJzdWIiOiIzZTQwOTkxNi05ZTZlLTQyNTgtOWFjNy0zNTcwZDIwNjFlZGEiLCJlbWFpbCI6ImFkbWluQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkFkbWluIiwibGFzdF9uYW1lIjoiRGVtbyJ9"}}, "lastActivityAt": 1770827109102}	2026-02-18 16:25:10
cSTkY7ppPw7JvplxDMqN8LBBBtewg0CI	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T18:44:52.337Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770839074, "iat": 1770835474, "iss": "https://test-mock-oidc.replit.app/", "jti": "1a34c5d93d61deee51b09d48b81e06eb", "sub": "2eb3856e-18ac-45fa-aec6-48fae1350918", "email": "admin@fornecedor.demo.ahlex.com.br", "auth_time": 1770835474, "last_name": "Fornecedor", "first_name": "Admin"}, "expires_at": 1770839074, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODM1NDc0LCJleHAiOjE3NzA4MzkwNzQsInN1YiI6IjJlYjM4NTZlLTE4YWMtNDVmYS1hZWM2LTQ4ZmFlMTM1MDkxOCIsImVtYWlsIjoiYWRtaW5AZm9ybmVjZWRvci5kZW1vLmFobGV4LmNvbS5iciIsImZpcnN0X25hbWUiOiJBZG1pbiIsImxhc3RfbmFtZSI6IkZvcm5lY2Vkb3IifQ.tZdmccHd5XS5WWFclnhMPUEOZWx8C7WPI9sLvxP80UXYo94WHO8JxXr_FsOwBswFYEBrUO_BuPnhg62O4rUjqZ7R4ucwGoso8hjZ1BI4LG6qGGqc69_Ave14kU6iGnSTMCx8_WjKYV-MBqSqPO4rJ-PNjB9xopMsc2P7dkQBJxmFIUxCie0Sgze65PW3In3rUvvZX43SxTaHYlAznSuF0VhAi3OVSoAjmFQiwMnK2rSxY4sYEPDQtstYY0LtD66SW9fdSr6KxOGkVe_zueLyV3QiCq1ZdcQRGJ645kmjh2Eas5tinI2q9NLq5czvpzR1gzstuIofxfRFbM_VU-tuag", "refresh_token": "eyJzdWIiOiIyZWIzODU2ZS0xOGFjLTQ1ZmEtYWVjNi00OGZhZTEzNTA5MTgiLCJlbWFpbCI6ImFkbWluQGZvcm5lY2Vkb3IuZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW4iLCJsYXN0X25hbWUiOiJGb3JuZWNlZG9yIn0"}}, "lastActivityAt": 1770835492327}	2026-02-18 18:47:53
hy0qH0HLuQ2tFfbQ8hIDS7U4iYfB7omT	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T02:23:17.470Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770866098, "iat": 1770862498, "iss": "https://test-mock-oidc.replit.app/", "jti": "6f14bdaa193d8dd8451d20e3117113e9", "sub": "1fb2a872-f975-447c-b028-9796f20cadb4", "email": "admin@acme.com.br", "auth_time": 1770862498, "last_name": "Silva", "first_name": "Carlos"}, "expires_at": 1770866098, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODYyNDk4LCJleHAiOjE3NzA4NjYwOTgsInN1YiI6IjFmYjJhODcyLWY5NzUtNDQ3Yy1iMDI4LTk3OTZmMjBjYWRiNCIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQ2FybG9zIiwibGFzdF9uYW1lIjoiU2lsdmEifQ.h4vsmbs2l-RXcKAygrkGmTIrc9LXtPHGnksoVGEnIyL4eYRjZ_2Yh03-JqO_jwGSB8bcBeYj_e52LtnU7iFhbwiPcLSXiFzI1vquSlKiMSfkMm0R3cAoY_cYVSZeG7Yzgo5OfBb-qmwXZ4mI4XmjAkmVkd21FNGLo9CEp10FnMzK2LX-JD3rEAsRDMyRZ70rf2SLeKWS-e8ZHaZ1-1hcKM5_Wdl91PivUhMC9ReO2TsU3T1HsApv6SKSqnsT83uLHNFCqqJ1XFMh3yFba_yPkrWGaanM8fs7YYxOkG8R42_T0xGxHq3-n5REcxbolIy1uCyzSWs3MqIhwf63qDpcHA", "refresh_token": "eyJzdWIiOiIxZmIyYTg3Mi1mOTc1LTQ0N2MtYjAyOC05Nzk2ZjIwY2FkYjQiLCJlbWFpbCI6ImFkbWluQGFjbWUuY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNhcmxvcyIsImxhc3RfbmFtZSI6IlNpbHZhIn0"}}, "lastActivityAt": 1770862997469}	2026-02-19 02:23:48
2ygHjumeC7gcljJrrgPcFdb6Lbbex-zP	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T21:20:11.504Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770848295, "iat": 1770844695, "iss": "https://test-mock-oidc.replit.app/", "jti": "80405990490d03b806065744be57e09a", "sub": "1fb2a872-f975-447c-b028-9796f20cadb4", "email": "admin@acme.com.br", "auth_time": 1770844695, "last_name": "Silva", "first_name": "Carlos"}, "expires_at": 1770848295, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODQ0Njk1LCJleHAiOjE3NzA4NDgyOTUsInN1YiI6IjFmYjJhODcyLWY5NzUtNDQ3Yy1iMDI4LTk3OTZmMjBjYWRiNCIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQ2FybG9zIiwibGFzdF9uYW1lIjoiU2lsdmEifQ.df674OtLSV2M7pW2WHs6TTSfTQTBUuokhJSYJfiQTsh3soG1d3oCoIOdlER17lyXjX1VmWZ7LIv673-55zsiDTPORhEDymNZA3MbUd5BUq9Nw4RJ5D8m9ujl4AGdz1xdtXGoXf4RF4L4yKDtsIYDm96XOCD3VjdlKOdmbBpr9qVLRyHTl8aMXoMYUb-dI0EcgGy1gMr5p5jc7f8WbKoDu5Uft6DBjQ-Fnc3RaP9zwzG8d3na5bBhQtEciJt73zvemA1xM7lj_iYipzOz5og4isFBsP_-Ta0keGA7eRmVG7_t-QkdsassZS7L36siogsI1hVgQcSeIWOA3m5ORrg9tw", "refresh_token": "eyJzdWIiOiIxZmIyYTg3Mi1mOTc1LTQ0N2MtYjAyOC05Nzk2ZjIwY2FkYjQiLCJlbWFpbCI6ImFkbWluQGFjbWUuY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNhcmxvcyIsImxhc3RfbmFtZSI6IlNpbHZhIn0"}}, "lastActivityAt": 1770844811309}	2026-02-18 21:20:30
Vl32o4V0Lgc3nVrPD01p1uBhvbo9CTbH	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T21:12:07.544Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770847803, "iat": 1770844203, "iss": "https://test-mock-oidc.replit.app/", "jti": "f14d37d4828bef18ec7d7f65624eaf93", "sub": "1fb2a872-f975-447c-b028-9796f20cadb4", "email": "admin@acme.com.br", "auth_time": 1770844203, "last_name": "Silva", "first_name": "Carlos"}, "expires_at": 1770847803, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODQ0MjAzLCJleHAiOjE3NzA4NDc4MDMsInN1YiI6IjFmYjJhODcyLWY5NzUtNDQ3Yy1iMDI4LTk3OTZmMjBjYWRiNCIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQ2FybG9zIiwibGFzdF9uYW1lIjoiU2lsdmEifQ.c136ImPZphcfpnqINbeVYbEzV08YvGZy89Lo8VHBziVqCLlk07oiLASQWZlpUtHKsLctKDBZjqEB3P8WgEmkhFeISLzTi03w-4Gsd7b7WM92sNvfsyDVmDYabva_A6gm3hwfJ-9yA5WiFMXD08ulir-TCcAUXCYsikx-u9a-KYyNMgtodSQ6FkqCztNcyD_-uSaTsCRdNxBtudqGsVZIWjJOxFWJXKWzMzTG7Vfk0s-4TH1ZLyHyZ4CMTuPbotPmx-zQKXtQSQH2xrHr1aE8Apo0cSXitMb_LkvK8rYBjKgJz2oek2GcfLTwcwKDxY8ErSmF_QpfuDIxps7hQxC0iQ", "refresh_token": "eyJzdWIiOiIxZmIyYTg3Mi1mOTc1LTQ0N2MtYjAyOC05Nzk2ZjIwY2FkYjQiLCJlbWFpbCI6ImFkbWluQGFjbWUuY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNhcmxvcyIsImxhc3RfbmFtZSI6IlNpbHZhIn0"}}, "lastActivityAt": 1770844327537}	2026-02-18 21:12:41
FY10h3IDgJ-BQMji2oO78UzmUyHb41gy	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T14:46:22.823Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770824692, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770821182822}	2026-02-18 14:46:23
q9xdnG7SvRyaVtU_zsZ0YtIeq6R4hf89	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T18:55:35.558Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770839654, "iat": 1770836054, "iss": "https://test-mock-oidc.replit.app/", "jti": "e232d5ebe57d876bda90a3f0ce56e443", "sub": "1fb2a872-f975-447c-b028-9796f20cadb4", "email": "admin@acme.com.br", "auth_time": 1770836054, "last_name": "Silva", "first_name": "Carlos"}, "expires_at": 1770839654, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODM2MDU0LCJleHAiOjE3NzA4Mzk2NTQsInN1YiI6IjFmYjJhODcyLWY5NzUtNDQ3Yy1iMDI4LTk3OTZmMjBjYWRiNCIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQ2FybG9zIiwibGFzdF9uYW1lIjoiU2lsdmEifQ.j5msIm0OINj1HqYyD-MoR_9hXgdM0yApfaVX74_x5KjwDQO6Q5FlQilgvZq-mie9ABKrc7fxMxkroZmUNTYnkVo_ho2j5ag66hjI8raEzGMEzgHd0ct5d8HhGlIbTMax6Nu4LUABu4Ik7U804mFxhUkosYNJmnzM09RJ50zRwoa4TpU22GP1glOLncqH03LbXRLszVX_SV0Z5yANn_QZAW7lJ93IpgwlRPvmK9hOnirIlw2nujHLdnNgPPFmYqcmesrq9A2qamOvy2FZP2UF2oSvyxsy6yJ2PcNoQrDBV6yphmjKA-zlwhEsO5MrnQCdpoShxyWpm5kqmmumqVgvcA", "refresh_token": "eyJzdWIiOiIxZmIyYTg3Mi1mOTc1LTQ0N2MtYjAyOC05Nzk2ZjIwY2FkYjQiLCJlbWFpbCI6ImFkbWluQGFjbWUuY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNhcmxvcyIsImxhc3RfbmFtZSI6IlNpbHZhIn0"}}, "lastActivityAt": 1770836135556}	2026-02-18 18:55:36
ESBOLjHaOTDUqyZJwNnkw3tswprX8Hox	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T20:37:59.483Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770845755, "iat": 1770842155, "iss": "https://test-mock-oidc.replit.app/", "jti": "51ea146dab0365e9f7d3d9678b4eec50", "sub": "1fb2a872-f975-447c-b028-9796f20cadb4", "email": "admin@acme.com.br", "auth_time": 1770842155, "last_name": "Silva", "first_name": "Carlos"}, "expires_at": 1770845755, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODQyMTU1LCJleHAiOjE3NzA4NDU3NTUsInN1YiI6IjFmYjJhODcyLWY5NzUtNDQ3Yy1iMDI4LTk3OTZmMjBjYWRiNCIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQ2FybG9zIiwibGFzdF9uYW1lIjoiU2lsdmEifQ.m5Up0Mosm5wm-mbu6vPLqbmZ2IaBrEdwB-HGS4f1eGEpJ_KDmRSzhtWnbn_bS83jZyZLXvJ8Gq5zoormHq8tJ029laszJk0eemTxfucXGz0-M7lgbfaYuYnIIGzl6JZZ2tkTgkD6yDgcDWFyU_SpnQz4ijK1Y-xXQQ8uCE89RZINpd4GLV7kbndrlIqIxt9Ouwbphd-1hdP-dx74H0RHHJKKMAQz97x-fhPDxc10occ17UVjfhicyWizNrhr_kf3zenqohjwR9AgXMPe5cyTeNKd9b5_FyHjMozyf9s32sP4MKo0YOJq4GsJpJkfvisicIgyagq3psH6XbQmVBrYKg", "refresh_token": "eyJzdWIiOiIxZmIyYTg3Mi1mOTc1LTQ0N2MtYjAyOC05Nzk2ZjIwY2FkYjQiLCJlbWFpbCI6ImFkbWluQGFjbWUuY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNhcmxvcyIsImxhc3RfbmFtZSI6IlNpbHZhIn0"}}, "lastActivityAt": 1770842279482}	2026-02-18 20:38:00
tchBlYcBSNtSOMg7hZuja66ZVX8oLTIo	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T20:34:22.734Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770845634, "iat": 1770842034, "iss": "https://test-mock-oidc.replit.app/", "jti": "181b84825a7421c61b560991ac81f642", "sub": "1fb2a872-f975-447c-b028-9796f20cadb4", "email": "admin@acme.com.br", "auth_time": 1770842034, "last_name": "Silva", "first_name": "Carlos"}, "expires_at": 1770845634, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODQyMDM0LCJleHAiOjE3NzA4NDU2MzQsInN1YiI6IjFmYjJhODcyLWY5NzUtNDQ3Yy1iMDI4LTk3OTZmMjBjYWRiNCIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQ2FybG9zIiwibGFzdF9uYW1lIjoiU2lsdmEifQ.D-jivq2qQsl-rcD4QmILDJq2B8lmO3h5KF8157pWFSPNQqsjkFThrTPwlp9yA36U7HUMM3fX_E4q8_dh_TpLg9hxpEw1eWrRu46V-CnlvyDz8hhv1LGQipJKZkSsVDvTFvuWQBmsNg29kaMv9_RUztObgGdfBitCyaqKhyOMJ9n5ebwFrx4MgFpy1DP6y08JKNptHr0ApRuYiSUitZN_PEuZ8zeX5mY-2JlqaQhQMPpj1g8d5iRE-2BbaR-oDbZKXSZZTR0OQa37Z04k9QmVZQ4ph-LzmZZ4C7HnVQOTAp-HsX4XOliXMWvqWXnk8NIVJpFA-p2VDXQCiF8AtwwNdg", "refresh_token": "eyJzdWIiOiIxZmIyYTg3Mi1mOTc1LTQ0N2MtYjAyOC05Nzk2ZjIwY2FkYjQiLCJlbWFpbCI6ImFkbWluQGFjbWUuY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNhcmxvcyIsImxhc3RfbmFtZSI6IlNpbHZhIn0"}}, "lastActivityAt": 1770842062699}	2026-02-18 20:34:33
o7kSzDZWp82LxaieLxFbsDt3AtgsAdVn	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T17:17:28.613Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770919872, "iat": 1770916272, "iss": "https://test-mock-oidc.replit.app/", "jti": "07a674c4724154186a2142fc4dc2f679", "sub": "3e409916-9e6e-4258-9ac7-3570d2061eda", "email": "admin@demo.ahlex.com.br", "auth_time": 1770916272, "last_name": "Demo", "first_name": "Administrador"}, "expires_at": 1770919872, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwOTE2MjcyLCJleHAiOjE3NzA5MTk4NzIsInN1YiI6IjNlNDA5OTE2LTllNmUtNDI1OC05YWM3LTM1NzBkMjA2MWVkYSIsImVtYWlsIjoiYWRtaW5AZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW5pc3RyYWRvciIsImxhc3RfbmFtZSI6IkRlbW8ifQ.DnAJfxGTCS3APDpXCJxlA61f-cP_dNy_IhXIT2lBFQd9W1fJV0Me6MtSuDS8-KnSfE6lu5qLVXCySYvcCGNtq25M1D4CfGWv9LAlb7BDZw5NUWS8OqoSyyQV-vK6QkSEUNB65swBsMoRTKCCJPiL_5a9m_XkFAJyXw_hbcMUQkpm9GGEXcdDi0uvmKHRFZN0L42YlGiwx6DsTdnAh2IXLiwRwwfTw40mE7OVkSAmF9k1LATzzYv2xHlCCRuzLboSdxPki0oqscV1_KmQo_NL0JfcoyvLzc1VNc6S8l68QjcrVHQ8JoTfBGpmSngnMV5pj9bBK8PaQZWk3wvddyM6uA", "refresh_token": "eyJzdWIiOiIzZTQwOTkxNi05ZTZlLTQyNTgtOWFjNy0zNTcwZDIwNjFlZGEiLCJlbWFpbCI6ImFkbWluQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkFkbWluaXN0cmFkb3IiLCJsYXN0X25hbWUiOiJEZW1vIn0"}}, "lastActivityAt": 1770916648612}	2026-02-19 17:17:29
crK1Z9Sn2uXsSblPFFqn5xUvPHBfOiMX	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T20:33:48.902Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770931922, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770928428900}	2026-02-19 20:34:09
mxQqN1n8tLBwIa82ODmP0Jo9R925tft4	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T18:51:46.005Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770925905, "iat": 1770922305, "iss": "https://test-mock-oidc.replit.app/", "jti": "b49e75b6eb0a5886509de210faf38a0c", "sub": "test-onboarding-user-BGha9h", "email": "onboarding-test-GydddP@demo.ahlex.com.br", "auth_time": 1770922305, "last_name": "Usu�rio", "first_name": "Novo"}, "expires_at": 1770925905, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwOTIyMzA1LCJleHAiOjE3NzA5MjU5MDUsInN1YiI6InRlc3Qtb25ib2FyZGluZy11c2VyLUJHaGE5aCIsImVtYWlsIjoib25ib2FyZGluZy10ZXN0LUd5ZGRkUEBkZW1vLmFobGV4LmNvbS5iciIsImZpcnN0X25hbWUiOiJOb3ZvIiwibGFzdF9uYW1lIjoiVXN177-9cmlvIn0.G8o5st8pWdkHZCl-E5AYJ9l7rtxxvI6N8npWSljGTeNnUQnx9W-qpgZB10PfVYtL-5MQK0KfeBH1DBim66HCDlU4F0pYy3BNRXYtmHCJZ4F3GQr_IfPZ1v9Etl_U9HNjl5zsXXKdG8vwvmUlPpzonoDWgEvF1jTcdh7ZM9Ju3ZBzhiHFwIexkSMN79VsyfP7RYU_EauIsfONjF0Fe6oGNcl9biv2jHHKwyjrjRkrr6n5L6ZIcrwMVmJYi6hqpAWI4zHhBBLeYl6f9_2IYhYg_1nB9yJor1025oUpPDwTVxjKPsldVb8k6i4I5kqwlEjCdhpwpI2ckiT3h8Ri3BKexg", "refresh_token": "eyJzdWIiOiJ0ZXN0LW9uYm9hcmRpbmctdXNlci1CR2hhOWgiLCJlbWFpbCI6Im9uYm9hcmRpbmctdGVzdC1HeWRkZFBAZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiTm92byIsImxhc3RfbmFtZSI6IlVzde-_vXJpbyJ9"}}}	2026-02-19 18:55:37
D-2NDZIkuTxfbNfUHbZK9lVfe666kqCE	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T14:31:47.779Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770823796, "iat": 1770820196, "iss": "https://test-mock-oidc.replit.app/", "jti": "e3bf43b08340d975d88010e9143732c4", "sub": "22903862-c700-411d-8942-8d81603e1b3c", "email": "comprador@demo.ahlex.com.br", "auth_time": 1770820196, "last_name": "Demo", "first_name": "Comprador"}, "expires_at": 1770823796, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODIwMTk2LCJleHAiOjE3NzA4MjM3OTYsInN1YiI6IjIyOTAzODYyLWM3MDAtNDExZC04OTQyLThkODE2MDNlMWIzYyIsImVtYWlsIjoiY29tcHJhZG9yQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNvbXByYWRvciIsImxhc3RfbmFtZSI6IkRlbW8ifQ.KTEE4WYTzEM8tg6npKbgzpzELEhUEdnYYyqxb48XfWkFUvHNw6_zDUoMceBZuMnsFhvUP5TC1pqJhdO1wL-zVLJ1iczizVplDmTQJ2_CmQvH5k3rDF2qqhvuO01pCbUmFh4PZcfgFOOOUzMvh2c485us-J2RznCfPPwpzCPuAsBFcEEEPVqO7KjAtuYmZ6gtvGTFgLNq4BuwwnRprV7rXso_SC5BSXq8ln-DrYG3GvLgjD84_arHbEjtm2vVcVlue3uKwHEjml2wFMQufkG7PAMPd75KqqQgVGcC8X9d5HFF4H_wp9f12FK0mAiS-IjEcToVvxnuhWXHFkClzR0cuw", "refresh_token": "eyJzdWIiOiIyMjkwMzg2Mi1jNzAwLTQxMWQtODk0Mi04ZDgxNjAzZTFiM2MiLCJlbWFpbCI6ImNvbXByYWRvckBkZW1vLmFobGV4LmNvbS5iciIsImZpcnN0X25hbWUiOiJDb21wcmFkb3IiLCJsYXN0X25hbWUiOiJEZW1vIn0"}}, "lastActivityAt": 1770820307681}	2026-02-18 14:31:48
vPM-sGhHZZor4ShShN2hd5jGg61arvZF	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T19:34:49.150Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770842050, "iat": 1770838450, "iss": "https://test-mock-oidc.replit.app/", "jti": "1cf59da8c2275c9bc9b460bd93ac5eb3", "sub": "1fb2a872-f975-447c-b028-9796f20cadb4", "email": "admin@acme.com.br", "auth_time": 1770838450, "last_name": "Silva", "first_name": "Carlos"}, "expires_at": 1770842050, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODM4NDUwLCJleHAiOjE3NzA4NDIwNTAsInN1YiI6IjFmYjJhODcyLWY5NzUtNDQ3Yy1iMDI4LTk3OTZmMjBjYWRiNCIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQ2FybG9zIiwibGFzdF9uYW1lIjoiU2lsdmEifQ.KZH7IYlXcXIwVh8x83lK3xKzLfxN6uFUPlUarE_vNeNCdg018K1I7LhK0xyzG130qKs5n5lkoRBiDWo6GK9yojwqxG0cKnpjYUCuhcvV4d_ojhgmTNoS29SNVPyBGLtQkWIIMJADmpr1tYAVezCpWVdxA9iznqwuhUeLkp5j3puGdxIOVD7QPflcf4LzkefpOnVyf4F8WOygsi6zH-lEmiWP6gNU3hpLIP6F2MHCoORfieRTApCKDuz-5_CWV4h81TWvwrEWREMTbB921HrqscZdomGB6xHykf_ehdzygs3qKGSuNdUCBYTjSe-HNr8ER32woJPV1k-Ur-X00hxWJg", "refresh_token": "eyJzdWIiOiIxZmIyYTg3Mi1mOTc1LTQ0N2MtYjAyOC05Nzk2ZjIwY2FkYjQiLCJlbWFpbCI6ImFkbWluQGFjbWUuY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNhcmxvcyIsImxhc3RfbmFtZSI6IlNpbHZhIn0"}}, "lastActivityAt": 1770838489089}	2026-02-18 19:35:29
MrxOkm3aoFvJo-HOxOHpy9cwsIs-Lm4H	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T13:45:13.607Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770907406, "iat": 1770903806, "iss": "https://test-mock-oidc.replit.app/", "jti": "13eae547f141eaf09f44dfd281fccbd4", "sub": "3e409916-9e6e-4258-9ac7-3570d2061eda", "email": "admin@demo.ahlex.com.br", "auth_time": 1770903806, "last_name": "Demo", "first_name": "Administrador"}, "expires_at": 1770907406, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwOTAzODA2LCJleHAiOjE3NzA5MDc0MDYsInN1YiI6IjNlNDA5OTE2LTllNmUtNDI1OC05YWM3LTM1NzBkMjA2MWVkYSIsImVtYWlsIjoiYWRtaW5AZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW5pc3RyYWRvciIsImxhc3RfbmFtZSI6IkRlbW8ifQ.BbvQ0AGVPBCCZWruhFYULSdF8Tz31GQT6aNRAF97BdfZwht-7VGZV_L8qOHwHJ9jtXg-dtkDAa2asN0RCIZP20Bw6KHT2EERC1AwXpDCGpSG1R8jjtrYaZokmIXqHrpStZ_Z_SC1R1mJkpHoirGb67xb8DoV91luXjHcwip-DnJWhc867M3AhKVwS5A86R_AUY24Lk8rtlz-zk-cDSPrTjDmGahQ49Le-gNE_DpMrFBsnc1hWVfzlIJF9RpIGVQirR9ARHu5bc0-yIMzWiOnqv5ONRhztUkUr4JJ99T-EjsgTCn_22Mjf_JGeMgTNpKFcPHtMlywBfXsvWneewqEBQ", "refresh_token": "eyJzdWIiOiIzZTQwOTkxNi05ZTZlLTQyNTgtOWFjNy0zNTcwZDIwNjFlZGEiLCJlbWFpbCI6ImFkbWluQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkFkbWluaXN0cmFkb3IiLCJsYXN0X25hbWUiOiJEZW1vIn0"}}, "lastActivityAt": 1770903913604}	2026-02-19 13:45:41
M2DliB1mIx8SLr7X0wORULMxUy91lsXX	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T20:19:23.135Z", "httpOnly": true, "originalMaxAge": 604799999}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770844549, "iat": 1770840949, "iss": "https://test-mock-oidc.replit.app/", "jti": "0029e9d376df92acda02172b8b602a76", "sub": "1fb2a872-f975-447c-b028-9796f20cadb4", "email": "admin@acme.com.br", "auth_time": 1770840949, "last_name": "Silva", "first_name": "Carlos"}, "expires_at": 1770844549, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODQwOTQ5LCJleHAiOjE3NzA4NDQ1NDksInN1YiI6IjFmYjJhODcyLWY5NzUtNDQ3Yy1iMDI4LTk3OTZmMjBjYWRiNCIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQ2FybG9zIiwibGFzdF9uYW1lIjoiU2lsdmEifQ.c-Bxauk9sP3_Cr6WaODpmN9zUcad0CyfjedNZ__X03vny0xjqBc-IhQmDSNluyW_hc0mJVMHGyKLZ8M61SYHljzMgBeAc0umO06x6R3YS_kT87upzG4pjUjNi5uaCr7UZMYn-dNQHDb5UQO2MfEF6L4JRbD7L4QJTV5G7nnoRsS0kLPRQnCe1pZmXuDe-EvLzdZVWh6SH1D6jA0UKRm0cLN8Delu0458X4nrqbDi0Fn69YF1MsWWfCa4CNWOUyoPOnwDdiRwT1XY4m68oG3J5Cp8D5p1GTikNFwlw-WwDWsd7yCCp1TsKr3KeM_Xo1vyAeUEC9XX8AbxptPF58pnLA", "refresh_token": "eyJzdWIiOiIxZmIyYTg3Mi1mOTc1LTQ0N2MtYjAyOC05Nzk2ZjIwY2FkYjQiLCJlbWFpbCI6ImFkbWluQGFjbWUuY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNhcmxvcyIsImxhc3RfbmFtZSI6IlNpbHZhIn0"}}, "lastActivityAt": 1770841163135}	2026-02-18 20:19:24
mjcIuRFI7ftxz3QEa_Hgr3px6-ehHKP9	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T16:45:07.555Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770831898, "iat": 1770828298, "iss": "https://test-mock-oidc.replit.app/", "jti": "4dc059fd32ad2fc78fd6c534ad12705d", "sub": "3e409916-9e6e-4258-9ac7-3570d2061eda", "email": "admin@demo.ahlex.com.br", "auth_time": 1770828298, "last_name": "Demo", "first_name": "Admin"}, "expires_at": 1770831898, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODI4Mjk4LCJleHAiOjE3NzA4MzE4OTgsInN1YiI6IjNlNDA5OTE2LTllNmUtNDI1OC05YWM3LTM1NzBkMjA2MWVkYSIsImVtYWlsIjoiYWRtaW5AZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW4iLCJsYXN0X25hbWUiOiJEZW1vIn0.SKzCq66Da-s8ogWL0X_9rtJapec4KbPYQ8B3yaUg2F8NFZQyA4y9saUvSkB31KJ57XWeGz_ngFX7eoKqdz7jX4swirAlHLMFekHyavitKfLeGpMYHueakRoGqZ6vaw_5uyN8_C67R1i2OSVHduj3hq7IErZi1L3OotNVH1oPwK7yHLif6O1rG8z3Tn2x9tbLaXX8cR97Xg8u5kAag-Bf--fYY_a0VRdDSsU2-bCjvkOQAnminjuGONUf-5FxFimq2ThLsBS-0Qj-lT2Bq1aSvELDFJVE_AoSmFOmT-n-XF5JDkCqLToGoFgHRjyc24EDZOKp1oqB63LNw7aY8Gcp8g", "refresh_token": "eyJzdWIiOiIzZTQwOTkxNi05ZTZlLTQyNTgtOWFjNy0zNTcwZDIwNjFlZGEiLCJlbWFpbCI6ImFkbWluQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkFkbWluIiwibGFzdF9uYW1lIjoiRGVtbyJ9"}}, "lastActivityAt": 1770828307553}	2026-02-18 16:47:12
y41y2aLRSXGMwbYHMKoH14i1xgWp6NzK	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T13:41:46.438Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770907298, "iat": 1770903698, "iss": "https://test-mock-oidc.replit.app/", "jti": "0185929de142aa1f428c0c47adb9cfb5", "sub": "1fb2a872-f975-447c-b028-9796f20cadb4", "email": "admin@acme.com.br", "auth_time": 1770903698, "last_name": "Silva", "first_name": "Carlos"}, "expires_at": 1770907298, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwOTAzNjk4LCJleHAiOjE3NzA5MDcyOTgsInN1YiI6IjFmYjJhODcyLWY5NzUtNDQ3Yy1iMDI4LTk3OTZmMjBjYWRiNCIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQ2FybG9zIiwibGFzdF9uYW1lIjoiU2lsdmEifQ.KfRja9R0CcTuCsG7rdQVEYG3SuZFBEFIcNGU2VUuhsXeZIY56taGzD50chQKBJH0u_UAAr4wChCJ8AnnZNIlNGro1BGmBIhYHj4-JrjrIULzR4KXjNwNtKAwpkTiYfsu_FRCFf6xsSzHrHpK9AvgUR3mJx16UP1w7iaPG3dbe3Rt6kutehfepBnTp5jhL-YutUWySH6ie9fmb91tXlcHLEUajPVYL4zJX1CvMYUWyjzAwOqdJBOF15LDpGHbOdCLcD8ad0kPIkxo5m98by5NIbqh2u-W5WzrPpVR36uopYFYoxQqwpVWFNqBg2IN7fHk-Zg77PDO17h7RNIo1cuP-Q", "refresh_token": "eyJzdWIiOiIxZmIyYTg3Mi1mOTc1LTQ0N2MtYjAyOC05Nzk2ZjIwY2FkYjQiLCJlbWFpbCI6ImFkbWluQGFjbWUuY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNhcmxvcyIsImxhc3RfbmFtZSI6IlNpbHZhIn0"}}, "lastActivityAt": 1770903706422}	2026-02-19 13:41:47
WRRbqnAfldF-kgnwakcl_2IlrGR8yvws	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T18:44:00.907Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770925194, "iat": 1770921594, "iss": "https://test-mock-oidc.replit.app/", "jti": "71207b3d5298f0a5b1e7166028eadb7f", "sub": "3e409916-9e6e-4258-9ac7-3570d2061eda", "email": "admin@demo.ahlex.com.br", "auth_time": 1770921594, "last_name": "Demo", "first_name": "Administrador"}, "expires_at": 1770925194, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwOTIxNTk0LCJleHAiOjE3NzA5MjUxOTQsInN1YiI6IjNlNDA5OTE2LTllNmUtNDI1OC05YWM3LTM1NzBkMjA2MWVkYSIsImVtYWlsIjoiYWRtaW5AZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW5pc3RyYWRvciIsImxhc3RfbmFtZSI6IkRlbW8ifQ.ReC6Gnty0R0RE-fPWlo938BZIQa96rDADn7Z1lfRhSzm60JO_Jc4aq0UcCUA9Ag0QanqA7FrDhcXFHDlSdWNlFS2jd8ysEAJl5Oy5RM-NLt5gQ8jjcSHbNhpSghzFR1t3M7lSMjh4oA7juwgDx-y5NoSsPk2CUeqMi8-aBkhaT2YHPVsK9EF-MYXwVC4q0v9masMNOeBLpJyFda1g73oysLfBi4KghylSNdLoU_Z9XeDJ6mtcGRhfbLYv8Z10GRRM53JPdz35WwX6zehFTAPaLYZnUTv-ZWaRqmcfD7gSnOZKZ-W8pHXzkVRaGY87rGJb1oPrKLdmCR7cyj6Utrcig", "refresh_token": "eyJzdWIiOiIzZTQwOTkxNi05ZTZlLTQyNTgtOWFjNy0zNTcwZDIwNjFlZGEiLCJlbWFpbCI6ImFkbWluQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkFkbWluaXN0cmFkb3IiLCJsYXN0X25hbWUiOiJEZW1vIn0"}}, "lastActivityAt": 1770921840902}	2026-02-19 18:44:03
T5m3qQaNGr1YuXnjxYI7Lzx9MPXdCYwR	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T20:05:51.572Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770843797, "iat": 1770840197, "iss": "https://test-mock-oidc.replit.app/", "jti": "24716a369738b58af73ed42aded0e1d5", "sub": "1fb2a872-f975-447c-b028-9796f20cadb4", "email": "admin@acme.com.br", "auth_time": 1770840197, "last_name": "Silva", "first_name": "Carlos"}, "expires_at": 1770843797, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODQwMTk3LCJleHAiOjE3NzA4NDM3OTcsInN1YiI6IjFmYjJhODcyLWY5NzUtNDQ3Yy1iMDI4LTk3OTZmMjBjYWRiNCIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQ2FybG9zIiwibGFzdF9uYW1lIjoiU2lsdmEifQ.yd_k80m04FSBwwywFAaJhTwjGTlcBCHXGsHUozKYjDYfzbGX8KenT8riPwn_7LP2pkkMc-rEUPTnvWXphun2o92vZ6ojXzoD0VShoa1F-KE5CvVh-A_ew7Xzb9zOmJ_xicQbXwXMv3wjHXuyVEJtsGFvHa2biS-NLF24sKoHCo_IYse-fLg7EuGo22oFD531gA5rpC7FSXCjVCWFttutSRWTxStSFXRXTKfNRBZW03y8I8lEt4RZjlJE9dMZ2A9dCsD8rgWoVqJtwIQGf4ZE_R1ma6ypYsdC7TkbKkEZR1sSqySJlmvIu-Q9lpflN-l-NkRPIbuSw_Wh_ejOZdaiFQ", "refresh_token": "eyJzdWIiOiIxZmIyYTg3Mi1mOTc1LTQ0N2MtYjAyOC05Nzk2ZjIwY2FkYjQiLCJlbWFpbCI6ImFkbWluQGFjbWUuY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNhcmxvcyIsImxhc3RfbmFtZSI6IlNpbHZhIn0"}}, "lastActivityAt": 1770840351569}	2026-02-18 20:05:52
iUzm26dKVJuVdou_heAzrZj2vvbJBQSh	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T17:40:08.129Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770921589, "iat": 1770917989, "iss": "https://test-mock-oidc.replit.app/", "jti": "f0ac3b11ddaaa461f69a3046f995b7be", "sub": "3e409916-9e6e-4258-9ac7-3570d2061eda", "email": "admin@demo.ahlex.com.br", "auth_time": 1770917989, "last_name": "Demo", "first_name": "Administrador"}, "expires_at": 1770921589, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwOTE3OTg5LCJleHAiOjE3NzA5MjE1ODksInN1YiI6IjNlNDA5OTE2LTllNmUtNDI1OC05YWM3LTM1NzBkMjA2MWVkYSIsImVtYWlsIjoiYWRtaW5AZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW5pc3RyYWRvciIsImxhc3RfbmFtZSI6IkRlbW8ifQ.ABvR4zv-GrWYGcgrP4lNhzzwkXa4RskzDON7GlOXq4MZGBjP74wT87dhfag6uViHRnF9jiNxSVTnK-BtXYpkqtkaTAJUmGJYRuoB5N_cQR31BCaCmlXl8Eev3FcLGum2Iyxi8jx5clY7Qo0sO264R1-Lz1cBTK_h5xBpKVwmsUniTjdsx-6hMnxRwCPtYETxUwSD_xQKfKkP3QXAUieWCR-sH6IeaiabDT_yHOEQ9wa_qHp9y0LVMiiri-VwiyT6Js-YMOgr5SUgnABh8ChCNRH4YlVFkKCqWHRevVi0y635iGY_Adrow8Cs4dDU4uAoe_S5kEtL7SEtP-gs609Dow", "refresh_token": "eyJzdWIiOiIzZTQwOTkxNi05ZTZlLTQyNTgtOWFjNy0zNTcwZDIwNjFlZGEiLCJlbWFpbCI6ImFkbWluQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkFkbWluaXN0cmFkb3IiLCJsYXN0X25hbWUiOiJEZW1vIn0"}}, "lastActivityAt": 1770918008127}	2026-02-19 17:40:38
CrtG9sAjWu3VWKebL3BmTy1khSNZYyUu	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T02:27:22.604Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770866769, "iat": 1770863169, "iss": "https://test-mock-oidc.replit.app/", "jti": "9e272b764ea8e97cf197902851b9971a", "sub": "1fb2a872-f975-447c-b028-9796f20cadb4", "email": "admin@acme.com.br", "auth_time": 1770863169, "last_name": "Silva", "first_name": "Carlos"}, "expires_at": 1770866769, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODYzMTY5LCJleHAiOjE3NzA4NjY3NjksInN1YiI6IjFmYjJhODcyLWY5NzUtNDQ3Yy1iMDI4LTk3OTZmMjBjYWRiNCIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQ2FybG9zIiwibGFzdF9uYW1lIjoiU2lsdmEifQ.otT36AqGCnlUMGM-FiN52JDOUfbn1Xz6kfD5NFS7H4FLpdt5QPabaa8skOTI7y5rf-vLAHGFDYmF_EAtQjUea_B1qUXJwl_zhmhx-r5fWNbdvMv-3KFwWsBAZ8UKtB2mEA0rzbus2KjhqvUDsgw7A_Gpwks9BeHe8IeX4JlDUn0p5LLnrKFQSPpxriypNzbyOd4KsVuF_5qh0Et63Q02zvTwgRvBCyhg2F8tqdwkSN_RCNUoJ_KB271qu4D-YZdBFazzFZ9S_Uq-j3ClBct14s47OoHd0-BFzNo28xEuBc5mO_prRM-PiarWCcSkJb9ixbDSZRakE3WWatFMXwBMwQ", "refresh_token": "eyJzdWIiOiIxZmIyYTg3Mi1mOTc1LTQ0N2MtYjAyOC05Nzk2ZjIwY2FkYjQiLCJlbWFpbCI6ImFkbWluQGFjbWUuY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNhcmxvcyIsImxhc3RfbmFtZSI6IlNpbHZhIn0"}}, "lastActivityAt": 1770863242578}	2026-02-19 02:27:41
VqXpWqszuf0_jhQWYi3AFH7cjwvtbhiG	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T16:27:45.353Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770830819, "iat": 1770827219, "iss": "https://test-mock-oidc.replit.app/", "jti": "a80c0685dc7df440f9cb63329873abf5", "sub": "3e409916-9e6e-4258-9ac7-3570d2061eda", "email": "admin@demo.ahlex.com.br", "auth_time": 1770827219, "last_name": "Demo", "first_name": "Admin"}, "expires_at": 1770830819, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODI3MjE5LCJleHAiOjE3NzA4MzA4MTksInN1YiI6IjNlNDA5OTE2LTllNmUtNDI1OC05YWM3LTM1NzBkMjA2MWVkYSIsImVtYWlsIjoiYWRtaW5AZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW4iLCJsYXN0X25hbWUiOiJEZW1vIn0.k9-C34RXZIKv6xjjVkjphAo__mIu8dgAdj2YfHXjWQGn14cCLTLj6Gih2FAwHCtHdoRvvvAUPinzi73vZxrZc5RxpzTI3pRFJ2lT_Kjw1qObqn1DUUcG0l8cKXlyKsuAVroH_14lx0ev5Atj95bk82t45GzSN5lBHPxcrdSKIhQ17jnh_ewKAFK2TSj6WB2cjOJ2XnXOjUfR0NamvlhwoCWOljSofCEgCisxA0Q6SPPLYv8OM5aiH72tWjIQ4nWaFQiKoJo_TveFt-XGAz1IYUJrXv-X3dNBjNCslaAMKJy-5eYXT4PJEkeujeErJ1sq7MMR8YZwPhjQFyQdWr6KVw", "refresh_token": "eyJzdWIiOiIzZTQwOTkxNi05ZTZlLTQyNTgtOWFjNy0zNTcwZDIwNjFlZGEiLCJlbWFpbCI6ImFkbWluQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkFkbWluIiwibGFzdF9uYW1lIjoiRGVtbyJ9"}}, "lastActivityAt": 1770827265352}	2026-02-18 16:27:46
0urbbUCRMhKjUYDV4kFpBwSmclEbj93B	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T20:29:32.683Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770931771, "iat": 1770928171, "iss": "https://test-mock-oidc.replit.app/", "jti": "4bfc6e2c64d6be80ee7b05615ec995f9", "sub": "3e409916-9e6e-4258-9ac7-3570d2061eda", "email": "admin@demo.ahlex.com.br", "auth_time": 1770928171, "last_name": "Demo", "first_name": "Admin"}, "expires_at": 1770931771, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwOTI4MTcxLCJleHAiOjE3NzA5MzE3NzEsInN1YiI6IjNlNDA5OTE2LTllNmUtNDI1OC05YWM3LTM1NzBkMjA2MWVkYSIsImVtYWlsIjoiYWRtaW5AZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW4iLCJsYXN0X25hbWUiOiJEZW1vIn0.aX0rat4ao9fa_bUXAGndZ99UavztXOUJDtTZA9-jUyVOgcKA0iMKD4acWybEEcOOVBXONAyo8JxyE9z6Ci-TlW2P2SaRL-AcfXiDggdxqWiFcuD-B48HqehOyKRv_VSy05nlHmsyMn5KJaAQLnd3MOKdnEQQanRGOVEeP0pkHhFhxCUqm5sNPK9HFv7ebfkT5iRJ7XyTQ1JHl0bWf3RJbTNgCasG5W3VFU4q7n8XbhSaN8TpZmEaqwStxmlVEl7Jc6z5LnaF__Bl1dImjs0Ydwmp8vrorA3DEQQ-m-VHfQIis22_ZWA7APRdYrcxX6ywvVYJXWJgeG29wwMHFqojUA", "refresh_token": "eyJzdWIiOiIzZTQwOTkxNi05ZTZlLTQyNTgtOWFjNy0zNTcwZDIwNjFlZGEiLCJlbWFpbCI6ImFkbWluQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkFkbWluIiwibGFzdF9uYW1lIjoiRGVtbyJ9"}}, "lastActivityAt": 1770928172680}	2026-02-19 20:29:33
hKhQj7toEBfEA8NNSBQai-3HSDQNnfJL	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T17:04:50.848Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770919478, "iat": 1770915878, "iss": "https://test-mock-oidc.replit.app/", "jti": "5ff19e5f11e44ea8092a3a2dea26c77b", "sub": "3e409916-9e6e-4258-9ac7-3570d2061eda", "email": "admin@demo.ahlex.com.br", "auth_time": 1770915878, "last_name": "Demo", "first_name": "Administrador"}, "expires_at": 1770919478, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwOTE1ODc4LCJleHAiOjE3NzA5MTk0NzgsInN1YiI6IjNlNDA5OTE2LTllNmUtNDI1OC05YWM3LTM1NzBkMjA2MWVkYSIsImVtYWlsIjoiYWRtaW5AZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW5pc3RyYWRvciIsImxhc3RfbmFtZSI6IkRlbW8ifQ.QtnTzX3DIITsYzKyMi6S9Yl_Ey4PKE13sc5FyBOVhdNmpXAjuawXFF2Ofu6tSJXio-RYt2PCAxpOZw5BejwiJhDuKmJWevvCpyWRJV3enoHWhQ54RjOhirUKGssTG_PZnAkQujO1mgVX5FHPwSMnOcjlq0BXqttNAox05Cb3yHJi05gvCva37TLhbZMXkWjzZHte_kuRxu7Jz6mPXOsVkvUSL7sCTUXa3TGqIECQwWwNkgImyETnf4gsi4EZPzixG6vzz6x_VttrXWULzXyIa4gJ2HhTZQjYZdNLv5jAhxc72hvk_S4z_wP5JQTUxpWUq1K5luyDyqHQNWsLOldR2w", "refresh_token": "eyJzdWIiOiIzZTQwOTkxNi05ZTZlLTQyNTgtOWFjNy0zNTcwZDIwNjFlZGEiLCJlbWFpbCI6ImFkbWluQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkFkbWluaXN0cmFkb3IiLCJsYXN0X25hbWUiOiJEZW1vIn0"}}, "lastActivityAt": 1770915890847}	2026-02-19 17:07:21
DSt2dAjo3B7Z7hQyq4Hzxo1xMXIYBpHG	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T16:50:10.998Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770832198, "iat": 1770828598, "iss": "https://test-mock-oidc.replit.app/", "jti": "5ac8564beab495d7278885bb1b3ddadc", "sub": "3e409916-9e6e-4258-9ac7-3570d2061eda", "email": "admin@demo.ahlex.com.br", "auth_time": 1770828598, "last_name": "Demo", "first_name": "Admin"}, "expires_at": 1770832198, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODI4NTk4LCJleHAiOjE3NzA4MzIxOTgsInN1YiI6IjNlNDA5OTE2LTllNmUtNDI1OC05YWM3LTM1NzBkMjA2MWVkYSIsImVtYWlsIjoiYWRtaW5AZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW4iLCJsYXN0X25hbWUiOiJEZW1vIn0.e7be4dEBLgkv7L6pkZPE1Xrx0_9QqoUDLmTtI4AV8hFYeQXxuoSdZ2XYrXjGyLMko3leLJtkZ2yX22EsA691v8tp4LYInl9_U6IC-gWQUdLwlLBo6YaGqhdFeR0Fiq8tZsYOEu6Kr1RDObQE8m3xOPjTtYc3RTrLR2s3VxIovRrqsgdsIQzVZEWOQzOXKnYq0R8H2gIdJuZGVfr5nBi9F4-xUashHT1eLcGIxUXW4XGa_5M6bK1mM-7x14BiMIjQfkgaMg4OWpZbCseRcnpqh4_HZ3ul8tp8HL0tt58DT67nXbEv7RLRTV2wCGd596QAQa8Z9Z8TUYQygQUvgmzNtA", "refresh_token": "eyJzdWIiOiIzZTQwOTkxNi05ZTZlLTQyNTgtOWFjNy0zNTcwZDIwNjFlZGEiLCJlbWFpbCI6ImFkbWluQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkFkbWluIiwibGFzdF9uYW1lIjoiRGVtbyJ9"}}, "lastActivityAt": 1770828610994}	2026-02-18 16:51:11
YPu9zLHT6gt0mty5yuYDZQqPrSdKph6U	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T16:55:02.230Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770832492, "iat": 1770828892, "iss": "https://test-mock-oidc.replit.app/", "jti": "56415fe2982e181cbaea85cdb4f95bc1", "sub": "3e409916-9e6e-4258-9ac7-3570d2061eda", "email": "admin@demo.ahlex.com.br", "auth_time": 1770828892, "last_name": "Demo", "first_name": "Admin"}, "expires_at": 1770832492, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODI4ODkyLCJleHAiOjE3NzA4MzI0OTIsInN1YiI6IjNlNDA5OTE2LTllNmUtNDI1OC05YWM3LTM1NzBkMjA2MWVkYSIsImVtYWlsIjoiYWRtaW5AZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW4iLCJsYXN0X25hbWUiOiJEZW1vIn0.AsWZo1dx81wiW2Tah8zQKYQJEYSChgg-8bZfn55WrN95_pkFKFq9wwnE2X-HTGbsVPj69-F2coL1TcOQZadBC9YIBNOb_tmQNyuPLLBKtU2tNJpDerhL0dsgpOdH46S8VuI8E92ogABDbNFEboz2BOrNc6l7ZEw2qTi-X6y0deGxdt9YTJElvKYbZJfWx_qy3SKB4JasTudvvE8USC0IO4GJ54Anx4srDa2SLDP8EK0tRxGGnunIQ1xLSAEWbWwPpcSwPEPP-jn-ZJjhxF54jbT0co54wfKHz-j9OBfF-YIyjHpz2Pqc6UE8yuPyTFaUeHoZC4WYRl17DtgQq7JlTQ", "refresh_token": "eyJzdWIiOiIzZTQwOTkxNi05ZTZlLTQyNTgtOWFjNy0zNTcwZDIwNjFlZGEiLCJlbWFpbCI6ImFkbWluQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkFkbWluIiwibGFzdF9uYW1lIjoiRGVtbyJ9"}}, "lastActivityAt": 1770828902229}	2026-02-18 16:55:33
RYgxqWwDmT_R8W9E2rNSQgrxmxbs-de_	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-18T19:41:02.285Z", "httpOnly": true, "originalMaxAge": 604799999}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770842355, "iat": 1770838755, "iss": "https://test-mock-oidc.replit.app/", "jti": "bbaff8c371b4e15d1dad1ac34d6302af", "sub": "1fb2a872-f975-447c-b028-9796f20cadb4", "email": "admin@acme.com.br", "auth_time": 1770838755, "last_name": "Silva", "first_name": "Carlos"}, "expires_at": 1770842355, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwODM4NzU1LCJleHAiOjE3NzA4NDIzNTUsInN1YiI6IjFmYjJhODcyLWY5NzUtNDQ3Yy1iMDI4LTk3OTZmMjBjYWRiNCIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQ2FybG9zIiwibGFzdF9uYW1lIjoiU2lsdmEifQ.BCfcrtcCqfC2-C20dF_znj9k3JmxN38mvYYQuYwSIBpBIqT6QY-20xWdCW8drY9kmqvFj-BzMbfXWPFXpOVvsAYwQFd1VNddgNLZ0f1zGtFe0BxIOKcXC_8uzfTUee1JYb5opjlFUVpMLocTWC0_Yh5N_WMgv0Q9c7Q808Wkm_M__GRre42jL_TNIvfBxiWEGawSQN8FMQJJdwCiIH78Rv2o4YIb06vHNnGmA1P_DJwiWFJs0rfeDmOtuj_p2haNpmpP3eUTU1OcsaOuWUW94b9iz8cjNzRyGdYBoKNQWTlyUFlcb0xzcBIece0sCVhhcxWzgKWQyTZkkpswMjloXA", "refresh_token": "eyJzdWIiOiIxZmIyYTg3Mi1mOTc1LTQ0N2MtYjAyOC05Nzk2ZjIwY2FkYjQiLCJlbWFpbCI6ImFkbWluQGFjbWUuY29tLmJyIiwiZmlyc3RfbmFtZSI6IkNhcmxvcyIsImxhc3RfbmFtZSI6IlNpbHZhIn0"}}, "lastActivityAt": 1770838862285}	2026-02-18 19:41:03
GnfCqk8fe5LwbEy084oaIMCWnlBSiEKz	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T17:09:17.367Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770919712, "iat": 1770916112, "iss": "https://test-mock-oidc.replit.app/", "jti": "214542bd7cbfc64031d1e0cb57ed6f93", "sub": "3e409916-9e6e-4258-9ac7-3570d2061eda", "email": "admin@demo.ahlex.com.br", "auth_time": 1770916112, "last_name": "Demo", "first_name": "Administrador"}, "expires_at": 1770919712, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwOTE2MTEyLCJleHAiOjE3NzA5MTk3MTIsInN1YiI6IjNlNDA5OTE2LTllNmUtNDI1OC05YWM3LTM1NzBkMjA2MWVkYSIsImVtYWlsIjoiYWRtaW5AZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW5pc3RyYWRvciIsImxhc3RfbmFtZSI6IkRlbW8ifQ.qNDaki0NlG9McvTZTc8BdPwPkK1wMP0WFYN_SnI3lqH27LpfecvZEOIjD0qhxEsl5infQwNPbK2rtR7-D07nCnA5sId768Cr3v9ssBDKFfrNtH5ZPe7qWawpa-inke4et2EdS_m0s7Bf1l457Z7YexGYS866-SBB9LYWoEi1D1Vz_nDVI1OcvKbVF6wN2VeVtKIFLJfLFUfBJ8heNEGN1HjCnXAtzrxR6mjchl0ZK2IJNMcCG7do41K2TO8WhArkT7MDjtRhAAiiKqUNIq097LcQpVvfzyBhhargInMmaa6kl97s4qj_mh4ZSRG7GfluHBGKUC1VJVbR4IfvAwxRNA", "refresh_token": "eyJzdWIiOiIzZTQwOTkxNi05ZTZlLTQyNTgtOWFjNy0zNTcwZDIwNjFlZGEiLCJlbWFpbCI6ImFkbWluQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkFkbWluaXN0cmFkb3IiLCJsYXN0X25hbWUiOiJEZW1vIn0"}}, "lastActivityAt": 1770916157320}	2026-02-19 17:09:18
RhgcO40bHU_lIfYpWXaOUwEY7VPfTHTV	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-19T18:19:05.227Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1770923648, "iat": 1770920048, "iss": "https://test-mock-oidc.replit.app/", "jti": "2adf682ec68faf2a3a4842f687fe85b4", "sub": "3e409916-9e6e-4258-9ac7-3570d2061eda", "email": "admin@demo.ahlex.com.br", "auth_time": 1770920048, "last_name": "Demo", "first_name": "Administrador"}, "expires_at": 1770923648, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzcwOTIwMDQ4LCJleHAiOjE3NzA5MjM2NDgsInN1YiI6IjNlNDA5OTE2LTllNmUtNDI1OC05YWM3LTM1NzBkMjA2MWVkYSIsImVtYWlsIjoiYWRtaW5AZGVtby5haGxleC5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW5pc3RyYWRvciIsImxhc3RfbmFtZSI6IkRlbW8ifQ.VMHlsjyTGrDLonR5J3hB_A3LxU2vHrv0Y6iaklyMCQuaTb-oVU2AwRWGh1FXERvfBb08mp4ftWpBPDmjeM6mu6BcSmJ2EM06GXaVxiAx1dnoSekOqvIJDWUStwc0bnKqxNBQHpG43pmjfpjVBj3ZyxhCBhSkV5BgEZvwOqHKDGWfO8QD9pzcM-M19e5j3trIzyh8qUnHPamKYK5evlRhzV8rmzvcgZaDzOCahGqWz_5NGjrOc_t4YTHiw7JOvh3QgC64PeO_YW6t-f1bMXnU-rzFFzhiXJF37pSbkW6_ZNgUs0Pq9bg3nfM4ldJySYySKTkkk2gsfj7dMoG2BlAmOA", "refresh_token": "eyJzdWIiOiIzZTQwOTkxNi05ZTZlLTQyNTgtOWFjNy0zNTcwZDIwNjFlZGEiLCJlbWFpbCI6ImFkbWluQGRlbW8uYWhsZXguY29tLmJyIiwiZmlyc3RfbmFtZSI6IkFkbWluaXN0cmFkb3IiLCJsYXN0X25hbWUiOiJEZW1vIn0"}}, "lastActivityAt": 1770920345218}	2026-02-19 18:19:18
\.


--
-- Data for Name: supplier_alert_preferences; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.supplier_alert_preferences (id, company_id, user_id, categories, regions, types, min_volume, max_volume, active, created_at, updated_at) FROM stdin;
70b79ad6-07ca-4899-9b79-53ec6e5eea9b	\N	supplier-complete-ty6GQCXS	{}	{}	{rfp}	\N	\N	t	2026-01-27 16:19:10.308534	2026-01-27 16:19:10.308534
\.


--
-- Data for Name: supplier_contracts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.supplier_contracts (id, organization_id, supplier_id, contract_number, title, description, payment_terms, delivery_terms, minimum_order_value, start_date, end_date, status, alert_days, block_on_expiry, document_url, signed_by_id, signed_at, created_at, updated_at) FROM stdin;
153b01d2-d7d4-4656-8c89-d9730bf8ab8a	0dd6a192-48ba-421f-ada6-260526794109	83579061-e4b0-4f46-a05a-0521e1853e9c	CTR-2026-001	Contrato Anual de Equipamentos de TI	Contrato de fornecimento de notebooks, monitores e periféricos com preços negociados	30 dias	Até 15 dias úteis após pedido	5000.00	2026-01-01 00:00:00	2026-12-31 00:00:00	active	[30, 15, 7]	t	\N	\N	\N	2026-01-30 14:13:51.87083	2026-01-30 14:13:51.87083
6367d003-99fc-49a4-9483-027c35743dae	0dd6a192-48ba-421f-ada6-260526794109	ad553671-2f94-462a-8f56-a1996ab39a40	CTR-2026-002	Contrato de Material de Escritório	Fornecimento mensal de materiais de escritório com desconto por volume	15 dias	Até 5 dias úteis	500.00	2026-01-01 00:00:00	2026-06-30 00:00:00	active	[30, 15, 7]	t	\N	\N	\N	2026-01-30 14:13:51.87083	2026-01-30 14:13:51.87083
96863531-ac24-4446-88fc-8f9b5a1b7504	0dd6a192-48ba-421f-ada6-260526794109	d26a5584-7056-494d-836d-39c4d7af8a04	CTR-2025-010	Contrato de Mobiliário Corporativo	Contrato para renovação de mobiliário	45 dias	Até 30 dias úteis	10000.00	2025-06-01 00:00:00	2026-02-15 00:00:00	expiring	[30, 15, 7]	t	\N	\N	\N	2026-01-30 14:13:51.87083	2026-01-30 14:13:51.87083
3959a999-5417-4e83-ae87-d0e3c05795b7	0dd6a192-48ba-421f-ada6-260526794109	92435071-3eb8-4592-b237-e41732c395c5	CTR-2024-005	Contrato de Equipamentos de Energia	Fornecimento de nobreaks e estabilizadores	30 dias	Até 10 dias úteis	2000.00	2024-07-01 00:00:00	2025-12-31 00:00:00	expired	[30, 15, 7]	f	\N	\N	\N	2026-01-30 14:13:51.87083	2026-01-30 14:13:51.87083
\.


--
-- Data for Name: supplier_documents; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.supplier_documents (id, organization_id, company_id, type, name, file_name, object_path, file_size, mime_type, expires_at, status, uploaded_by_id, created_at) FROM stdin;
doc-demo-001	0dd6a192-48ba-421f-ada6-260526794109	83579061-e4b0-4f46-a05a-0521e1853e9c	certification	Certificado ISO 9001:2015	iso9001_tech_solutions.pdf	docs/suppliers/tech-solutions/iso9001.pdf	245000	application/pdf	2027-06-30 23:59:59	approved	0cc515ad-81a0-4139-a810-7926a1362e7d	2025-07-01 10:00:00
doc-demo-002	0dd6a192-48ba-421f-ada6-260526794109	83579061-e4b0-4f46-a05a-0521e1853e9c	license	Alvará de Funcionamento 2026	alvara_2026_tech.pdf	docs/suppliers/tech-solutions/alvara2026.pdf	180000	application/pdf	2026-12-31 23:59:59	approved	0cc515ad-81a0-4139-a810-7926a1362e7d	2026-01-05 08:00:00
doc-demo-003	0dd6a192-48ba-421f-ada6-260526794109	83579061-e4b0-4f46-a05a-0521e1853e9c	compliance	Certidão Negativa Federal	cnd_federal_tech.pdf	docs/suppliers/tech-solutions/cnd_federal.pdf	120000	application/pdf	2026-07-15 23:59:59	approved	0cc515ad-81a0-4139-a810-7926a1362e7d	2026-01-15 09:00:00
doc-demo-004	0dd6a192-48ba-421f-ada6-260526794109	ad553671-2f94-462a-8f56-a1996ab39a40	license	Alvará de Funcionamento	alvara_office_supplies.pdf	docs/suppliers/office-supplies/alvara.pdf	150000	application/pdf	2026-12-31 23:59:59	approved	0cc515ad-81a0-4139-a810-7926a1362e7d	2025-08-01 10:00:00
doc-demo-005	0dd6a192-48ba-421f-ada6-260526794109	ad553671-2f94-462a-8f56-a1996ab39a40	compliance	FGTS - CRF	crf_fgts_office.pdf	docs/suppliers/office-supplies/crf_fgts.pdf	95000	application/pdf	2026-03-31 23:59:59	approved	0cc515ad-81a0-4139-a810-7926a1362e7d	2026-01-10 11:00:00
doc-demo-006	0dd6a192-48ba-421f-ada6-260526794109	92435071-3eb8-4592-b237-e41732c395c5	certification	Certificação INMETRO	inmetro_green_energy.pdf	docs/suppliers/green-energy/inmetro.pdf	310000	application/pdf	2026-08-30 23:59:59	approved	0cc515ad-81a0-4139-a810-7926a1362e7d	2025-09-01 08:00:00
doc-demo-007	0dd6a192-48ba-421f-ada6-260526794109	92435071-3eb8-4592-b237-e41732c395c5	compliance	Certidão INSS	cnd_inss_green.pdf	docs/suppliers/green-energy/cnd_inss.pdf	110000	application/pdf	2026-02-10 23:59:59	expired	0cc515ad-81a0-4139-a810-7926a1362e7d	2025-08-15 14:00:00
doc-demo-008	0dd6a192-48ba-421f-ada6-260526794109	d26a5584-7056-494d-836d-39c4d7af8a04	license	Registro ANVISA	anvisa_premium.pdf	docs/suppliers/premium-furniture/anvisa.pdf	200000	application/pdf	2026-06-30 23:59:59	pending	0cc515ad-81a0-4139-a810-7926a1362e7d	2026-01-20 10:00:00
doc-demo-009	0dd6a192-48ba-421f-ada6-260526794109	fd8e4ccc-9da1-44df-9546-fadc8b00df01	compliance	Certidão Trabalhista	cndt_fast_logistics.pdf	docs/suppliers/fast-logistics/cndt.pdf	130000	application/pdf	2026-04-30 23:59:59	approved	0cc515ad-81a0-4139-a810-7926a1362e7d	2025-11-01 09:00:00
doc-demo-010	0dd6a192-48ba-421f-ada6-260526794109	fd8e4ccc-9da1-44df-9546-fadc8b00df01	license	ANTT - Registro Nacional	antt_fast_logistics.pdf	docs/suppliers/fast-logistics/antt.pdf	175000	application/pdf	2026-09-30 23:59:59	approved	0cc515ad-81a0-4139-a810-7926a1362e7d	2025-10-15 08:00:00
\.


--
-- Data for Name: supplier_questionnaire_assignments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.supplier_questionnaire_assignments (id, organization_id, template_id, company_id, assigned_by_id, due_date, status, total_score, max_possible_score, reviewed_by_id, review_notes, created_at, submitted_at, reviewed_at, last_reminder_sent_at) FROM stdin;
sqa-demo-001	0dd6a192-48ba-421f-ada6-260526794109	qt-demo-001	83579061-e4b0-4f46-a05a-0521e1853e9c	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	2025-08-01 23:59:59	approved	82.00	100	3e409916-9e6e-4258-9ac7-3570d2061eda	Excelente fornecedor, alto padrão de qualidade	2025-07-01 08:00:00	2025-07-15 14:00:00	2025-07-20 10:00:00	\N
sqa-demo-002	0dd6a192-48ba-421f-ada6-260526794109	qt-demo-002	83579061-e4b0-4f46-a05a-0521e1853e9c	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	2025-08-15 23:59:59	approved	90.00	100	3e409916-9e6e-4258-9ac7-3570d2061eda	Parceiro Gold Dell, equipe altamente qualificada	2025-07-15 08:00:00	2025-07-25 16:00:00	2025-08-01 09:00:00	\N
sqa-demo-003	0dd6a192-48ba-421f-ada6-260526794109	qt-demo-001	ad553671-2f94-462a-8f56-a1996ab39a40	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	2025-09-01 23:59:59	approved	75.00	100	3e409916-9e6e-4258-9ac7-3570d2061eda	Bom fornecedor de materiais. Preços competitivos.	2025-08-01 08:00:00	2025-08-10 11:00:00	2025-08-15 14:00:00	\N
sqa-demo-004	0dd6a192-48ba-421f-ada6-260526794109	qt-demo-003	92435071-3eb8-4592-b237-e41732c395c5	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	2026-02-15 23:59:59	submitted	\N	100	\N	\N	2026-01-10 08:00:00	2026-01-25 16:00:00	\N	\N
sqa-demo-005	0dd6a192-48ba-421f-ada6-260526794109	qt-demo-001	d26a5584-7056-494d-836d-39c4d7af8a04	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	2026-02-28 23:59:59	in_progress	\N	100	\N	\N	2026-01-20 08:00:00	\N	\N	\N
sqa-demo-006	0dd6a192-48ba-421f-ada6-260526794109	qt-demo-001	fd8e4ccc-9da1-44df-9546-fadc8b00df01	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	2025-10-01 23:59:59	rejected	45.00	100	3e409916-9e6e-4258-9ac7-3570d2061eda	Pontuação abaixo do mínimo. Necessita melhorias em qualidade e certificações.	2025-09-01 08:00:00	2025-09-15 16:00:00	2025-09-20 11:00:00	\N
\.


--
-- Data for Name: unit_approval_policies; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.unit_approval_policies (id, business_unit_id, name, description, min_amount, max_amount, requires_approval, approver_roles, approver_user_ids, escalation_unit_id, auto_approve_if_under_limit, limit_for_auto_approve, is_active, priority, created_at) FROM stdin;
3ec10017-9879-409a-a295-1e3f69cb3579	bu-matriz-001	Política Matriz - Compras Pequenas	Compras até R$5.000 aprovadas automaticamente	0.00	5000.00	f	{}	{}	\N	t	5000.00	t	1	2025-06-01 08:00:00
a5330c9b-0411-4f13-970b-c99b145dd885	bu-matriz-001	Política Matriz - Compras Médias	Compras de R$5k a R$50k aprovadas pelo gestor	5000.01	50000.00	t	{gestor}	{}	\N	f	\N	t	2	2025-06-01 08:00:00
1e35b6a3-6d5a-4f38-a69d-46cdf6d75310	bu-matriz-001	Política Matriz - Compras Grandes	Compras acima de R$50k aprovadas pela diretoria	50000.01	\N	t	{gestor,aprovador}	{}	\N	f	\N	t	3	2025-06-01 08:00:00
b4835683-fb92-42e2-9f19-3565cfcf17a4	bu-filial-rj	Política Filial RJ - Pequenas	Compras até R$2.000 auto-aprovadas	0.00	2000.00	f	{}	{}	bu-matriz-001	t	2000.00	t	1	2025-06-15 08:00:00
9aab6da2-53e5-47af-b687-09e11091a39e	bu-filial-rj	Política Filial RJ - Médias	Compras R$2k-R$20k aprovação gestor local	2000.01	20000.00	t	{gestor}	{}	bu-matriz-001	f	\N	t	2	2025-06-15 08:00:00
d1cb57c1-308d-4425-895d-1d816c36fb96	bu-filial-rj	Política Filial RJ - Grandes	Acima R$20k escala para Matriz	20000.01	\N	t	{gestor,aprovador}	{}	bu-matriz-001	f	\N	t	3	2025-06-15 08:00:00
46f99be2-ae7f-4800-a389-09af61821b71	bu-dept-ti	Política TI - Compras Rotineiras	Compras de TI até R$3.000	0.00	3000.00	f	{}	{}	bu-matriz-001	t	3000.00	t	1	2025-07-01 08:00:00
58f8e998-5a24-4385-a1c1-a3fb238e6fb1	bu-dept-ti	Política TI - Investimentos	Investimentos TI acima R$3k	3000.01	\N	t	{gestor}	{}	bu-matriz-001	f	\N	t	2	2025-07-01 08:00:00
22b84525-0cee-4327-87ca-a627e273107d	bu-dept-rh	Política RH - Compras Operacionais	Compras RH até R$1.500 auto-aprovadas	0.00	1500.00	f	{}	{}	bu-matriz-001	t	1500.00	t	1	2025-07-01 08:00:00
82a3f58e-3f24-43bc-8c17-432b1d16d28b	bu-dept-rh	Política RH - Serviços	Contratação de serviços RH	1500.01	\N	t	{gestor,aprovador}	{}	bu-matriz-001	f	\N	t	2	2025-07-01 08:00:00
1a16ca83-e7f0-4779-90b4-1d131e6c1e60	dcb3983a-f74e-4149-8c68-1a963ff65e1e	Aprovação Gerente	\N	1000.00	50000.00	t	\N	\N	\N	f	\N	t	0	2026-02-12 02:01:28.586339
\.


--
-- Data for Name: user_business_units; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_business_units (id, user_id, business_unit_id, role, is_primary, can_view_subordinates, can_view_all, created_at) FROM stdin;
43c2c4e4-961c-4c94-aee2-0127af5cd3ca	3e409916-9e6e-4258-9ac7-3570d2061eda	bu-matriz-001	admin	t	t	t	2025-06-01 08:00:00
b5850094-ee23-4c56-a8ad-ba1812299840	3e409916-9e6e-4258-9ac7-3570d2061eda	bu-filial-rj	admin	f	t	t	2025-06-01 08:00:00
0086122d-36c0-41db-afe4-cf575a9d10e0	3e409916-9e6e-4258-9ac7-3570d2061eda	bu-dept-ti	admin	f	t	t	2025-06-01 08:00:00
f6800025-5ed1-429c-a5a8-8ce34ac60b77	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	bu-matriz-001	gestor	t	t	f	2025-06-01 08:00:00
08da6be4-db10-4961-8ce0-1d1f180ab5a8	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	bu-filial-rj	gestor	f	t	f	2025-06-15 08:00:00
ec532de0-43f0-4ff0-b67f-7c0bb08d3172	22903862-c700-411d-8942-8d81603e1b3c	bu-dept-ti	comprador	t	f	f	2025-07-01 08:00:00
21409ccb-fd31-4cdb-90b7-6ec32d7f511c	22903862-c700-411d-8942-8d81603e1b3c	bu-matriz-001	comprador	f	f	f	2025-06-01 08:00:00
86e816a1-29f7-4515-b6b6-c87fbeb37153	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	bu-matriz-001	aprovador	t	t	f	2025-06-01 08:00:00
9203071f-95ee-4ca1-a861-3e2e720816f8	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	bu-filial-rj	aprovador	f	t	f	2025-06-15 08:00:00
c3df5c72-b0e4-4b23-8a34-ccbbc2e29a37	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	bu-filial-mg	aprovador	f	f	f	2025-08-01 08:00:00
950ff7d2-d4eb-4bcf-899b-5c1fc46107ec	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	bu-dept-rh	requisitante	t	f	f	2025-07-01 08:00:00
d3258406-2843-4464-a64a-7f9ee4da47cc	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	bu-matriz-001	requisitante	f	f	f	2025-06-01 08:00:00
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, organization_id, username, email, password, name, role, department, cost_center_id, status, created_at) FROM stdin;
1fb2a872-f975-447c-b028-9796f20cadb4	f99cef50-e6e8-477f-8b92-964a9de1d705	admin	admin@acme.com.br	demo123	Carlos Silva	admin	Administração	\N	active	2026-01-18 13:44:39.129216
285b4b65-9f46-40c1-a86e-ae2579b52aaf	f99cef50-e6e8-477f-8b92-964a9de1d705	comprador1	maria.santos@acme.com.br	demo123	Maria Santos	comprador	Compras	5ee21a80-25f9-4f20-9588-83889d0b5c68	active	2026-01-18 13:44:39.134481
3ed8f124-e87b-4594-bec5-805c351d3d5f	f99cef50-e6e8-477f-8b92-964a9de1d705	aprovador1	joao.oliveira@acme.com.br	demo123	João Oliveira	aprovador	Gerência	5ee21a80-25f9-4f20-9588-83889d0b5c68	active	2026-01-18 13:44:39.140137
c1424c27-d761-4afa-a63b-667b1721ec03	f99cef50-e6e8-477f-8b92-964a9de1d705	replit_admin	replit@ahlex.com.br	demo123	Ia Ahlex	admin	\N	\N	active	2026-01-24 19:37:13.382456
test-buyer-chat-001	f99cef50-e6e8-477f-8b92-964a9de1d705	testbuyer	testchat@example.com	[locked]	Test Buyer	comprador	\N	\N	active	2026-01-27 00:39:28.430104
22903862-c700-411d-8942-8d81603e1b3c	0dd6a192-48ba-421f-ada6-260526794109	demo-comprador	comprador@demo.ahlex.com.br	demo123	Comprador	comprador	Compras	\N	active	2026-01-27 14:19:41.085412
0cc515ad-81a0-4139-a810-7926a1362e7d	0dd6a192-48ba-421f-ada6-260526794109	demo-representante	comercial@fornecedor.demo.ahlex.com.br	demo123	Representante Comercial	representante_comercial	Vendas	\N	active	2026-01-27 14:20:23.757203
3e409916-9e6e-4258-9ac7-3570d2061eda	0dd6a192-48ba-421f-ada6-260526794109	demo-admin	admin@demo.ahlex.com.br	demo123	Administrador	admin	Compras	\N	active	2026-01-27 14:34:05.713341
25dd74b4-039c-4d7b-a5ba-38c6688fffc5	0dd6a192-48ba-421f-ada6-260526794109	demo-gestor	gestor@demo.ahlex.com.br	demo123	Gestor de Compras	gestor	Compras	\N	active	2026-01-27 15:17:33.687067
3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	0dd6a192-48ba-421f-ada6-260526794109	demo-aprovador	aprovador@demo.ahlex.com.br	demo123	Aprovador	aprovador	Compras	\N	active	2026-01-27 15:17:43.197039
ff47073d-36ef-46d2-8dcc-f995ae2c13fd	0dd6a192-48ba-421f-ada6-260526794109	demo-requisitante	requisitante@demo.ahlex.com.br	demo123	Requisitante	requisitante	Compras	\N	active	2026-01-27 15:17:47.450935
2eb3856e-18ac-45fa-aec6-48fae1350918	0dd6a192-48ba-421f-ada6-260526794109	demo-admin-fornecedor	admin@fornecedor.demo.ahlex.com.br	demo123	Admin Fornecedor	admin_fornecedor	Vendas	\N	active	2026-01-27 15:18:01.140468
test-user-DdvE7a	test-org-1	carttesterykv8	testcart21hy1p@example.com	$2b$10$dummyhashedpassword0000000000000000000000	Cart Tester	comprador	\N	\N	active	2026-01-27 22:01:26.257461
test-budget-user-qh1X7T	test-budget-org-lib8lu	budget.tester	budget-tester@example.com	!	Budget Tester	comprador	TI	cc-o74dVWM4	active	2026-01-29 16:17:49.710816
test-budget-user-FZbZdq	test-budget-org-1aRp1m	budget-test-c17C7A	budget-test-c17C7A@example.com	temp-pass-!23	Budget Tester	admin	\N	\N	active	2026-01-29 16:27:09.704474
bdash-user-hHQ2Vw	bdash-org-trgDH3	dashboard-svqKpn	dashboard-svqKpn@example.com	TestPass123!	Dashboard Tester	admin	\N	\N	active	2026-01-29 16:30:32.994217
142e59ae-6f25-4427-9b9e-a9b2d1aea438	0dd6a192-48ba-421f-ada6-260526794109	teste.usuario	teste.usuario+automation@demo.ahlex.com.br	SenhaDemo123!Compras	Teste Usuário	requisitante		\N	active	2026-02-08 16:39:24.133221
uid_SF07RKhE	a70d4a0e-a646-4e81-88b1-e6333805e72e	buyer_Gy0Z2U	buyer_Gy0Z2U@test.com	oauth-placeholder	Teste Comprador (OIDC)	Requisitante	\N	\N	Ativo	2026-02-11 00:04:24.680036
uid_q-0fbanJ	a70d4a0e-a646-4e81-88b1-e6333805e72e	supplier_KRZAez	supplier_KRZAez@test.com	oauth-placeholder	Teste Fornecedor (OIDC)	Fornecedor	\N	\N	Ativo	2026-02-11 00:05:21.320726
7ddca031-967b-4479-bc42-09db883a0afa	80a34518-dd35-4ba0-a969-fcdd2417b0bc	supplier_jCyY8z-mlh9xm8e	supplier_jCyY8z@test.com	$2b$10$Yt.1FpJjdSb6zCB1sL6pEuFvXAZ.7e0SUrGaDTBUDSTHl8NhGszTy	Teste Fornecedor Auto	representante_comercial	Vendas	\N	active	2026-02-11 00:10:49.167468
8f3dbc28-2b95-4110-99be-5794ba37794a	b053a120-f3ea-4e5f-8375-e9e8d2f1d811	buyer_mnPmY_-mlh9wezr	buyer_mnPmY_@test.com	$2b$10$e2OuFR60uLgtA0shbTGmLeKn2E3x4rDqELYKu01CE2KO.EKTV0fEq	Teste Comprador Auto	requisitante	\N	\N	active	2026-02-11 00:09:53.12943
94ac7746-c4d0-49e6-a554-3721d934db9a	90fd0a27-80c9-48a0-a629-728c219ed77d	buyer_8g1tDH-mlhen5j1	buyer_8g1tDH@test.com	$2b$10$gWvW65CsKjINBP27Mslq3u/uV7BmEw928S6Tk36rp/F4Zu0KJ6RQ.	Comprador Teste RF01	requisitante	\N	\N	active	2026-02-11 02:22:39.043998
9033fc67-65a6-4bec-bd05-3c8c044cff32	a61bea09-4dd5-41d9-8e40-58153bfa0a1b	supplier_SEBleQ-mlheo3wj	supplier_SEBleQ@test.com	$2b$10$owWW/pxY1T7n/y6UyPUjQ.858V6DW9YWljLq1noRJXJbA25P3pMAG	Fornecedor Teste RF02	representante_comercial	Vendas	\N	active	2026-02-11 02:23:23.588696
7390e4f2-74d1-4f51-8c19-f46d60e6610a	30d3feb7-07cb-4fa4-a823-2eb9e26d28f5	supplier_Trngpw-mlheq5ii	supplier_Trngpw@rf02.com	$2b$10$.i7emPAqZHEjj61zwkS1QeplV2s81zJLanpqAsFFJmGHTu4Ix8jry	Fornecedor RF02 QgxT	representante_comercial	Vendas	\N	active	2026-02-11 02:24:58.988095
75e68f3e-d9a1-4fa8-ad0c-2d6c85887cd6	c6b22758-f971-4c9c-8ab3-1344801c8fdd	uibuyer_24zvoT-mlher6an	uibuyer_24zvoT@test.com	$2b$10$ILKjw1s6GP1YErSniTFPM.TsWM34fg0cszE3uLICRyUGbSoL8eJBm	UI Comprador Teste	requisitante	\N	\N	active	2026-02-11 02:25:46.65613
b6a82e9f-2413-4247-b33f-4085712fb6eb	0766bd23-bbb6-4c32-83ab-ac9d6c1e6fad	buyer_CwFu6I-mlhepkpk	buyer_CwFu6I@rf01.com	$2b$10$6Bn6XbjkclO49dOH3RE.RO/T7h4tB8xJ9XeRjk6nvHJbbDaUxrNXG	Comprador RF01 WlW9	requisitante	\N	\N	active	2026-02-11 02:24:32.025876
\.


--
-- Name: chat_channels_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.chat_channels_id_seq', 4, true);


--
-- Name: chat_messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.chat_messages_id_seq', 18, true);


--
-- Name: chat_participants_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.chat_participants_id_seq', 12, true);


--
-- Name: conversations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.conversations_id_seq', 5, true);


--
-- Name: messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.messages_id_seq', 14, true);


--
-- Name: price_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.price_history_id_seq', 22, true);


--
-- Name: proposal_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.proposal_items_id_seq', 24, true);


--
-- Name: request_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.request_items_id_seq', 49, true);


--
-- Name: account_catalogs account_catalogs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.account_catalogs
    ADD CONSTRAINT account_catalogs_pkey PRIMARY KEY (id);


--
-- Name: approval_actions approval_actions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approval_actions
    ADD CONSTRAINT approval_actions_pkey PRIMARY KEY (id);


--
-- Name: approval_instances approval_instances_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approval_instances
    ADD CONSTRAINT approval_instances_pkey PRIMARY KEY (id);


--
-- Name: approval_workflow_rules approval_workflow_rules_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approval_workflow_rules
    ADD CONSTRAINT approval_workflow_rules_pkey PRIMARY KEY (id);


--
-- Name: approval_workflow_steps approval_workflow_steps_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approval_workflow_steps
    ADD CONSTRAINT approval_workflow_steps_pkey PRIMARY KEY (id);


--
-- Name: approval_workflows approval_workflows_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.approval_workflows
    ADD CONSTRAINT approval_workflows_pkey PRIMARY KEY (id);


--
-- Name: auction_bids auction_bids_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.auction_bids
    ADD CONSTRAINT auction_bids_pkey PRIMARY KEY (id);


--
-- Name: auction_participants auction_participants_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.auction_participants
    ADD CONSTRAINT auction_participants_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: auth_users auth_users_email_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.auth_users
    ADD CONSTRAINT auth_users_email_unique UNIQUE (email);


--
-- Name: auth_users auth_users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.auth_users
    ADD CONSTRAINT auth_users_pkey PRIMARY KEY (id);


--
-- Name: auto_discounts auto_discounts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.auto_discounts
    ADD CONSTRAINT auto_discounts_pkey PRIMARY KEY (id);


--
-- Name: budget_settings budget_settings_organization_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.budget_settings
    ADD CONSTRAINT budget_settings_organization_id_unique UNIQUE (organization_id);


--
-- Name: budget_settings budget_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.budget_settings
    ADD CONSTRAINT budget_settings_pkey PRIMARY KEY (id);


--
-- Name: budgets budgets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.budgets
    ADD CONSTRAINT budgets_pkey PRIMARY KEY (id);


--
-- Name: business_units business_units_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.business_units
    ADD CONSTRAINT business_units_pkey PRIMARY KEY (id);


--
-- Name: cart_items cart_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_pkey PRIMARY KEY (id);


--
-- Name: chat_channels chat_channels_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_channels
    ADD CONSTRAINT chat_channels_pkey PRIMARY KEY (id);


--
-- Name: chat_messages chat_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_messages
    ADD CONSTRAINT chat_messages_pkey PRIMARY KEY (id);


--
-- Name: chat_participants chat_participants_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_participants
    ADD CONSTRAINT chat_participants_pkey PRIMARY KEY (id);


--
-- Name: companies companies_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.companies
    ADD CONSTRAINT companies_pkey PRIMARY KEY (id);


--
-- Name: contract_alerts contract_alerts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.contract_alerts
    ADD CONSTRAINT contract_alerts_pkey PRIMARY KEY (id);


--
-- Name: contract_products contract_products_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.contract_products
    ADD CONSTRAINT contract_products_pkey PRIMARY KEY (id);


--
-- Name: conversations conversations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conversations
    ADD CONSTRAINT conversations_pkey PRIMARY KEY (id);


--
-- Name: cost_centers cost_centers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cost_centers
    ADD CONSTRAINT cost_centers_pkey PRIMARY KEY (id);


--
-- Name: evaluation_criteria evaluation_criteria_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.evaluation_criteria
    ADD CONSTRAINT evaluation_criteria_pkey PRIMARY KEY (id);


--
-- Name: evaluation_criteria_templates evaluation_criteria_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.evaluation_criteria_templates
    ADD CONSTRAINT evaluation_criteria_templates_pkey PRIMARY KEY (id);


--
-- Name: favorite_list_items favorite_list_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.favorite_list_items
    ADD CONSTRAINT favorite_list_items_pkey PRIMARY KEY (id);


--
-- Name: favorite_list_shares favorite_list_shares_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.favorite_list_shares
    ADD CONSTRAINT favorite_list_shares_pkey PRIMARY KEY (id);


--
-- Name: favorite_lists favorite_lists_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.favorite_lists
    ADD CONSTRAINT favorite_lists_pkey PRIMARY KEY (id);


--
-- Name: help_feedback help_feedback_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.help_feedback
    ADD CONSTRAINT help_feedback_pkey PRIMARY KEY (id);


--
-- Name: help_topics help_topics_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.help_topics
    ADD CONSTRAINT help_topics_pkey PRIMARY KEY (id);


--
-- Name: idempotency_keys idempotency_keys_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.idempotency_keys
    ADD CONSTRAINT idempotency_keys_pkey PRIMARY KEY (id);


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id);


--
-- Name: negotiated_prices negotiated_prices_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.negotiated_prices
    ADD CONSTRAINT negotiated_prices_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: onboarding_progress onboarding_progress_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.onboarding_progress
    ADD CONSTRAINT onboarding_progress_pkey PRIMARY KEY (id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_code_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_code_unique UNIQUE (code);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: organizations organizations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.organizations
    ADD CONSTRAINT organizations_pkey PRIMARY KEY (id);


--
-- Name: password_reset_tokens password_reset_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.password_reset_tokens
    ADD CONSTRAINT password_reset_tokens_pkey PRIMARY KEY (id);


--
-- Name: password_reset_tokens password_reset_tokens_token_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.password_reset_tokens
    ADD CONSTRAINT password_reset_tokens_token_unique UNIQUE (token);


--
-- Name: price_history price_history_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.price_history
    ADD CONSTRAINT price_history_pkey PRIMARY KEY (id);


--
-- Name: price_tiers price_tiers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.price_tiers
    ADD CONSTRAINT price_tiers_pkey PRIMARY KEY (id);


--
-- Name: product_catalog product_catalog_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_catalog
    ADD CONSTRAINT product_catalog_pkey PRIMARY KEY (id);


--
-- Name: projects projects_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.projects
    ADD CONSTRAINT projects_pkey PRIMARY KEY (id);


--
-- Name: proposal_evaluations proposal_evaluations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposal_evaluations
    ADD CONSTRAINT proposal_evaluations_pkey PRIMARY KEY (id);


--
-- Name: proposal_items proposal_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposal_items
    ADD CONSTRAINT proposal_items_pkey PRIMARY KEY (id);


--
-- Name: proposals proposals_code_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposals
    ADD CONSTRAINT proposals_code_unique UNIQUE (code);


--
-- Name: proposals proposals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposals
    ADD CONSTRAINT proposals_pkey PRIMARY KEY (id);


--
-- Name: questionnaire_questions questionnaire_questions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.questionnaire_questions
    ADD CONSTRAINT questionnaire_questions_pkey PRIMARY KEY (id);


--
-- Name: questionnaire_responses questionnaire_responses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.questionnaire_responses
    ADD CONSTRAINT questionnaire_responses_pkey PRIMARY KEY (id);


--
-- Name: questionnaire_templates questionnaire_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.questionnaire_templates
    ADD CONSTRAINT questionnaire_templates_pkey PRIMARY KEY (id);


--
-- Name: request_attachments request_attachments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.request_attachments
    ADD CONSTRAINT request_attachments_pkey PRIMARY KEY (id);


--
-- Name: request_evaluation_config request_evaluation_config_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.request_evaluation_config
    ADD CONSTRAINT request_evaluation_config_pkey PRIMARY KEY (id);


--
-- Name: request_evaluation_config request_evaluation_config_request_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.request_evaluation_config
    ADD CONSTRAINT request_evaluation_config_request_id_unique UNIQUE (request_id);


--
-- Name: request_items request_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.request_items
    ADD CONSTRAINT request_items_pkey PRIMARY KEY (id);


--
-- Name: request_template_items request_template_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.request_template_items
    ADD CONSTRAINT request_template_items_pkey PRIMARY KEY (id);


--
-- Name: request_templates request_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.request_templates
    ADD CONSTRAINT request_templates_pkey PRIMARY KEY (id);


--
-- Name: request_transfers request_transfers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.request_transfers
    ADD CONSTRAINT request_transfers_pkey PRIMARY KEY (id);


--
-- Name: requests requests_code_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.requests
    ADD CONSTRAINT requests_code_unique UNIQUE (code);


--
-- Name: requests requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.requests
    ADD CONSTRAINT requests_pkey PRIMARY KEY (id);


--
-- Name: reverse_auctions reverse_auctions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reverse_auctions
    ADD CONSTRAINT reverse_auctions_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (sid);


--
-- Name: supplier_alert_preferences supplier_alert_preferences_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.supplier_alert_preferences
    ADD CONSTRAINT supplier_alert_preferences_pkey PRIMARY KEY (id);


--
-- Name: supplier_contracts supplier_contracts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.supplier_contracts
    ADD CONSTRAINT supplier_contracts_pkey PRIMARY KEY (id);


--
-- Name: supplier_documents supplier_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.supplier_documents
    ADD CONSTRAINT supplier_documents_pkey PRIMARY KEY (id);


--
-- Name: supplier_questionnaire_assignments supplier_questionnaire_assignments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.supplier_questionnaire_assignments
    ADD CONSTRAINT supplier_questionnaire_assignments_pkey PRIMARY KEY (id);


--
-- Name: unit_approval_policies unit_approval_policies_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.unit_approval_policies
    ADD CONSTRAINT unit_approval_policies_pkey PRIMARY KEY (id);


--
-- Name: user_business_units user_business_units_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_business_units
    ADD CONSTRAINT user_business_units_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_unique UNIQUE (username);


--
-- Name: IDX_session_expire; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "IDX_session_expire" ON public.sessions USING btree (expire);


--
-- Name: messages messages_conversation_id_conversations_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_conversation_id_conversations_id_fk FOREIGN KEY (conversation_id) REFERENCES public.conversations(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict EwZsgkpZ1VrW2rBT5eXLCMcPw05fe0GKeAOMgXLW2Z9I3fRcOEQtCXyyOPP7cEW

