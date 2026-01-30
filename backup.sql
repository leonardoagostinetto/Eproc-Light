--
-- PostgreSQL database dump
--

\restrict BRWQvveJXNgHjA2k0Kof9pUKaK04N6ABabZ1J3fiLMknJIJKmsvwMdWo6HwlG2U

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
\.


--
-- Data for Name: approval_actions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.approval_actions (id, instance_id, step_id, user_id, action, comment, delegated_to_id, created_at) FROM stdin;
\.


--
-- Data for Name: approval_instances; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.approval_instances (id, organization_id, workflow_id, request_id, status, current_step_order, submitted_by_id, submitted_at, completed_at) FROM stdin;
\.


--
-- Data for Name: approval_workflow_rules; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.approval_workflow_rules (id, workflow_id, field, operator, value, priority) FROM stdin;
\.


--
-- Data for Name: approval_workflow_steps; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.approval_workflow_steps (id, workflow_id, name, description, step_order, approver_type, approver_role, approver_user_id, require_all_approvers, timeout_hours, can_delegate) FROM stdin;
17290551-1143-4eb7-b415-e6438404f992	ed6b4c1f-6fd5-44d3-9520-3a0e752a5778	Aprovação Gerencial	\N	1	role	comprador	\N	f	24	t
\.


--
-- Data for Name: approval_workflows; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.approval_workflows (id, organization_id, name, description, is_active, is_default, created_at, updated_at) FROM stdin;
ed6b4c1f-6fd5-44d3-9520-3a0e752a5778	f99cef50-e6e8-477f-8b92-964a9de1d705	Acima de 50k	Acima de 50k	t	f	2026-01-25 01:14:29.478638	2026-01-25 01:14:29.478638
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.audit_logs (id, organization_id, user_id, action, entity_type, entity_id, old_data, new_data, description, ip_address, user_agent, created_at) FROM stdin;
\.


--
-- Data for Name: auth_users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.auth_users (id, email, first_name, last_name, profile_image_url, created_at, updated_at) FROM stdin;
42313004	arthurfarache@gmail.com	Arthur	Farache	\N	2026-01-18 15:40:53.651497	2026-01-18 15:40:53.651497
test-admin-FMq6Ja	admin@acme.com.br	Admin	User	\N	2026-01-18 14:21:47.780089	2026-01-24 18:53:57.979
RX3mfa	RX3mfa@example.com	John	Doe	\N	2026-01-24 19:21:52.343002	2026-01-24 19:21:52.343002
admin-doc-test	admin-doc@example.com	Admin	DocTest	\N	2026-01-24 23:24:57.31334	2026-01-24 23:24:57.31334
47zG05	admin_WB8VCJ@example.com	Admin	User	\N	2026-01-25 00:07:02.599255	2026-01-25 00:10:24.117
admin-test-rZoSDc	admin-4jmYKD@example.com	Admin	Test	\N	2026-01-26 11:32:59.524292	2026-01-26 11:32:59.524292
test-buyer-chat-001	testchat@example.com	Test	Buyer	\N	2026-01-27 00:37:57.214602	2026-01-27 00:37:57.214602
nuWPCa	nuWPCa@example.com	Comprador	User	\N	2026-01-27 14:18:54.355828	2026-01-27 14:18:54.355828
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
53275085	replit@ahlex.com.br	Ia	Ahlex	\N	2026-01-18 15:14:08.945581	2026-01-30 14:00:10.088
PQdgiG	PQdgiG@example.com	Demo	Gestor	\N	2026-01-30 14:00:38.667448	2026-01-30 14:00:38.667448
CUnzJl	CUnzJl@example.com	Buyer	Profile	\N	2026-01-30 15:17:59.769632	2026-01-30 15:17:59.769632
zSohis	zSohis@example.com	Comprador	Demo	\N	2026-01-30 15:21:10.360984	2026-01-30 15:21:10.360984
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
\.


--
-- Data for Name: budgets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.budgets (id, organization_id, cost_center_id, department, year, month, total_amount, committed_amount, spent_amount, currency, notes, created_at, updated_at) FROM stdin;
b-y4Vj7xzP	test-budget-org-lib8lu	cc-o74dVWM4	TI	2026	1	100000.00	60000.00	20000.00	BRL	Test budget for TI Department	2026-01-29 16:17:49.730329	2026-01-29 16:17:49.730329
f7f57f5f-ac9f-4748-b06d-016bf1845b1f	test-budget-org-1aRp1m	cc-ti-WAyrhs	\N	2026	1	100000.00	50000.00	10000.00	BRL	\N	2026-01-29 16:27:09.752028	2026-01-29 16:27:09.752028
204ded93-15b2-4c5d-a7f2-a374ab1a0f65	bdash-org-trgDH3	cc-ti-vhdNbt	\N	2026	\N	100000.00	30000.00	20000.00	BRL	\N	2026-01-29 16:30:33.003784	2026-01-29 16:30:33.003784
05521a76-c3d3-4547-9783-4d0c295ef5a7	bdash-org-trgDH3	cc-mkt-D7EaH0	\N	2026	\N	80000.00	20000.00	15000.00	BRL	\N	2026-01-29 16:30:33.003784	2026-01-29 16:30:33.003784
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
3a933e64-faee-4993-83dd-e79fc48e9b4f	22903862-c700-411d-8942-8d81603e1b3c	0dd6a192-48ba-421f-ada6-260526794109	c5be5ced-16da-4c1d-8ad9-8bcfcbcf2dc7	Armário Alto 2 Portas	Mobiliário	94034000	1	620.00	d26a5584-7056-494d-836d-39c4d7af8a04	\N	\N	f	checkout	\N	2026-01-30 15:42:09.657672	2026-01-30 15:42:09.657672
\.


--
-- Data for Name: chat_channels; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chat_channels (id, request_id, organization_id, type, name, description, supplier_id, status, archived_at, retention_years, created_at, created_by_id) FROM stdin;
\.


--
-- Data for Name: chat_messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chat_messages (id, channel_id, sender_id, sender_company_id, content, message_type, reply_to_id, mentions, attachment_url, attachment_name, is_edited, edited_at, is_deleted, deleted_at, created_at) FROM stdin;
\.


--
-- Data for Name: chat_participants; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chat_participants (id, channel_id, user_id, company_id, role, department, can_post, can_mention, last_read_at, joined_at, left_at, invited_by_id) FROM stdin;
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
\.


--
-- Data for Name: contract_alerts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.contract_alerts (id, contract_id, alert_type, days_until_expiry, sent_at, acknowledged_by_id, acknowledged_at, created_at) FROM stdin;
\.


--
-- Data for Name: contract_products; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.contract_products (id, contract_id, product_id, contract_price, max_quantity, used_quantity, created_at) FROM stdin;
\.


--
-- Data for Name: conversations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.conversations (id, title, created_at) FROM stdin;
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
\.


--
-- Data for Name: evaluation_criteria; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.evaluation_criteria (id, template_id, name, description, category, weight, min_score, max_score, is_required, sort_order) FROM stdin;
\.


--
-- Data for Name: evaluation_criteria_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.evaluation_criteria_templates (id, organization_id, name, description, evaluation_method, is_default, is_active, created_at, updated_at) FROM stdin;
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
\.


--
-- Data for Name: favorite_list_shares; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.favorite_list_shares (id, list_id, shared_with_user_id, permission, shared_by_id, created_at) FROM stdin;
\.


