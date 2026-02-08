--
-- PostgreSQL database dump
--

\restrict 5td9kks0PPLfyeGNAGGPczdMlK9R6hfE3AjUFEg1xrJRw7lpchDMMqGysiPFLfJ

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
PQdgiG	PQdgiG@example.com	Demo	Gestor	\N	2026-01-30 14:00:38.667448	2026-01-30 14:00:38.667448
CUnzJl	CUnzJl@example.com	Buyer	Profile	\N	2026-01-30 15:17:59.769632	2026-01-30 15:17:59.769632
zSohis	zSohis@example.com	Comprador	Demo	\N	2026-01-30 15:21:10.360984	2026-01-30 15:21:10.360984
53275085	replit@ahlex.com.br	Ia	Ahlex	\N	2026-01-18 15:14:08.945581	2026-02-07 23:42:08.597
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
\.


--
-- Data for Name: chat_participants; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chat_participants (id, channel_id, user_id, company_id, role, department, can_post, can_mention, last_read_at, joined_at, left_at, invited_by_id) FROM stdin;
1	1	22903862-c700-411d-8942-8d81603e1b3c	\N	owner	Compras	t	t	\N	2026-01-10 14:30:00	\N	\N
2	1	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	\N	moderator	Compras	t	t	\N	2026-01-10 14:30:00	\N	\N
3	1	ff47073d-36ef-46d2-8dcc-f995ae2c13fd	\N	member	Compras	t	f	\N	2026-01-11 08:00:00	\N	\N
4	2	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	\N	owner	Compras	t	t	\N	2026-01-08 18:00:00	\N	\N
5	2	22903862-c700-411d-8942-8d81603e1b3c	\N	member	Compras	t	t	\N	2026-01-08 18:00:00	\N	\N
6	2	0cc515ad-81a0-4139-a810-7926a1362e7d	d26a5584-7056-494d-836d-39c4d7af8a04	supplier	Vendas	t	f	\N	2026-01-09 08:00:00	\N	\N
7	3	22903862-c700-411d-8942-8d81603e1b3c	\N	owner	Compras	t	t	\N	2026-01-20 11:30:00	\N	\N
8	3	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	\N	moderator	Compras	t	t	\N	2026-01-20 11:30:00	\N	\N
9	3	3e409916-9e6e-4258-9ac7-3570d2061eda	\N	member	TI	t	t	\N	2026-01-20 12:00:00	\N	\N
10	3	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	\N	member	Financeiro	t	f	\N	2026-01-21 09:00:00	\N	\N
11	4	22903862-c700-411d-8942-8d81603e1b3c	\N	owner	Compras	t	t	\N	2025-12-21 10:00:00	\N	\N
12	4	0cc515ad-81a0-4139-a810-7926a1362e7d	92435071-3eb8-4592-b237-e41732c395c5	supplier	Vendas	t	f	\N	2025-12-21 10:30:00	\N	\N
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
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, organization_id, code, buyer_id, supplier_id, supplier_name, request_id, proposal_id, status, payment_status, payment_terms, subtotal, tax_amount, shipping_amount, total_amount, currency, delivery_address, delivery_date, notes, approved_by, approved_at, created_at, updated_at) FROM stdin;
order-demo-001	0dd6a192-48ba-421f-ada6-260526794109	PED-2026-001	22903862-c700-411d-8942-8d81603e1b3c	92435071-3eb8-4592-b237-e41732c395c5	Green Energy Soluções	req-demo-004	prop-demo-007	delivered	paid	30 dias faturamento	92500.00	24281.25	0.00	116781.25	BRL	São Paulo - SP, Matriz CPD	2026-02-15 00:00:00	Entrega e instalação realizada com sucesso	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	2025-12-24 10:00:00	2025-12-24 09:00:00	2026-02-15 14:00:00
order-demo-002	0dd6a192-48ba-421f-ada6-260526794109	PED-2025-015	25dd74b4-039c-4d7b-a5ba-38c6688fffc5	fd8e4ccc-9da1-44df-9546-fadc8b00df01	Fast Logistics Transporte	req-demo-007	prop-demo-008	delivered	paid	30 dias	38500.00	8181.25	0.00	46681.25	BRL	Matriz São Paulo	2025-12-10 00:00:00	Uniformes entregues conforme aprovação da arte	3a7e8a7e-acdb-4f64-b53d-39a053b09ddc	2025-10-22 08:00:00	2025-10-22 09:00:00	2025-12-10 16:00:00
order-demo-003	0dd6a192-48ba-421f-ada6-260526794109	PED-2026-002	22903862-c700-411d-8942-8d81603e1b3c	ad553671-2f94-462a-8f56-a1996ab39a40	Office Supplies S/A	\N	\N	confirmed	pending	28 dias faturamento	8500.00	2232.50	0.00	10732.50	BRL	Todas as unidades	2026-02-20 00:00:00	Pedido via catálogo - entrega parcial	\N	\N	2026-01-25 10:00:00	2026-01-25 10:00:00
order-demo-004	0dd6a192-48ba-421f-ada6-260526794109	PED-2026-003	22903862-c700-411d-8942-8d81603e1b3c	83579061-e4b0-4f46-a05a-0521e1853e9c	Tech Solutions Brasil Ltda	\N	\N	pending	pending	30 dias	22500.00	5906.25	0.00	28406.25	BRL	São Paulo - SP	2026-03-01 00:00:00	Pedido direto do catálogo	\N	\N	2026-01-29 14:00:00	2026-01-29 14:00:00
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
\.