--
-- Data for Name: favorite_lists; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.favorite_lists (id, organization_id, owner_id, name, description, is_public, allow_sharing, item_count, created_at, updated_at) FROM stdin;
da7645d7-3e5c-40f5-aa87-188eddacbba3	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	Equipamentos TI Essenciais	Lista de equipamentos de TI mais utilizados	t	t	5	2026-01-30 14:15:44.749012	2026-01-30 14:15:44.749012
deebcbf4-46e3-467c-92e0-c8d8b2a2405c	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	Material de Escritório Básico	Itens de escritório de uso recorrente	t	t	4	2026-01-30 14:15:44.749012	2026-01-30 14:15:44.749012
bc556bef-18cf-45a2-b2f5-56c75fc35d49	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	Mobiliário Padrão	Móveis para estações de trabalho	f	t	3	2026-01-30 14:15:44.749012	2026-01-30 14:15:44.749012
\.


--
-- Data for Name: messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.messages (id, conversation_id, role, content, created_at) FROM stdin;
\.


--
-- Data for Name: negotiated_prices; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.negotiated_prices (id, organization_id, product_id, account_id, contract_id, negotiated_price, discount_percent, valid_from, valid_until, is_active, created_at) FROM stdin;
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, organization_id, user_id, type, title, message, link, metadata, read, created_at) FROM stdin;
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_items (id, order_id, product_id, product_name, product_category, ncm_code, quantity, unit_price, total_price, icms_rate, ipi_rate, pis_rate, cofins_rate, created_at) FROM stdin;
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, organization_id, code, buyer_id, supplier_id, supplier_name, request_id, proposal_id, status, payment_status, payment_terms, subtotal, tax_amount, shipping_amount, total_amount, currency, delivery_address, delivery_date, notes, approved_by, approved_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: organizations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.organizations (id, name, cnpj, address, created_at, session_timeout_minutes) FROM stdin;
f99cef50-e6e8-477f-8b92-964a9de1d705	Acme Corporation Brasil	12.345.678/0001-90	Av. Paulista, 1000 - São Paulo, SP	2026-01-18 13:44:39.096412	45
0dd6a192-48ba-421f-ada6-260526794109	Empresa Demo Ahlex	00.000.000/0001-00	\N	2026-01-27 14:19:41.047301	60
test-org-1	Test Organization	00000000000000	Rua Teste 1	2026-01-27 22:01:05.026745	30
test-budget-org-1aRp1m	Test Budget Org	\N	\N	2026-01-29 16:26:19.807905	30
bdash-org-X1NgLY	Test Dashboard Org	\N	\N	2026-01-29 16:29:46.894564	30
bdash-org-aXtKdc	Test Dashboard Org	\N	\N	2026-01-29 16:30:04.983712	30
bdash-org-5vHiE0	Test Dashboard Org	\N	\N	2026-01-29 16:30:17.874608	30
bdash-org-trgDH3	Test Dashboard Org	\N	\N	2026-01-29 16:30:32.989345	30
\.


--
-- Data for Name: price_history; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.price_history (id, organization_id, ncm_code, item_name, unit_price, currency, company_id, proposal_id, recorded_at) FROM stdin;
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
\.


--
-- Data for Name: proposal_evaluations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.proposal_evaluations (id, proposal_id, evaluated_by_id, price_score, quality_score, delivery_score, technical_score, overall_score, price_weight, quality_weight, delivery_weight, technical_weight, notes, recommendation, created_at) FROM stdin;
\.


--
-- Data for Name: proposal_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.proposal_items (id, proposal_id, request_item_id, unit_price, quantity, brand_model, lead_time, notes, total_price, created_at, ncm_code, cfop_code, icms_rate, icms_amount, ipi_rate, ipi_amount, pis_rate, cofins_rate) FROM stdin;
1	985eb5a8-9a7a-4912-817e-5ba26ebefb31	4	1150.00	15	Mesa Executiva Premium L-Shape 1.80m	15 dias úteis	Garantia de 5 anos contra defeitos de fabricação	17250.00	2026-01-18 13:44:39.18726	9403.30.00	5102	12.00	2070.00	5.00	862.50	1.65	7.60
2	985eb5a8-9a7a-4912-817e-5ba26ebefb31	5	1890.00	10	Cadeira Presidente Ergonômica Premium	20 dias úteis	Inclui apoio lombar ajustável e braços 4D	18900.00	2026-01-20 17:08:37.440659	9401.30.10	5102	12.00	2268.00	5.00	945.00	1.65	7.60
\.


--
-- Data for Name: proposals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.proposals (id, request_id, company_id, submitted_by_id, code, currency, payment_terms, valid_until, freight_type, freight_cost, remarks, total_amount, status, created_at, submitted_at, total_icms, total_ipi, total_pis, total_cofins, total_with_taxes) FROM stdin;
985eb5a8-9a7a-4912-817e-5ba26ebefb31	f3e73d75-f1e6-404f-b037-779173a68c57	3d93baa1-3426-4d81-87cc-5bcb4d913045	\N	PROP-2026-001	BRL	30/60/90 Dias	2026-03-15 00:00:00	cif	850.00	Proposta inclui garantia estendida de 24 meses. Frete incluso para região metropolitana de SP. Produtos com certificação ISO 9001.	35500.00	submitted	2026-01-18 13:44:39.182492	2026-01-18 13:44:39.181	4260.00	1775.00	585.75	2698.00	44818.75
\.


--
-- Data for Name: questionnaire_questions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.questionnaire_questions (id, template_id, text, description, type, options, weight, required, order_index, min_value, max_value, created_at) FROM stdin;
a8991ab1-3842-4873-8116-1da57cbcfe66	ef6c8d03-f2e6-4369-949f-e2d4914e972d	Pergunta 1	Primeira pergunta	text	\N	1	t	0	\N	\N	2026-01-24 19:52:11.430422
99690866-ea6f-4550-8f09-1dba3d1e0b1d	ef6c8d03-f2e6-4369-949f-e2d4914e972d	Pergunta 2		multiple_choice	[{"value":"opt_1769284346923","label":"Opção 1"},{"value":"opt_1769284352495","label":"Opção 2"}]	1	t	1	\N	\N	2026-01-24 19:52:38.801262
\.


--
-- Data for Name: questionnaire_responses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.questionnaire_responses (id, assignment_id, question_id, answer_text, answer_number, answer_boolean, answer_option_ids, file_reference, score, reviewer_comments, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: questionnaire_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.questionnaire_templates (id, organization_id, name, description, category, status, created_by_id, created_at, updated_at) FROM stdin;
ef6c8d03-f2e6-4369-949f-e2d4914e972d	f99cef50-e6e8-477f-8b92-964a9de1d705	Questionario 01	Primeiro quesrionario	general	draft	c1424c27-d761-4afa-a63b-667b1721ec03	2026-01-24 19:51:36.323197	2026-01-24 19:51:36.323197
\.


--
-- Data for Name: request_evaluation_config; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.request_evaluation_config (id, request_id, template_id, custom_criteria, created_at) FROM stdin;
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
\.


--
-- Data for Name: request_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.request_templates (id, organization_id, created_by_id, name, category, description, type, delivery_location, default_deadline_days, is_public, usage_count, last_used_at, created_at, updated_at) FROM stdin;
e334a332-c86c-4bdb-94cc-d7af24f78b51	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	Renovação de Parque de TI	Tecnologia	Template para solicitação de notebooks e equipamentos de TI	rfp	\N	14	t	15	\N	2026-01-30 14:15:40.529951	2026-01-30 14:15:40.529951
add468f2-876f-4e3b-989e-834d4f33a6b6	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	Material de Escritório Mensal	Material de Escritório	Pedido recorrente de materiais de escritório	rfp	\N	14	t	28	\N	2026-01-30 14:15:40.529951	2026-01-30 14:15:40.529951
46fe7406-c7a9-4b58-91bc-6dc9465a6688	0dd6a192-48ba-421f-ada6-260526794109	22903862-c700-411d-8942-8d81603e1b3c	Mobiliário para Nova Unidade	Mobiliário	Equipar nova filial com mobiliário completo	rfp	\N	14	t	5	\N	2026-01-30 14:15:40.529951	2026-01-30 14:15:40.529951
\.


--
-- Data for Name: request_transfers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.request_transfers (id, request_id, from_unit_id, to_unit_id, transferred_by_id, reason, status, approved_by_id, approved_at, notes, created_at) FROM stdin;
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
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sessions (sid, sess, expire) FROM stdin;
PP0BYK-nO_99nG8kDL_IdvsIKAeRsy-E	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-03T14:34:05.755Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1769528045, "access_token": "demo-token-demo-admin"}}}	2026-02-03 14:34:06
ahvapsn4mtMRt8mo2AibIqqmBrkgwsxT	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-03T15:41:42.668Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1769532067, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1769528502666}	2026-02-03 15:41:47
YhQFqQx-f58LOXSK1saaMoCfRJwtI9Bb	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-02T11:32:59.535Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769430779, "iat": 1769427179, "iss": "https://test-mock-oidc.replit.app/", "jti": "aba80e4eabe8ab6284915967bab09622", "sub": "admin-test-rZoSDc", "email": "admin-4jmYKD@example.com", "auth_time": 1769427179, "last_name": "Test", "first_name": "Admin"}, "expires_at": 1769430779, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NDI3MTc5LCJleHAiOjE3Njk0MzA3NzksInN1YiI6ImFkbWluLXRlc3QtclpvU0RjIiwiZW1haWwiOiJhZG1pbi00am1ZS0RAZXhhbXBsZS5jb20iLCJmaXJzdF9uYW1lIjoiQWRtaW4iLCJsYXN0X25hbWUiOiJUZXN0In0.oTb8feC397W0lvSbvOAdTuLxXj1YiYW9PhtllZh2DfgYIdYybkMvBYbcIlCLoOR6cguAQ-SSLaz7jL9xFZTl-h66AQA8M5jc82V7GN-_dlCU9-sf1nyMEVukFIQNQZhrEB2r2LdXFLsbPzk41MuAcSaUrkS149yFYZwvPqzf4gqSuKiQZKU7EtAxZa0Vbc5HY3CIBOHc7LRxu9AZQ4Ps-rWFGODyPa-a3gcAj5_qV_VsNuhtLkj8ip4OZMjHAdW0FIy7Zjr2v0Bnw9uMxOlXdNgaXNabZbYSG74DNEVKMMC-WHefQU__imK08A5yOKS0_KUx25j90DVTS-lCFy0Flg", "refresh_token": "eyJzdWIiOiJhZG1pbi10ZXN0LXJab1NEYyIsImVtYWlsIjoiYWRtaW4tNGptWUtEQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkFkbWluIiwibGFzdF9uYW1lIjoiVGVzdCJ9"}}}	2026-02-02 11:43:17
gccFq-WuFcbr45NbogNni_9cUtWctqW8	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T18:11:50.848Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-comprador", "email": "comprador@demo.ahlex.com.br", "last_name": "", "first_name": "Comprador"}, "expires_at": 1769800249, "access_token": "demo-token-demo-comprador"}}, "lastActivityAt": 1769796710847}	2026-02-06 19:14:33
fLOV00wtPwXI7Tnttxh_Tm9bJVglMzK_	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-01T00:59:51.751Z", "httpOnly": true, "originalMaxAge": 604800000}}	2026-02-01 00:59:52
mtD0naRJ52zd0vjvtDBCTIudTbaIu2ZU	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T15:16:48.057Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-gestor", "email": "gestor@demo.ahlex.com.br", "last_name": "de Compras", "first_name": "Gestor"}, "expires_at": 1769789786, "access_token": "demo-token-demo-gestor"}}, "lastActivityAt": 1769786208055}	2026-02-06 15:16:49
2A9UyAEPD3l864bZljIiDuVXhPe9bq4p	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-01T17:28:24.467Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769364302, "iat": 1769360702, "iss": "https://replit.com/oidc", "sub": "53275085", "email": "replit@ahlex.com.br", "at_hash": "XC1vowLAdX5YTAhh0Olhkw", "username": "ahlex", "auth_time": 1769360701, "last_name": "Ahlex", "first_name": "Ia"}, "expires_at": 1769364302, "access_token": "-I9PHKdDYT3pDFoLqTS7-ERuGOB96vFcgdi9wJa08UT", "refresh_token": "Z3OHnqNWXmsd61OZ42hJUxwORa2Cn8_K2Ke2ZQukkZr"}}, "lastActivityAt": 1769362104465}	2026-02-01 17:28:25
6gppJ43wCk3sBzNnNGGCvJpzk9d096KY	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T14:50:27.041Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-gestor", "email": "gestor@demo.ahlex.com.br", "last_name": "de Compras", "first_name": "Gestor"}, "expires_at": 1769788207, "access_token": "demo-token-demo-gestor"}}, "lastActivityAt": 1769784627036}	2026-02-06 14:50:28
6L0wSc1PYJJpG8X11IXrdJy4Y2rceAsy	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T15:36:27.335Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-comprador", "email": "comprador@demo.ahlex.com.br", "last_name": "", "first_name": "Comprador"}, "expires_at": 1769790966, "access_token": "demo-token-demo-comprador"}}, "lastActivityAt": 1769787387331}	2026-02-06 15:36:28
2WdU8-5qPHFnFaMxTWpsSBc64gN8M9rD	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-03T15:12:46.949Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-comprador", "email": "comprador@demo.ahlex.com.br", "last_name": "", "first_name": "Comprador"}, "expires_at": 1769530366, "access_token": "demo-token-demo-comprador"}}, "lastActivityAt": 1769526766947}	2026-02-03 15:12:47
A-RkgmRs9d8INcN1zJ6olJ8TBLnlNc4h	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-03T14:20:23.810Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-representante", "email": "comercial@fornecedor.demo.ahlex.com.br", "last_name": "Comercial", "first_name": "Representante"}, "expires_at": 1769527223, "access_token": "demo-token-demo-representante"}}}	2026-02-03 14:20:24
_1URYWbZzPt1i7R7BDiMnTuQvsrVChGo	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-03T14:36:15.551Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-representante", "email": "comercial@fornecedor.demo.ahlex.com.br", "last_name": "Comercial", "first_name": "Representante"}, "expires_at": 1769528175, "access_token": "demo-token-demo-representante"}}, "lastActivityAt": 1769524575550}	2026-02-03 14:36:16
ZJaEh8y1vgk7l0CTHQUWm-TDUoxPSZQG	{"cookie": {"path": "/", "secure": true, "expires": "2026-01-31T18:54:44.312Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769284437, "iat": 1769280837, "iss": "https://test-mock-oidc.replit.app/", "jti": "5cf9e8d49c45ccaa9762d47614519f27", "sub": "test-admin-FMq6Ja", "email": "admin@acme.com.br", "auth_time": 1769280837, "last_name": "User", "first_name": "Admin"}, "expires_at": 1769284437, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5MjgwODM3LCJleHAiOjE3NjkyODQ0MzcsInN1YiI6InRlc3QtYWRtaW4tRk1xNkphIiwiZW1haWwiOiJhZG1pbkBhY21lLmNvbS5iciIsImZpcnN0X25hbWUiOiJBZG1pbiIsImxhc3RfbmFtZSI6IlVzZXIifQ.WA1NLHk7O9CbU7HenkENqlm9a4ZhVRYwCuoy3YkYyk-QfesEgD80BDsJwUphmkgGx7kMuoNG2lkBd3YDRXElCD2oF8HAI4hGf9g0JGM2PiW6ZCnZmQ-zZI_HPlHQETLOQ-NW9YGtuxRifkiPa-f4VKlYig_H0XXNdz_Xz97Q6GqSfAvfFdtNw6gdC3sTmAzRzQ6ujGlZaA67c03oESW8yhfMJjqpSn08X4P1ICEUA62nX9p78_siXiSHIrnoi8OzHUJZiI5JjVJgPhExmMiJ4wIdUuPyUfQICOMhDG4rtXfyXWo-eFLRfF-OsJSjfIeBgIk1UvxsXA4Mter1vmbg5Q", "refresh_token": "eyJzdWIiOiJ0ZXN0LWFkbWluLUZNcTZKYSIsImVtYWlsIjoiYWRtaW5AYWNtZS5jb20uYnIiLCJmaXJzdF9uYW1lIjoiQWRtaW4iLCJsYXN0X25hbWUiOiJVc2VyIn0"}}, "lastActivityAt": 1769280884309}	2026-01-31 18:54:45
y5Po725sPtLOxpuQBm8a_g3WAx8Q7pEn	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-03T14:23:14.183Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-comprador", "email": "comprador@demo.ahlex.com.br", "last_name": "", "first_name": "Comprador"}, "expires_at": 1769527393, "access_token": "demo-token-demo-comprador"}}, "lastActivityAt": 1769523794182}	2026-02-03 14:23:15
gLF15XQSNJ8D1u_TP1utByswtcsupg8E	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-03T16:07:49.022Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769533668, "iat": 1769530068, "iss": "https://test-mock-oidc.replit.app/", "jti": "c765e68330bee4a40554312b41947f0e", "sub": "supplier-test-ozVMc7", "email": "supplierQLQCwh@test.com", "auth_time": 1769530068, "last_name": "Teste", "first_name": "Fornecedor"}, "expires_at": 1769533668, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NTMwMDY4LCJleHAiOjE3Njk1MzM2NjgsInN1YiI6InN1cHBsaWVyLXRlc3Qtb3pWTWM3IiwiZW1haWwiOiJzdXBwbGllclFMUUN3aEB0ZXN0LmNvbSIsImZpcnN0X25hbWUiOiJGb3JuZWNlZG9yIiwibGFzdF9uYW1lIjoiVGVzdGUifQ.wQGIKSqnH6ohwiMD5f3RQupz9pWb1URezXRj9lrYuyKBZ7hnhQmrghAzKzTuoH0fg5NE48hXRBV18p3LI-QYshidrz-DZYsXtrsYjR8eXrzZtmDbBYcCxLiL8f7Y3QlkYfxv7Hlk0o-FsYvJqkSlLjLGAsHXH47FOVfQUoBZ38SBJKX4xSYT4EBoel9ra7Eatb1kLn2p-9hstVIy9xKnNbpdE6Vx17wqwSH7_8MiCu8TB6fR9BDu6j4iQ8TZU2hKswbDSF_fZMC9FDyUTZs0HH2kmtYAimR-x-cE3e9IQ-f074mkID7ZuKSGmlpsMvsKevmF8TARrE2dRyu-uRvHVQ", "refresh_token": "eyJzdWIiOiJzdXBwbGllci10ZXN0LW96Vk1jNyIsImVtYWlsIjoic3VwcGxpZXJRTFFDd2hAdGVzdC5jb20iLCJmaXJzdF9uYW1lIjoiRm9ybmVjZWRvciIsImxhc3RfbmFtZSI6IlRlc3RlIn0"}}}	2026-02-03 16:09:15
npPdBH5ax8Jm-3l7s6b2yUhwGL1QASKn	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T14:02:07.227Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-gestor", "email": "gestor@demo.ahlex.com.br", "last_name": "de Compras", "first_name": "Gestor"}, "expires_at": 1769785279, "access_token": "demo-token-demo-gestor"}}, "lastActivityAt": 1769781727189}	2026-02-06 14:02:08
LD_vOMltxdvdz6ho5DZgNxA15rhy2Xcl	{"cookie": {"path": "/", "secure": true, "expires": "2026-01-31T23:24:57.335Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769300697, "iat": 1769297097, "iss": "https://test-mock-oidc.replit.app/", "jti": "f51b405120f384fbc10b02049b37370f", "sub": "admin-doc-test", "email": "admin-doc@example.com", "auth_time": 1769297097, "last_name": "DocTest", "first_name": "Admin"}, "expires_at": 1769300697, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5Mjk3MDk3LCJleHAiOjE3NjkzMDA2OTcsInN1YiI6ImFkbWluLWRvYy10ZXN0IiwiZW1haWwiOiJhZG1pbi1kb2NAZXhhbXBsZS5jb20iLCJmaXJzdF9uYW1lIjoiQWRtaW4iLCJsYXN0X25hbWUiOiJEb2NUZXN0In0.drIMsNQrWF6rA9dE88lU_9diXrYFqTZylqn0FaJgF478o678DywkAVqqGRlbvmZuRhai2j-0cu2lQ_gAClKcWTN9dE3ZfL-DCGSOwSujb-5_kw2PRkLuvQlnVeyPL31f7ysfHYmPDLkBnsRpLjz2vix0xiPN-h_yopS5stMCHk2au7XRDXkhtYalKf_AILm1mZ4iP0-48zdqoQhOLR7tDFFkMp_DMK6Lm-r41ja08jviApLl6Uss20wRyaeErMe8Te0yDaAbUPGSaNMrsejUiaRQisBK2EeyMCecI8zrQ-ZEy44FSdI8O88g4L53ul3Yo5rXmDv7lhbM7oj51J0d1A", "refresh_token": "eyJzdWIiOiJhZG1pbi1kb2MtdGVzdCIsImVtYWlsIjoiYWRtaW4tZG9jQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkFkbWluIiwibGFzdF9uYW1lIjoiRG9jVGVzdCJ9"}}}	2026-01-31 23:27:36
Us0TW1Idny-J0FiNq4mGdyCx5q6ZOoO5	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-03T22:02:47.001Z", "httpOnly": true, "originalMaxAge": 604799999}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769554894, "iat": 1769551294, "iss": "https://test-mock-oidc.replit.app/", "jti": "2ce29081ccbb60e8aa2217faf13de3ba", "sub": "test-user-DdvE7a", "email": "testcart21hy1p@example.com", "auth_time": 1769551294, "last_name": "Tester", "first_name": "Cart"}, "expires_at": 1769554894, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NTUxMjk0LCJleHAiOjE3Njk1NTQ4OTQsInN1YiI6InRlc3QtdXNlci1EZHZFN2EiLCJlbWFpbCI6InRlc3RjYXJ0MjFoeTFwQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkNhcnQiLCJsYXN0X25hbWUiOiJUZXN0ZXIifQ.NksHaY3VwYOyb2rV-OtNEfuFA1dFbddjIKpxGUD3L2032ecfIV0gD1VVzDXD70cZGOIc2qxhc8jgYjBgG3uuS477LY3Tii0Wf4ho_59QLD4ODto1iUi9i0JgOX7Zg0TzeV8hfX_6kqfO8oqNwLV3U_BgJsjeyi-ur0idskvAakZ2hwEOadPIXHJLelOjU0okLnQRw99YRYYmXgEQLJQCV8QiHQ-4qXXhRWYXXg-Ey0ql-HPZX0vyXf8Ofy15JO0a67SjwjYacUflo5oGjbjAhtIt0tfJOtJ7RhaLDj48R5FbutDA6WlzrfwivYbxP-WonWS71DUGY-B6XaRsrXkcTw", "refresh_token": "eyJzdWIiOiJ0ZXN0LXVzZXItRGR2RTdhIiwiZW1haWwiOiJ0ZXN0Y2FydDIxaHkxcEBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJDYXJ0IiwibGFzdF9uYW1lIjoiVGVzdGVyIn0"}}, "lastActivityAt": 1769551366994}	2026-02-03 22:02:51
z1fDF4Ad4ef_vvV9REGbKkYzaXJwT4m5	{"cookie": {"path": "/", "secure": true, "expires": "2026-01-31T19:21:52.361Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769286112, "iat": 1769282512, "iss": "https://test-mock-oidc.replit.app/", "jti": "8e01cefa5b76c8f35b97131dbd2e9b0c", "sub": "RX3mfa", "email": "RX3mfa@example.com", "auth_time": 1769282512, "last_name": "Doe", "first_name": "John"}, "expires_at": 1769286112, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5MjgyNTEyLCJleHAiOjE3NjkyODYxMTIsInN1YiI6IlJYM21mYSIsImVtYWlsIjoiUlgzbWZhQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkpvaG4iLCJsYXN0X25hbWUiOiJEb2UifQ.yD9RIvaUOtbr4OANdFQeBUE9_NptHTxAZKoXxP-UXQd3QQyMhnAIMB_wcx1bNfVtcByWgigAG7Iby4ZKAR5z6aFNPOz0ZZE5gDIhkNcGZL4m_OR2m_F-UeRLeJpdNjMgKkG_L8F7YyoRspYquptpTTqjl694M9cGMDjlK1ZR0u2fWAecrS1IDDiLTXrM7-gw3kg9wLYVifva7qtTFy_8G6cG74xpQLVj4EjKBtGhV6jHAbojv-prJeZz3a29kw51bkP0LGPuNGNNlKUy17kIYHBHwQ_nuLyY_stdttiKyuZzgkufikEQ6T1EhgKUWjE4up-7kkMIdwoGWXyO3_lb6Q", "refresh_token": "eyJzdWIiOiJSWDNtZmEiLCJlbWFpbCI6IlJYM21mYUBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJKb2huIiwibGFzdF9uYW1lIjoiRG9lIn0"}}}	2026-01-31 19:22:02
O-rofmnCGshIxAZVjvawBRLvGCvL7Wpz	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T14:19:37.913Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-gestor", "email": "gestor@demo.ahlex.com.br", "last_name": "de Compras", "first_name": "Gestor"}, "expires_at": 1769786271, "access_token": "demo-token-demo-gestor"}}, "lastActivityAt": 1769782777907}	2026-02-06 14:19:38
6aABHCFynj3fpXMSVWi9Fo16FA5EpTOI	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-05T16:27:38.175Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769707639, "iat": 1769704039, "iss": "https://test-mock-oidc.replit.app/", "jti": "7e62affc14eb5e344d7371adff9ae665", "sub": "test-budget-user-FZbZdq", "email": "budget-test-c17C7A@example.com", "auth_time": 1769704039, "last_name": "Tester", "first_name": "Budget"}, "expires_at": 1769707639, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NzA0MDM5LCJleHAiOjE3Njk3MDc2MzksInN1YiI6InRlc3QtYnVkZ2V0LXVzZXItRlpiWmRxIiwiZW1haWwiOiJidWRnZXQtdGVzdC1jMTdDN0FAZXhhbXBsZS5jb20iLCJmaXJzdF9uYW1lIjoiQnVkZ2V0IiwibGFzdF9uYW1lIjoiVGVzdGVyIn0.ktbB97zVquz5jlKTJC4txBZWmdfM25i7AbVIspt-oeTWW8sGUHX_e7lJ3EpJGetFtLunu-iWbtQZ1siJzf6XBEw0r6afDxlZb0PLDc4hJyr7WCOf5YBx3S9y8PNan6PkN4D6vYded-IUnf-BKpDKqLo38oVAx7kJDJ6WoI58xEOSREoFcq3iuxHYdDTnc_nDVWb_RpQCewTYe4ldU7Z3axJ1kl87CTCFQIeVWNGHTvOeIKoJ-59bbDa_QwMVzS1KdJWgqi62myysgCZBDS48zlo89mfnDvitzZY-AZXfxr9Ez1rFkYHbVXdJJ6AQMPCwxL9m__9Vbgvw48DU9XwB-w", "refresh_token": "eyJzdWIiOiJ0ZXN0LWJ1ZGdldC11c2VyLUZaYlpkcSIsImVtYWlsIjoiYnVkZ2V0LXRlc3QtYzE3QzdBQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkJ1ZGdldCIsImxhc3RfbmFtZSI6IlRlc3RlciJ9"}}, "lastActivityAt": 1769704058165}	2026-02-05 16:27:39
k8i85-KR0DigfQwv9_hz5OTVxnLsEOg6	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-05T16:31:14.677Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769707865, "iat": 1769704265, "iss": "https://test-mock-oidc.replit.app/", "jti": "39df3511b381d0861ee9f8994a3a2824", "sub": "bdash-user-hHQ2Vw", "email": "dashboard-svqKpn@example.com", "auth_time": 1769704265, "last_name": "Tester", "first_name": "Dashboard"}, "expires_at": 1769707865, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NzA0MjY1LCJleHAiOjE3Njk3MDc4NjUsInN1YiI6ImJkYXNoLXVzZXItaEhRMlZ3IiwiZW1haWwiOiJkYXNoYm9hcmQtc3ZxS3BuQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkRhc2hib2FyZCIsImxhc3RfbmFtZSI6IlRlc3RlciJ9.dFKf0ntd3An7L4KfYcXid72JE-IgZI8LgnABlGNwO4sugzOdG_2MuwQLL6f2TfDzYF_MnsNlfvRbBYyAkJtLZ9ksFSmPHT0rUsgo5gkt9GtzpjoD6GfC_TUs_N7vLlHv39kA7JvxWq5eAh8xxNT9wONr3oVTGPjZOI3PfWqdbH7ma2VVRoXEuZIG7AeCeNI0nkQOTxDC148q2dx5SnLoYotKt7DIu7gAf1Vyc6o2yZe8bo5XnRE_nyyuxssQVRNSx9rtVZb5MN_ltslBPtO52vItB-6aXm56__nBz-xrg4Gx-hRcBoZj-1CTfIP_WJ3_J5sbyv-eOjG8vCSIK5_wmA", "refresh_token": "eyJzdWIiOiJiZGFzaC11c2VyLWhIUTJWdyIsImVtYWlsIjoiZGFzaGJvYXJkLXN2cUtwbkBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJEYXNoYm9hcmQiLCJsYXN0X25hbWUiOiJUZXN0ZXIifQ"}}, "lastActivityAt": 1769704274674}	2026-02-05 16:31:15
32mMBlGjZONF3gvxTbPZ-5cBP-jq_7Qd	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T15:17:59.783Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769789879, "iat": 1769786279, "iss": "https://test-mock-oidc.replit.app/", "jti": "5d93b854ba51bf61210ab1db90ee178c", "sub": "CUnzJl", "email": "CUnzJl@example.com", "auth_time": 1769786279, "last_name": "Profile", "first_name": "Buyer"}, "expires_at": 1769789879, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5Nzg2Mjc5LCJleHAiOjE3Njk3ODk4NzksInN1YiI6IkNVbnpKbCIsImVtYWlsIjoiQ1VuekpsQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkJ1eWVyIiwibGFzdF9uYW1lIjoiUHJvZmlsZSJ9.Oaxe1lxk4DeowgPHbSEbMLwq9l8R95qC9oH36xWwQHWvtnXHo2jxN-IsFVxyHrajFndC1zg80Oqez0t2ERdP0olaFZDl9Bk-0Q-m4dbOJYUNeW0JwDy38NQwZJqzakKLFNfjgLEZmDExfwitX177q_iSOqPBm7BfvUxqkfgmqede9I-qNUMz5IQoQiYzUxlLbNv8ac2adlKlP7GAbzIdBZJLsc4bpMHD1LxP23Zalyb8-tFHnHloSYjVjVA5BfCKwuwERqRykqmFXo9aBi3ED4es1OUZ7Elsg9kuKBhOPYODi1BE3HxYygwVG2gCx4eXGTidsTYZEL1IDRPRiUNQsg", "refresh_token": "eyJzdWIiOiJDVW56SmwiLCJlbWFpbCI6IkNVbnpKbEBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJCdXllciIsImxhc3RfbmFtZSI6IlByb2ZpbGUifQ"}}}	2026-02-06 15:18:09
vg-Hndz8SeAwJpx2LAzJ0jlKXZBmDm6f	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-03T21:58:35.229Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769554715, "iat": 1769551115, "iss": "https://test-mock-oidc.replit.app/", "jti": "6463e419930ad237f6d6eeadd57d6664", "sub": "test-user-V183uM", "email": "testuser5SkWPL@example.com", "auth_time": 1769551115, "last_name": "Buyer", "first_name": "Test"}, "expires_at": 1769554715, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NTUxMTE1LCJleHAiOjE3Njk1NTQ3MTUsInN1YiI6InRlc3QtdXNlci1WMTgzdU0iLCJlbWFpbCI6InRlc3R1c2VyNVNrV1BMQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IlRlc3QiLCJsYXN0X25hbWUiOiJCdXllciJ9.yRc8iJX-LnvRsRvlka8mrx0A2OXK8nSFSKzjyIsbzubDaU_OxBw1wYwS8AmtxoFO0JJ4bi-DI7m-hKCaOQUHlsF89RgpO9eE7I-IFgVRW3Y9PBTnUSB_giSs9AYpAaSxBWOQltgzvvIIhiZUKfabcol0Wu0RT_28nvHb07BHcXAA1swInMB9FxkBzT3YkP6cMKLpqXuXYzw3gWtL9ZbGRjC58L242pOPmsl4WEC5OlWt0-FNIPzSDKJ4xoPE4r3PhsOJoNkjgBMu8JN-Uhc_Mza0AZjhpl3TxfBbql9AvDBflhwEb9vf-kTg41yDVqPyVCx9-Fuu3DXk048T-ARULA", "refresh_token": "eyJzdWIiOiJ0ZXN0LXVzZXItVjE4M3VNIiwiZW1haWwiOiJ0ZXN0dXNlcjVTa1dQTEBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJUZXN0IiwibGFzdF9uYW1lIjoiQnV5ZXIifQ"}}}	2026-02-03 21:59:15
Rhq09-5GyzYsunwo6oF3q3jXd69a6vbI	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T15:19:11.622Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-gestor", "email": "gestor@demo.ahlex.com.br", "last_name": "de Compras", "first_name": "Gestor"}, "expires_at": 1769789951, "access_token": "demo-token-demo-gestor"}}}	2026-02-06 15:19:12
2xP_p4dQghCn1VLNPZA_RirP1J1NrKbq	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T15:21:10.372Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769790070, "iat": 1769786470, "iss": "https://test-mock-oidc.replit.app/", "jti": "b3b78d2bc4f7287b5191fabcc0debb65", "sub": "zSohis", "email": "zSohis@example.com", "auth_time": 1769786470, "last_name": "Demo", "first_name": "Comprador"}, "expires_at": 1769790070, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5Nzg2NDcwLCJleHAiOjE3Njk3OTAwNzAsInN1YiI6InpTb2hpcyIsImVtYWlsIjoielNvaGlzQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkNvbXByYWRvciIsImxhc3RfbmFtZSI6IkRlbW8ifQ.Bu9iDCp-XALLfkKC2v44E1qpMJwduQz3fZj73hCxtVLouFApzw0PZeNiz87seJMwlRw1px8DnHlCwybI9ssOlD-y0hbrLY8su9vgIjRDsKEYcXVgWQlAqkJcXHVmzoSzdFvBsYE-rk1XHivJ--800EhyJRGuDBYKg5QfylO7Wsw5LefVPdXCMRHumtGNbRtbqhXQMQ5YIc1fPhLobYx01rPFM7X4KEFYcFX-hrFyRzumiRC0diL0O-CGbyOMYdBCAxXtD-4dAYR4YJcBNAx_98PLVckcI2XIbLj7SD4B78SzGawBpmPpbuQBL_7enxlzrvGb8kUWiT_DTov4_L8XSw", "refresh_token": "eyJzdWIiOiJ6U29oaXMiLCJlbWFpbCI6InpTb2hpc0BleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJDb21wcmFkb3IiLCJsYXN0X25hbWUiOiJEZW1vIn0"}}}	2026-02-06 15:21:22
idPjYmxB_MT2tekfPfe982vzU1PBdcIs	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-03T16:14:45.244Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769534084, "iat": 1769530484, "iss": "https://test-mock-oidc.replit.app/", "jti": "5513fcd1bf663587c8ca1c842aed5bae", "sub": "supplier-fix-7Rxlljck", "email": "supplierhzuYWL@example.com", "auth_time": 1769530484, "last_name": "Teste", "first_name": "Fornecedor"}, "expires_at": 1769534084, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NTMwNDg0LCJleHAiOjE3Njk1MzQwODQsInN1YiI6InN1cHBsaWVyLWZpeC03UnhsbGpjayIsImVtYWlsIjoic3VwcGxpZXJoenVZV0xAZXhhbXBsZS5jb20iLCJmaXJzdF9uYW1lIjoiRm9ybmVjZWRvciIsImxhc3RfbmFtZSI6IlRlc3RlIn0.uYth7-buq4EMDciqsqOBd2uSj7R_f_jaAPxhyTUkpmTwFnIn_MDPPmUei7HeiqjxkWjwqmsVicRu_KEOuy5uRfrB0e5IQg0XA_YHBR_99YEZb3ucen2JlasPFfYAFY4B7Mj0mNcQKgZq4_TNo3fzsL4a8-P-7IQzUBD5TvjpedCWI2v9Fl5jGmgMVySvsr7iLFw_NE--lF1E8O1gtEOYqHeGTH0Dgnb56-LfNjoWm3YZRHcReliIJBe4KQ6_rG08xLqq9WcfcBkqiAzm_sdGIDk8a8UnwbPBxIuNNAO7QXwphkM7DHtuA7GV3x_5H2hdZ0BUrUQoomdxIt7wMrbZpw", "refresh_token": "eyJzdWIiOiJzdXBwbGllci1maXgtN1J4bGxqY2siLCJlbWFpbCI6InN1cHBsaWVyaHp1WVdMQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkZvcm5lY2Vkb3IiLCJsYXN0X25hbWUiOiJUZXN0ZSJ9"}}}	2026-02-03 16:15:30
SL3W_6GapAXawLLlm4UgZhrx6dQzauKE	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-03T00:40:19.286Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769477877, "iat": 1769474277, "iss": "https://test-mock-oidc.replit.app/", "jti": "251bcca05ac927454f0ebba4f773ce00", "sub": "test-buyer-chat-001", "email": "testchat@example.com", "auth_time": 1769474277, "last_name": "Buyer", "first_name": "Test"}, "expires_at": 1769477877, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NDc0Mjc3LCJleHAiOjE3Njk0Nzc4NzcsInN1YiI6InRlc3QtYnV5ZXItY2hhdC0wMDEiLCJlbWFpbCI6InRlc3RjaGF0QGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IlRlc3QiLCJsYXN0X25hbWUiOiJCdXllciJ9.A3qwVK7gOPpvxxIak7cicIieefVpBHged9dFnmrRCc6GIw3FBAxGYVKwdZQA-hGMsSVEaazYcgm0JdlEwSW5Pz9oiYozhbGwdxuIVkq1tPoyYj1lSDhW8TkfuiNNZA5zT9fnrl1s3-kLLz1fb-_GuStW1Q1j3T5ektCo1mtCzhl6W0Ow57ZYgYwD61tuW9JffCpc2b9lPwYvMBoyN8a0Ibn2g8VcHy-bDdjmIxLkng1urYd2L8J84N3MHMDdNADPumuqM_LtzFK_MpXzb4EzkFnIGdaCblHafVcuSghnR1_03TEOP0sJGbNSSYIUm-jqe-U3PtGCMpYUNqzEWwbFBQ", "refresh_token": "eyJzdWIiOiJ0ZXN0LWJ1eWVyLWNoYXQtMDAxIiwiZW1haWwiOiJ0ZXN0Y2hhdEBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJUZXN0IiwibGFzdF9uYW1lIjoiQnV5ZXIifQ"}}, "lastActivityAt": 1769474419278}	2026-02-03 00:40:43
Utlpcj0gC-QwEhPW9_NkhxV_MECdRTkm	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T01:07:14.121Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769738834, "iat": 1769735234, "iss": "https://test-mock-oidc.replit.app/", "jti": "5a263e108cd00ef409f6cc3266c77a38", "sub": "template-test-${nanoid(6)}", "email": "template-test-${nanoid(6)}@example.com", "auth_time": 1769735233, "last_name": "Tester", "first_name": "Template"}, "expires_at": 1769738834, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NzM1MjM0LCJleHAiOjE3Njk3Mzg4MzQsInN1YiI6InRlbXBsYXRlLXRlc3QtJHtuYW5vaWQoNil9IiwiZW1haWwiOiJ0ZW1wbGF0ZS10ZXN0LSR7bmFub2lkKDYpfUBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJUZW1wbGF0ZSIsImxhc3RfbmFtZSI6IlRlc3RlciJ9.rspWsTngf4so2I3L3h3BYB5i4Kdu8xdMv0M3I8L0Vy0wUz3sWNI5TNbUQ2C_1iFy6URc0dAfyytg3B9IKJce1g5do4evG-HAHtKs1sVxJ_-_l2yokTWZGvTYCCtuTk7b0ixJZXwxbPuCKHwNAskbOmWun-u7Ht4BJzXFrwiTBvDF3G9I9PSplFTuweR76Gbw88nA-Lph1ekq-xe2Xlc3qfakzslI-NJD5MUYeCgOeRCNHtjeI_IlDiGy8wkcDlPIcUrFyBde2NmKPR8JPbNuwqBMxXaeTTS184NGMxETw7ICz9lPFJhpyyq8SuSR9mEWZbQefr92lMdMGM856IE0vg", "refresh_token": "eyJzdWIiOiJ0ZW1wbGF0ZS10ZXN0LSR7bmFub2lkKDYpfSIsImVtYWlsIjoidGVtcGxhdGUtdGVzdC0ke25hbm9pZCg2KX1AZXhhbXBsZS5jb20iLCJmaXJzdF9uYW1lIjoiVGVtcGxhdGUiLCJsYXN0X25hbWUiOiJUZXN0ZXIifQ"}}}	2026-02-06 01:08:37
VhvT5P4ekRLnvwd5lGN7kcFQub3b6-Go	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-03T16:18:22.794Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769534302, "iat": 1769530702, "iss": "https://test-mock-oidc.replit.app/", "jti": "8257c23ae3894720b1785fea51b25096", "sub": "supplier-complete-ty6GQCXS", "email": "supplier0xUl4l@example.com", "auth_time": 1769530702, "last_name": "Completo", "first_name": "Fornecedor"}, "expires_at": 1769534302, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NTMwNzAyLCJleHAiOjE3Njk1MzQzMDIsInN1YiI6InN1cHBsaWVyLWNvbXBsZXRlLXR5NkdRQ1hTIiwiZW1haWwiOiJzdXBwbGllcjB4VWw0bEBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJGb3JuZWNlZG9yIiwibGFzdF9uYW1lIjoiQ29tcGxldG8ifQ.p5WCwxhsb3gmvikVpm5ZvnfW4QtJI20psnMvYHAft8fEzubRYDFN_oNHbBcx-bC51Uv7KcJAnQvzsf3Xp9GUsAbUC9UEQGH0E6-RHPWPwNsbNEcTdktjgOoKsSMdV38pmvT6SIjLr8HBv2uliK8-wYBd5KM-j5R-ztx880gSNmvJbKcaiKgFrYnudjoW-GwAbumemU_40IE-kPx_m63rz5dbNL52XlvZx8CMIwAZakGAtTaJkiX1hn7wVKbp483Lrovu2YYdAIcNSZKm5o7iq-KjddrKyo1N-R-jdexBxSEYCIHV60EQ0h3SocsUM-gWc95wK434jlQZ5FcpvkmzCw", "refresh_token": "eyJzdWIiOiJzdXBwbGllci1jb21wbGV0ZS10eTZHUUNYUyIsImVtYWlsIjoic3VwcGxpZXIweFVsNGxAZXhhbXBsZS5jb20iLCJmaXJzdF9uYW1lIjoiRm9ybmVjZWRvciIsImxhc3RfbmFtZSI6IkNvbXBsZXRvIn0"}}}	2026-02-03 16:19:58
Dfi9OsFz34poMyE7j26GuKWXbdFcSOMo	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T13:58:17.538Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769785097, "iat": 1769781497, "iss": "https://test-mock-oidc.replit.app/", "jti": "08e471b188db81c9e2fd01974bbbc7c5", "sub": "test-admin-001", "email": "admin@test.com", "auth_time": 1769781497, "last_name": "Teste", "first_name": "Admin"}, "expires_at": 1769785097, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NzgxNDk3LCJleHAiOjE3Njk3ODUwOTcsInN1YiI6InRlc3QtYWRtaW4tMDAxIiwiZW1haWwiOiJhZG1pbkB0ZXN0LmNvbSIsImZpcnN0X25hbWUiOiJBZG1pbiIsImxhc3RfbmFtZSI6IlRlc3RlIn0.TIOTL6DH7o3e_tW6LB0FG1yU-NT_Dw88VVKjsJSZZ6bpfvVIXNQbSkL5RXDxk9dl1h9m2eV9FY8poFJQae5bohBdLpxMPR5V7PLn8G6LwvSdUnk1IX_rBCtIVAPSmPQjBXL-ROdmKEakjvo6jw9Sy1VN6hUda_TZ58WXK9kv8mxWWkVQxSLMAluJZg0Ou7TyhTXgksugCv63_SprQQET4-0C0KiNb3ZqZFWYJKA85WEOn2zpbua52XMD4QrXoEeyk6jTDD7WBGRpWBJxiC19gAirllLfPyCAqEMgO6eb7sYuO2jWSGvy_lNfM25knnsaIUx4e80EFrbAUOrk5cc8HA", "refresh_token": "eyJzdWIiOiJ0ZXN0LWFkbWluLTAwMSIsImVtYWlsIjoiYWRtaW5AdGVzdC5jb20iLCJmaXJzdF9uYW1lIjoiQWRtaW4iLCJsYXN0X25hbWUiOiJUZXN0ZSJ9"}}}	2026-02-06 13:59:24
_ORRdBkNmBQxcQZVgk3q0zpymW2xfPgu	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T12:03:15.547Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769778195, "iat": 1769774595, "iss": "https://test-mock-oidc.replit.app/", "jti": "8cb17b9f454deb81c72804c1a99fcead", "sub": "hwWErw", "email": "hwWErw@example.com", "auth_time": 1769774595, "last_name": "Doe", "first_name": "John"}, "expires_at": 1769778195, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5Nzc0NTk1LCJleHAiOjE3Njk3NzgxOTUsInN1YiI6Imh3V0VydyIsImVtYWlsIjoiaHdXRXJ3QGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkpvaG4iLCJsYXN0X25hbWUiOiJEb2UifQ.Xy167A_hL0Aglwnc8vObLT0MrN1p5QHoZdUhdaJPWH3BjvbVLJoUCsm6I8q6cyWx-RbxRyypPGqTXxYRLcaEfAFMPJDviOeRaOMshwSWN7LOdAFu5yt2UTl645J7ina9J1L8h9szxSKfP7U7DsVBcEC44jvoO3O4L87CZPhwgq4jpChs-eNwkq6B9SyHlQz0kOMoKwpy9Yma7q-XOR17ZyYJUlBfk6GMTJTmam7AJqbDpQyAS0G37moTVD_DNdAA_iDKTmdAbxmXvs_rBmxQngIs0QJ1MMhqnzNlqtbqqK4fU7KoxZbQtVLhUHnswDIL91J5So0TEV4IekkSrTyF7g", "refresh_token": "eyJzdWIiOiJod1dFcnciLCJlbWFpbCI6Imh3V0Vyd0BleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJKb2huIiwibGFzdF9uYW1lIjoiRG9lIn0"}}}	2026-02-06 12:03:55
48HMbqdf3M7kMLwOUTVmyUOgaQR9H7gK	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-05T16:21:54.328Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769707080, "iat": 1769703480, "iss": "https://test-mock-oidc.replit.app/", "jti": "7eb295cede12ca4a56a027857fb71dfe", "sub": "test-budget-user-qh1X7T", "email": "budget-tester@example.com", "auth_time": 1769703480, "last_name": "Tester", "first_name": "Budget"}, "expires_at": 1769707080, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NzAzNDgwLCJleHAiOjE3Njk3MDcwODAsInN1YiI6InRlc3QtYnVkZ2V0LXVzZXItcWgxWDdUIiwiZW1haWwiOiJidWRnZXQtdGVzdGVyQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkJ1ZGdldCIsImxhc3RfbmFtZSI6IlRlc3RlciJ9.hc93sDnpsMuB83aegjPueoclsQOiXlHhjZCBUkkdkiKZGOzv-g5jXLOL1RCUS3ndIFwE5Jinv9SB_3sfgOfR1EcM5EZ9OMkhIBFP-2WGghgDlXW5hNXugXS7KPJLm7kzayJXiULo7BTP-ksEq7ZHaAo_54jXLio_rdzfdPRfTEFhmvwBRubM8gbNlW-hpfMbgecPuDiccpKDKWULuOpVQ47UDQH1y_TiyDbXIySGVEvzNuB9igzfkTruDIEP_7cmMOPUkZvZMTsJ4hSr7-4GiHnOmy4BlvT1Y9zY--gaPaUDFj-J4tscfBgPN3r2PxmiLSjKZoVZnmBbdVqkFzyKJQ", "refresh_token": "eyJzdWIiOiJ0ZXN0LWJ1ZGdldC11c2VyLXFoMVg3VCIsImVtYWlsIjoiYnVkZ2V0LXRlc3RlckBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJCdWRnZXQiLCJsYXN0X25hbWUiOiJUZXN0ZXIifQ"}}, "lastActivityAt": 1769703714326}	2026-02-05 16:21:55
PRa3SPOCWHp4JpFY9ZvajIVkekbMRMiY	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-03T16:11:04.608Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769533864, "iat": 1769530264, "iss": "https://test-mock-oidc.replit.app/", "jti": "812ea83feb931bb687c05038b2114104", "sub": "supplier-fNu0XOBl", "email": "supplierO9wQ7s@example.com", "auth_time": 1769530264, "last_name": "Teste", "first_name": "Fornecedor"}, "expires_at": 1769533864, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NTMwMjY0LCJleHAiOjE3Njk1MzM4NjQsInN1YiI6InN1cHBsaWVyLWZOdTBYT0JsIiwiZW1haWwiOiJzdXBwbGllck85d1E3c0BleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJGb3JuZWNlZG9yIiwibGFzdF9uYW1lIjoiVGVzdGUifQ.rvO24STT2on67qeSymxV2KKvvgh9NuQpepBfzcQGW1k_zJPJz8lWD8JvqWBQMEOU7xChjEUokxQKIHnkMfS3VXcFHpZXWrM-RlwJoKg6xrcIcpTNRS7d1-Fg_TYJkqFNz_BqNYvL06umiWwrS-G5cb2QPvDB7_rEsvjj5-dEj8CMvslBl109jh_soiQls5plE18qk8kUpgmmfamo7iedj6lhZI4CdycqiJaZ6Kvc1kQjk117Nt34GzZYjRQL8dYkl2Ngmbusu2BdHx-hOhyQt270H3HNLLgkkXLHFgb38Jbq4ZliJMMcQ2jRnMReJQWoG4RmZ75yx1KUSQxbmqT-oQ", "refresh_token": "eyJzdWIiOiJzdXBwbGllci1mTnUwWE9CbCIsImVtYWlsIjoic3VwcGxpZXJPOXdRN3NAZXhhbXBsZS5jb20iLCJmaXJzdF9uYW1lIjoiRm9ybmVjZWRvciIsImxhc3RfbmFtZSI6IlRlc3RlIn0"}}}	2026-02-03 16:12:55
NSqvIxjeYMohP-zZwqGnFp4IzdqlsFl1	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-01T00:10:24.142Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769303424, "iat": 1769299824, "iss": "https://test-mock-oidc.replit.app/", "jti": "c732a2ebcd3181e54913f12d3a0c9f7d", "sub": "47zG05", "email": "admin_WB8VCJ@example.com", "auth_time": 1769299824, "last_name": "User", "first_name": "Admin"}, "expires_at": 1769303424, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5Mjk5ODI0LCJleHAiOjE3NjkzMDM0MjQsInN1YiI6IjQ3ekcwNSIsImVtYWlsIjoiYWRtaW5fV0I4VkNKQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkFkbWluIiwibGFzdF9uYW1lIjoiVXNlciJ9.gNqvXCcYg9gbYZPipUL1WJeuM7WrEaYHRItVh4GCUIfYkD2x95NXZwK7By5tGP7NJNjlVxZl2MmAXP-TXinDJW42i5FjFT46rh6Sc8UD54J2lqc4PcFMPfzkIeO9012r1nd3-tEUhTQaPjF_IEm_z4VcvXIXvzDkOFTuzpMw2gieVds3SYnszk-a2CNsoSpG-fMxea-v9aAUUhk3y0joxdhBtSJbNI0SSiZ-6vi8NCUAHdKxqe-EfQNrRaMLSGCF3wOK_J0-UfI1-_rJ8M1HLvXE3b7KAAIMKjfWShfYYhJeWvd4us0PQfAAjnYywEKyrDe_cwAPzmzlOFAbdbhF7w", "refresh_token": "eyJzdWIiOiI0N3pHMDUiLCJlbWFpbCI6ImFkbWluX1dCOFZDSkBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJBZG1pbiIsImxhc3RfbmFtZSI6IlVzZXIifQ"}}}	2026-02-01 00:10:34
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
\.