--
-- Data for Name: proposals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.proposals (id, request_id, company_id, submitted_by_id, code, currency, payment_terms, valid_until, freight_type, freight_cost, remarks, total_amount, status, created_at, submitted_at, total_icms, total_ipi, total_pis, total_cofins, total_with_taxes) FROM stdin;
985eb5a8-9a7a-4912-817e-5ba26ebefb31	f3e73d75-f1e6-404f-b037-779173a68c57	3d93baa1-3426-4d81-87cc-5bcb4d913045	\N	PROP-2026-001	BRL	30/60/90 Dias	2026-03-15 00:00:00	cif	850.00	Proposta inclui garantia estendida de 24 meses. Frete incluso para região metropolitana de SP. Produtos com certificação ISO 9001.	35500.00	submitted	2026-01-18 13:44:39.182492	2026-01-18 13:44:39.181	4260.00	1775.00	585.75	2698.00	44818.75
prop-demo-001	req-demo-001	83579061-e4b0-4f46-a05a-0521e1853e9c	0cc515ad-81a0-4139-a810-7926a1362e7d	PROP-001-TS	BRL	30 dias faturamento	2026-04-15 23:59:59	CIF	0.00	Incluímos garantia estendida de 3 anos em todos os equipamentos	207500.00	submitted	2026-01-12 10:00:00	2026-01-12 14:30:00	24900.00	10375.00	3423.75	15795.00	261993.75
prop-demo-002	req-demo-001	fd8e4ccc-9da1-44df-9546-fadc8b00df01	0cc515ad-81a0-4139-a810-7926a1362e7d	PROP-001-FL	BRL	45 dias faturamento	2026-04-10 23:59:59	FOB	2500.00	Entrega em até 15 dias úteis após aprovação	195000.00	submitted	2026-01-13 09:00:00	2026-01-13 16:00:00	23400.00	9750.00	3217.50	14820.00	248687.50
prop-demo-003	req-demo-002	ad553671-2f94-462a-8f56-a1996ab39a40	0cc515ad-81a0-4139-a810-7926a1362e7d	PROP-002-OS	BRL	28 dias faturamento	2026-03-31 23:59:59	CIF	0.00	Entrega parcelada conforme necessidade	13500.00	submitted	2026-01-18 11:00:00	2026-01-18 15:00:00	1620.00	675.00	222.75	1026.00	17043.75
prop-demo-004	req-demo-003	d26a5584-7056-494d-836d-39c4d7af8a04	0cc515ad-81a0-4139-a810-7926a1362e7d	PROP-003-PF	BRL	30/60/90 dias	2026-03-20 23:59:59	CIF	0.00	Montagem inclusa. Garantia de 5 anos na estrutura metálica.	165000.00	submitted	2026-01-08 08:00:00	2026-01-08 17:00:00	19800.00	8250.00	2722.50	12540.00	208312.50
prop-demo-005	req-demo-003	fd8e4ccc-9da1-44df-9546-fadc8b00df01	0cc515ad-81a0-4139-a810-7926a1362e7d	PROP-003-FL	BRL	30 dias	2026-03-15 23:59:59	FOB	3500.00	Prazo de entrega: 20 dias corridos	172000.00	submitted	2026-01-09 10:00:00	2026-01-09 14:00:00	20640.00	8600.00	2838.00	13072.00	220650.00
prop-demo-006	req-demo-003	83579061-e4b0-4f46-a05a-0521e1853e9c	0cc515ad-81a0-4139-a810-7926a1362e7d	PROP-003-TS	BRL	30 dias faturamento	2026-03-25 23:59:59	CIF	0.00	Produtos de primeira linha. Montagem e instalação inclusas.	185000.00	submitted	2026-01-10 09:00:00	2026-01-10 11:00:00	22200.00	9250.00	3052.50	14060.00	233562.50
prop-demo-007	req-demo-004	92435071-3eb8-4592-b237-e41732c395c5	0cc515ad-81a0-4139-a810-7926a1362e7d	PROP-004-GE	BRL	30 dias faturamento	2026-03-10 23:59:59	CIF	0.00	Instalação e configuração inclusas. Garantia de 2 anos.	92500.00	accepted	2025-12-23 10:00:00	2025-12-23 16:00:00	11100.00	4625.00	1526.25	7030.00	116781.25
prop-demo-008	req-demo-007	fd8e4ccc-9da1-44df-9546-fadc8b00df01	0cc515ad-81a0-4139-a810-7926a1362e7d	PROP-007-FL	BRL	30 dias	2025-12-31 23:59:59	CIF	0.00	Prazo de produção: 15 dias após aprovação da arte	38500.00	accepted	2025-10-20 09:00:00	2025-10-20 14:00:00	4620.00	0.00	635.25	2926.00	46681.25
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
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sessions (sid, sess, expire) FROM stdin;
2hEllZ3OfUnSqrIEc8PjzAbNATZcj6Wp	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T00:28:31.754Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-comprador", "email": "comprador@demo.ahlex.com.br", "last_name": "", "first_name": "Comprador"}, "expires_at": 1770514089, "access_token": "demo-token-demo-comprador"}}, "lastActivityAt": 1770510511751}	2026-02-15 00:30:40
4yH-HkQnDsGHkvQdq_VO562uwkjYZf0E	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T21:54:16.892Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-aprovador", "email": "aprovador@demo.ahlex.com.br", "last_name": "", "first_name": "Aprovador"}, "expires_at": 1769813638, "access_token": "demo-token-demo-aprovador"}}, "lastActivityAt": 1769810056891}	2026-02-06 21:54:41
7CBw9NJkbOJS2Ppeh5S3asA5Zi479nFG	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T00:21:25.823Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-comprador", "email": "comprador@demo.ahlex.com.br", "last_name": "", "first_name": "Comprador"}, "expires_at": 1770513678, "access_token": "demo-token-demo-comprador"}}, "lastActivityAt": 1770510085820}	2026-02-15 00:21:26
Ggur17Ba4LodiS445sg7LqDHYS4bkmfD	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-15T00:03:42.918Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-admin", "email": "admin@demo.ahlex.com.br", "last_name": "", "first_name": "Administrador"}, "expires_at": 1770512592, "access_token": "demo-token-demo-admin"}}, "lastActivityAt": 1770509022916}	2026-02-15 00:03:44
mtD0naRJ52zd0vjvtDBCTIudTbaIu2ZU	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T15:16:48.057Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-gestor", "email": "gestor@demo.ahlex.com.br", "last_name": "de Compras", "first_name": "Gestor"}, "expires_at": 1769789786, "access_token": "demo-token-demo-gestor"}}, "lastActivityAt": 1769786208055}	2026-02-06 15:16:49
6gppJ43wCk3sBzNnNGGCvJpzk9d096KY	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T14:50:27.041Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-gestor", "email": "gestor@demo.ahlex.com.br", "last_name": "de Compras", "first_name": "Gestor"}, "expires_at": 1769788207, "access_token": "demo-token-demo-gestor"}}, "lastActivityAt": 1769784627036}	2026-02-06 14:50:28
6L0wSc1PYJJpG8X11IXrdJy4Y2rceAsy	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T15:36:27.335Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-comprador", "email": "comprador@demo.ahlex.com.br", "last_name": "", "first_name": "Comprador"}, "expires_at": 1769790966, "access_token": "demo-token-demo-comprador"}}, "lastActivityAt": 1769787387331}	2026-02-06 15:36:28
npPdBH5ax8Jm-3l7s6b2yUhwGL1QASKn	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T14:02:07.227Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-gestor", "email": "gestor@demo.ahlex.com.br", "last_name": "de Compras", "first_name": "Gestor"}, "expires_at": 1769785279, "access_token": "demo-token-demo-gestor"}}, "lastActivityAt": 1769781727189}	2026-02-06 14:02:08
O-rofmnCGshIxAZVjvawBRLvGCvL7Wpz	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T14:19:37.913Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-gestor", "email": "gestor@demo.ahlex.com.br", "last_name": "de Compras", "first_name": "Gestor"}, "expires_at": 1769786271, "access_token": "demo-token-demo-gestor"}}, "lastActivityAt": 1769782777907}	2026-02-06 14:19:38
6aABHCFynj3fpXMSVWi9Fo16FA5EpTOI	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-05T16:27:38.175Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769707639, "iat": 1769704039, "iss": "https://test-mock-oidc.replit.app/", "jti": "7e62affc14eb5e344d7371adff9ae665", "sub": "test-budget-user-FZbZdq", "email": "budget-test-c17C7A@example.com", "auth_time": 1769704039, "last_name": "Tester", "first_name": "Budget"}, "expires_at": 1769707639, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NzA0MDM5LCJleHAiOjE3Njk3MDc2MzksInN1YiI6InRlc3QtYnVkZ2V0LXVzZXItRlpiWmRxIiwiZW1haWwiOiJidWRnZXQtdGVzdC1jMTdDN0FAZXhhbXBsZS5jb20iLCJmaXJzdF9uYW1lIjoiQnVkZ2V0IiwibGFzdF9uYW1lIjoiVGVzdGVyIn0.ktbB97zVquz5jlKTJC4txBZWmdfM25i7AbVIspt-oeTWW8sGUHX_e7lJ3EpJGetFtLunu-iWbtQZ1siJzf6XBEw0r6afDxlZb0PLDc4hJyr7WCOf5YBx3S9y8PNan6PkN4D6vYded-IUnf-BKpDKqLo38oVAx7kJDJ6WoI58xEOSREoFcq3iuxHYdDTnc_nDVWb_RpQCewTYe4ldU7Z3axJ1kl87CTCFQIeVWNGHTvOeIKoJ-59bbDa_QwMVzS1KdJWgqi62myysgCZBDS48zlo89mfnDvitzZY-AZXfxr9Ez1rFkYHbVXdJJ6AQMPCwxL9m__9Vbgvw48DU9XwB-w", "refresh_token": "eyJzdWIiOiJ0ZXN0LWJ1ZGdldC11c2VyLUZaYlpkcSIsImVtYWlsIjoiYnVkZ2V0LXRlc3QtYzE3QzdBQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkJ1ZGdldCIsImxhc3RfbmFtZSI6IlRlc3RlciJ9"}}, "lastActivityAt": 1769704058165}	2026-02-05 16:27:39
k8i85-KR0DigfQwv9_hz5OTVxnLsEOg6	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-05T16:31:14.677Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769707865, "iat": 1769704265, "iss": "https://test-mock-oidc.replit.app/", "jti": "39df3511b381d0861ee9f8994a3a2824", "sub": "bdash-user-hHQ2Vw", "email": "dashboard-svqKpn@example.com", "auth_time": 1769704265, "last_name": "Tester", "first_name": "Dashboard"}, "expires_at": 1769707865, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NzA0MjY1LCJleHAiOjE3Njk3MDc4NjUsInN1YiI6ImJkYXNoLXVzZXItaEhRMlZ3IiwiZW1haWwiOiJkYXNoYm9hcmQtc3ZxS3BuQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkRhc2hib2FyZCIsImxhc3RfbmFtZSI6IlRlc3RlciJ9.dFKf0ntd3An7L4KfYcXid72JE-IgZI8LgnABlGNwO4sugzOdG_2MuwQLL6f2TfDzYF_MnsNlfvRbBYyAkJtLZ9ksFSmPHT0rUsgo5gkt9GtzpjoD6GfC_TUs_N7vLlHv39kA7JvxWq5eAh8xxNT9wONr3oVTGPjZOI3PfWqdbH7ma2VVRoXEuZIG7AeCeNI0nkQOTxDC148q2dx5SnLoYotKt7DIu7gAf1Vyc6o2yZe8bo5XnRE_nyyuxssQVRNSx9rtVZb5MN_ltslBPtO52vItB-6aXm56__nBz-xrg4Gx-hRcBoZj-1CTfIP_WJ3_J5sbyv-eOjG8vCSIK5_wmA", "refresh_token": "eyJzdWIiOiJiZGFzaC11c2VyLWhIUTJWdyIsImVtYWlsIjoiZGFzaGJvYXJkLXN2cUtwbkBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJEYXNoYm9hcmQiLCJsYXN0X25hbWUiOiJUZXN0ZXIifQ"}}, "lastActivityAt": 1769704274674}	2026-02-05 16:31:15
32mMBlGjZONF3gvxTbPZ-5cBP-jq_7Qd	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T15:17:59.783Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769789879, "iat": 1769786279, "iss": "https://test-mock-oidc.replit.app/", "jti": "5d93b854ba51bf61210ab1db90ee178c", "sub": "CUnzJl", "email": "CUnzJl@example.com", "auth_time": 1769786279, "last_name": "Profile", "first_name": "Buyer"}, "expires_at": 1769789879, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5Nzg2Mjc5LCJleHAiOjE3Njk3ODk4NzksInN1YiI6IkNVbnpKbCIsImVtYWlsIjoiQ1VuekpsQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkJ1eWVyIiwibGFzdF9uYW1lIjoiUHJvZmlsZSJ9.Oaxe1lxk4DeowgPHbSEbMLwq9l8R95qC9oH36xWwQHWvtnXHo2jxN-IsFVxyHrajFndC1zg80Oqez0t2ERdP0olaFZDl9Bk-0Q-m4dbOJYUNeW0JwDy38NQwZJqzakKLFNfjgLEZmDExfwitX177q_iSOqPBm7BfvUxqkfgmqede9I-qNUMz5IQoQiYzUxlLbNv8ac2adlKlP7GAbzIdBZJLsc4bpMHD1LxP23Zalyb8-tFHnHloSYjVjVA5BfCKwuwERqRykqmFXo9aBi3ED4es1OUZ7Elsg9kuKBhOPYODi1BE3HxYygwVG2gCx4eXGTidsTYZEL1IDRPRiUNQsg", "refresh_token": "eyJzdWIiOiJDVW56SmwiLCJlbWFpbCI6IkNVbnpKbEBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJCdXllciIsImxhc3RfbmFtZSI6IlByb2ZpbGUifQ"}}}	2026-02-06 15:18:09
Rhq09-5GyzYsunwo6oF3q3jXd69a6vbI	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T15:19:11.622Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"sub": "demo-demo-gestor", "email": "gestor@demo.ahlex.com.br", "last_name": "de Compras", "first_name": "Gestor"}, "expires_at": 1769789951, "access_token": "demo-token-demo-gestor"}}}	2026-02-06 15:19:12
2xP_p4dQghCn1VLNPZA_RirP1J1NrKbq	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T15:21:10.372Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769790070, "iat": 1769786470, "iss": "https://test-mock-oidc.replit.app/", "jti": "b3b78d2bc4f7287b5191fabcc0debb65", "sub": "zSohis", "email": "zSohis@example.com", "auth_time": 1769786470, "last_name": "Demo", "first_name": "Comprador"}, "expires_at": 1769790070, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5Nzg2NDcwLCJleHAiOjE3Njk3OTAwNzAsInN1YiI6InpTb2hpcyIsImVtYWlsIjoielNvaGlzQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkNvbXByYWRvciIsImxhc3RfbmFtZSI6IkRlbW8ifQ.Bu9iDCp-XALLfkKC2v44E1qpMJwduQz3fZj73hCxtVLouFApzw0PZeNiz87seJMwlRw1px8DnHlCwybI9ssOlD-y0hbrLY8su9vgIjRDsKEYcXVgWQlAqkJcXHVmzoSzdFvBsYE-rk1XHivJ--800EhyJRGuDBYKg5QfylO7Wsw5LefVPdXCMRHumtGNbRtbqhXQMQ5YIc1fPhLobYx01rPFM7X4KEFYcFX-hrFyRzumiRC0diL0O-CGbyOMYdBCAxXtD-4dAYR4YJcBNAx_98PLVckcI2XIbLj7SD4B78SzGawBpmPpbuQBL_7enxlzrvGb8kUWiT_DTov4_L8XSw", "refresh_token": "eyJzdWIiOiJ6U29oaXMiLCJlbWFpbCI6InpTb2hpc0BleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJDb21wcmFkb3IiLCJsYXN0X25hbWUiOiJEZW1vIn0"}}}	2026-02-06 15:21:22
Utlpcj0gC-QwEhPW9_NkhxV_MECdRTkm	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T01:07:14.121Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769738834, "iat": 1769735234, "iss": "https://test-mock-oidc.replit.app/", "jti": "5a263e108cd00ef409f6cc3266c77a38", "sub": "template-test-${nanoid(6)}", "email": "template-test-${nanoid(6)}@example.com", "auth_time": 1769735233, "last_name": "Tester", "first_name": "Template"}, "expires_at": 1769738834, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NzM1MjM0LCJleHAiOjE3Njk3Mzg4MzQsInN1YiI6InRlbXBsYXRlLXRlc3QtJHtuYW5vaWQoNil9IiwiZW1haWwiOiJ0ZW1wbGF0ZS10ZXN0LSR7bmFub2lkKDYpfUBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJUZW1wbGF0ZSIsImxhc3RfbmFtZSI6IlRlc3RlciJ9.rspWsTngf4so2I3L3h3BYB5i4Kdu8xdMv0M3I8L0Vy0wUz3sWNI5TNbUQ2C_1iFy6URc0dAfyytg3B9IKJce1g5do4evG-HAHtKs1sVxJ_-_l2yokTWZGvTYCCtuTk7b0ixJZXwxbPuCKHwNAskbOmWun-u7Ht4BJzXFrwiTBvDF3G9I9PSplFTuweR76Gbw88nA-Lph1ekq-xe2Xlc3qfakzslI-NJD5MUYeCgOeRCNHtjeI_IlDiGy8wkcDlPIcUrFyBde2NmKPR8JPbNuwqBMxXaeTTS184NGMxETw7ICz9lPFJhpyyq8SuSR9mEWZbQefr92lMdMGM856IE0vg", "refresh_token": "eyJzdWIiOiJ0ZW1wbGF0ZS10ZXN0LSR7bmFub2lkKDYpfSIsImVtYWlsIjoidGVtcGxhdGUtdGVzdC0ke25hbm9pZCg2KX1AZXhhbXBsZS5jb20iLCJmaXJzdF9uYW1lIjoiVGVtcGxhdGUiLCJsYXN0X25hbWUiOiJUZXN0ZXIifQ"}}}	2026-02-06 01:08:37
Dfi9OsFz34poMyE7j26GuKWXbdFcSOMo	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T13:58:17.538Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769785097, "iat": 1769781497, "iss": "https://test-mock-oidc.replit.app/", "jti": "08e471b188db81c9e2fd01974bbbc7c5", "sub": "test-admin-001", "email": "admin@test.com", "auth_time": 1769781497, "last_name": "Teste", "first_name": "Admin"}, "expires_at": 1769785097, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NzgxNDk3LCJleHAiOjE3Njk3ODUwOTcsInN1YiI6InRlc3QtYWRtaW4tMDAxIiwiZW1haWwiOiJhZG1pbkB0ZXN0LmNvbSIsImZpcnN0X25hbWUiOiJBZG1pbiIsImxhc3RfbmFtZSI6IlRlc3RlIn0.TIOTL6DH7o3e_tW6LB0FG1yU-NT_Dw88VVKjsJSZZ6bpfvVIXNQbSkL5RXDxk9dl1h9m2eV9FY8poFJQae5bohBdLpxMPR5V7PLn8G6LwvSdUnk1IX_rBCtIVAPSmPQjBXL-ROdmKEakjvo6jw9Sy1VN6hUda_TZ58WXK9kv8mxWWkVQxSLMAluJZg0Ou7TyhTXgksugCv63_SprQQET4-0C0KiNb3ZqZFWYJKA85WEOn2zpbua52XMD4QrXoEeyk6jTDD7WBGRpWBJxiC19gAirllLfPyCAqEMgO6eb7sYuO2jWSGvy_lNfM25knnsaIUx4e80EFrbAUOrk5cc8HA", "refresh_token": "eyJzdWIiOiJ0ZXN0LWFkbWluLTAwMSIsImVtYWlsIjoiYWRtaW5AdGVzdC5jb20iLCJmaXJzdF9uYW1lIjoiQWRtaW4iLCJsYXN0X25hbWUiOiJUZXN0ZSJ9"}}}	2026-02-06 13:59:24
_ORRdBkNmBQxcQZVgk3q0zpymW2xfPgu	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-06T12:03:15.547Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769778195, "iat": 1769774595, "iss": "https://test-mock-oidc.replit.app/", "jti": "8cb17b9f454deb81c72804c1a99fcead", "sub": "hwWErw", "email": "hwWErw@example.com", "auth_time": 1769774595, "last_name": "Doe", "first_name": "John"}, "expires_at": 1769778195, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5Nzc0NTk1LCJleHAiOjE3Njk3NzgxOTUsInN1YiI6Imh3V0VydyIsImVtYWlsIjoiaHdXRXJ3QGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkpvaG4iLCJsYXN0X25hbWUiOiJEb2UifQ.Xy167A_hL0Aglwnc8vObLT0MrN1p5QHoZdUhdaJPWH3BjvbVLJoUCsm6I8q6cyWx-RbxRyypPGqTXxYRLcaEfAFMPJDviOeRaOMshwSWN7LOdAFu5yt2UTl645J7ina9J1L8h9szxSKfP7U7DsVBcEC44jvoO3O4L87CZPhwgq4jpChs-eNwkq6B9SyHlQz0kOMoKwpy9Yma7q-XOR17ZyYJUlBfk6GMTJTmam7AJqbDpQyAS0G37moTVD_DNdAA_iDKTmdAbxmXvs_rBmxQngIs0QJ1MMhqnzNlqtbqqK4fU7KoxZbQtVLhUHnswDIL91J5So0TEV4IekkSrTyF7g", "refresh_token": "eyJzdWIiOiJod1dFcnciLCJlbWFpbCI6Imh3V0Vyd0BleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJKb2huIiwibGFzdF9uYW1lIjoiRG9lIn0"}}}	2026-02-06 12:03:55
48HMbqdf3M7kMLwOUTVmyUOgaQR9H7gK	{"cookie": {"path": "/", "secure": true, "expires": "2026-02-05T16:21:54.328Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": {"claims": {"aud": "c677a34f-b60c-4a25-a6d9-1588e437616a", "exp": 1769707080, "iat": 1769703480, "iss": "https://test-mock-oidc.replit.app/", "jti": "7eb295cede12ca4a56a027857fb71dfe", "sub": "test-budget-user-qh1X7T", "email": "budget-tester@example.com", "auth_time": 1769703480, "last_name": "Tester", "first_name": "Budget"}, "expires_at": 1769707080, "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijc4MDgyZTlmZjVhOTA1YjIifQ.eyJpc3MiOiJodHRwczovL3Rlc3QtbW9jay1vaWRjLnJlcGxpdC5hcHAvIiwiaWF0IjoxNzY5NzAzNDgwLCJleHAiOjE3Njk3MDcwODAsInN1YiI6InRlc3QtYnVkZ2V0LXVzZXItcWgxWDdUIiwiZW1haWwiOiJidWRnZXQtdGVzdGVyQGV4YW1wbGUuY29tIiwiZmlyc3RfbmFtZSI6IkJ1ZGdldCIsImxhc3RfbmFtZSI6IlRlc3RlciJ9.hc93sDnpsMuB83aegjPueoclsQOiXlHhjZCBUkkdkiKZGOzv-g5jXLOL1RCUS3ndIFwE5Jinv9SB_3sfgOfR1EcM5EZ9OMkhIBFP-2WGghgDlXW5hNXugXS7KPJLm7kzayJXiULo7BTP-ksEq7ZHaAo_54jXLio_rdzfdPRfTEFhmvwBRubM8gbNlW-hpfMbgecPuDiccpKDKWULuOpVQ47UDQH1y_TiyDbXIySGVEvzNuB9igzfkTruDIEP_7cmMOPUkZvZMTsJ4hSr7-4GiHnOmy4BlvT1Y9zY--gaPaUDFj-J4tscfBgPN3r2PxmiLSjKZoVZnmBbdVqkFzyKJQ", "refresh_token": "eyJzdWIiOiJ0ZXN0LWJ1ZGdldC11c2VyLXFoMVg3VCIsImVtYWlsIjoiYnVkZ2V0LXRlc3RlckBleGFtcGxlLmNvbSIsImZpcnN0X25hbWUiOiJCdWRnZXQiLCJsYXN0X25hbWUiOiJUZXN0ZXIifQ"}}, "lastActivityAt": 1769703714326}	2026-02-05 16:21:55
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
\.


--
-- Name: chat_channels_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.chat_channels_id_seq', 4, true);


--
-- Name: chat_messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.chat_messages_id_seq', 16, true);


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

SELECT pg_catalog.setval('public.proposal_items_id_seq', 22, true);


--
-- Name: request_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.request_items_id_seq', 26, true);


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

\unrestrict 5td9kks0PPLfyeGNAGGPczdMlK9R6hfE3AjUFEg1xrJRw7lpchDMMqGysiPFLfJ