--
-- Data for Name: supplier_questionnaire_assignments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.supplier_questionnaire_assignments (id, organization_id, template_id, company_id, assigned_by_id, due_date, status, total_score, max_possible_score, reviewed_by_id, review_notes, created_at, submitted_at, reviewed_at, last_reminder_sent_at) FROM stdin;
\.


--
-- Data for Name: unit_approval_policies; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.unit_approval_policies (id, business_unit_id, name, description, min_amount, max_amount, requires_approval, approver_roles, approver_user_ids, escalation_unit_id, auto_approve_if_under_limit, limit_for_auto_approve, is_active, priority, created_at) FROM stdin;
\.


--
-- Data for Name: user_business_units; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_business_units (id, user_id, business_unit_id, role, is_primary, can_view_subordinates, can_view_all, created_at) FROM stdin;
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
\.


--
-- Name: chat_channels_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.chat_channels_id_seq', 1, false);


--
-- Name: chat_messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.chat_messages_id_seq', 1, false);


--
-- Name: chat_participants_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.chat_participants_id_seq', 1, false);


--
-- Name: conversations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.conversations_id_seq', 1, false);


--
-- Name: messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.messages_id_seq', 1, false);


--
-- Name: price_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.price_history_id_seq', 1, false);


--
-- Name: proposal_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.proposal_items_id_seq', 2, true);


--
-- Name: request_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.request_items_id_seq', 6, true);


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
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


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

\unrestrict BRWQvveJXNgHjA2k0Kof9pUKaK04N6ABabZ1J3fiLMknJIJKmsvwMdWo6HwlG2U

